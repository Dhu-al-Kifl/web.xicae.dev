import { createFile, DataStream } from 'mp4box';
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import type { VideoCompressConfig, VideoProgressMessage } from '../types/worker-messages';
import { calculateTargetBitrate, calculateDimensions, formatTimeRemaining } from './video-math';

export interface WebCodecsResult {
  buffer: ArrayBuffer;
  width: number;
  height: number;
  duration: number;
}

export function isWebCodecsSupported(): boolean {
  return typeof VideoEncoder !== 'undefined' && typeof VideoDecoder !== 'undefined';
}

function extractAvcConfig(file: any, trackId: number): Uint8Array | undefined {
  try {
    const track = file.getTrackById(trackId);
    if (!track?.mdia?.minf?.stbl?.stsd?.entries) return undefined;
    for (const entry of track.mdia.minf.stbl.stsd.entries) {
      if (entry.avcC) {
        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        entry.avcC.write(stream);
        return new Uint8Array(stream.buffer, 8); // Skip 8-byte box header
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export async function transcodeWithWebCodecs(
  arrayBuffer: ArrayBuffer,
  config: VideoCompressConfig,
  onProgress: (p: VideoProgressMessage) => void
): Promise<WebCodecsResult> {
  if (!isWebCodecsSupported()) {
    throw new Error('WebCodecs API is not supported in this runtime environment.');
  }

  return new Promise((resolve, reject) => {
    const mp4boxFile = createFile();
    let videoTrack: any = null, audioTrack: any = null;
    let decoder: VideoDecoder | null = null, encoder: VideoEncoder | null = null;
    let muxer: Muxer<ArrayBufferTarget> | null = null;
    let canvas: OffscreenCanvas | null = null, ctx: OffscreenCanvasRenderingContext2D | null = null;

    let targetWidth = 1920, targetHeight = 1080;
    let targetFps = config.fps || 30, durationSec = 1;
    const isMuted = Boolean(config.muteAudio || config.audioBitrate === 0);
    let totalFrames = 0, framesProcessed = 0, samplesExtracted = 0;
    let allSamplesReceived = false;
    let startTime = performance.now(), lastEncodedTimestamp = -1;
    const frameIntervalMicros = 1_000_000 / targetFps;
    let isCompleted = false;
    let completionTimer: any = null;
    let watchdogTimer: any = null;

    const cleanup = () => {
      if (completionTimer) { clearInterval(completionTimer); completionTimer = null; }
      if (watchdogTimer) { clearTimeout(watchdogTimer); watchdogTimer = null; }
      try { if (decoder && decoder.state !== 'closed') decoder.close(); } catch {}
      try { if (encoder && encoder.state !== 'closed') encoder.close(); } catch {}
      if (canvas) { canvas.width = 0; canvas.height = 0; canvas = null; ctx = null; }
    };

    const finishIfReady = async () => {
      if (isCompleted) return;
      isCompleted = true;
      if (completionTimer) { clearInterval(completionTimer); completionTimer = null; }
      if (watchdogTimer) { clearTimeout(watchdogTimer); watchdogTimer = null; }
      try {
        if (decoder?.state === 'configured') await decoder.flush();
        if (encoder?.state === 'configured') await encoder.flush();
        if (muxer) {
          muxer.finalize();
          const outputBuffer = muxer.target.buffer;
          cleanup();
          resolve({ buffer: outputBuffer, width: targetWidth, height: targetHeight, duration: durationSec });
        } else {
          cleanup();
          reject(new Error('Muxer was not initialized'));
        }
      } catch (err: any) {
        cleanup();
        reject(err);
      }
    };

    // Inactivity watchdog: resets on progress, triggers only if pipeline stalls for >30s
    const resetWatchdog = (timeoutMs = 30000) => {
      if (watchdogTimer) clearTimeout(watchdogTimer);
      if (isCompleted) return;
      watchdogTimer = setTimeout(() => {
        if (!isCompleted) {
          cleanup();
          reject(new Error('WebCodecs processing stalled, falling back to standard engine.'));
        }
      }, timeoutMs);
    };

    resetWatchdog(30000);

    mp4boxFile.onError = (e: any) => {
      cleanup();
      reject(new Error(typeof e === 'string' ? e : e?.message || 'MP4 demuxing error'));
    };

    // Synchronous onReady (critical: do not await inside onReady or mp4box misses sample extraction)
    mp4boxFile.onReady = (info: any) => {
      try {
        videoTrack = info.videoTracks?.[0];
        if (!videoTrack) {
          cleanup();
          return reject(new Error('No video track found in MP4 file'));
        }

        audioTrack = info.audioTracks?.[0];
        durationSec = Math.max(0.1, info.duration / info.timescale);
        totalFrames = videoTrack.nb_samples || Math.round(durationSec * targetFps);

        const srcW = videoTrack.video?.width || videoTrack.track_width || 1920;
        const srcH = videoTrack.video?.height || videoTrack.track_height || 1080;
        const dims = calculateDimensions(srcW, srcH, config.resolution);
        targetWidth = dims.width;
        targetHeight = dims.height;

        const safetyMargin = (config.targetBytes || config.targetSizeMB) ? 0.965 : 1.0;

        const { videoBitrateBps } = calculateTargetBitrate(
          durationSec,
          config.targetBytes,
          config.targetSizeMB,
          config.crf ?? 23,
          targetWidth,
          targetHeight,
          targetFps,
          isMuted ? 0 : (config.audioBitrate ?? 128_000),
          safetyMargin
        );

        canvas = new OffscreenCanvas(targetWidth, targetHeight);
        ctx = canvas.getContext('2d')!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // 1. Initialize Muxer
        const muxerTarget = new ArrayBufferTarget();
        muxer = new Muxer({
          target: muxerTarget,
          video: {
            codec: 'avc',
            width: targetWidth,
            height: targetHeight,
            frameRate: targetFps
          },
          audio: (!isMuted && audioTrack?.codec?.startsWith('mp4a'))
            ? {
                codec: 'aac',
                numberOfChannels: audioTrack.audio?.channel_count || 2,
                sampleRate: audioTrack.audio?.sample_rate || 44100
              }
            : undefined,
          fastStart: 'in-memory',
          firstTimestampBehavior: 'offset'
        });

        // 2. Initialize VideoEncoder
        encoder = new VideoEncoder({
          output: (chunk, meta) => {
            try {
              if (muxer) muxer.addVideoChunk(chunk, meta);
            } catch (muxErr) {
              console.warn('Error adding video chunk to muxer:', muxErr);
            }
          },
          error: (e) => {
            cleanup();
            reject(new Error(`VideoEncoder error: ${e.message}`));
          }
        });

        const encoderConfig: VideoEncoderConfig = {
          codec: 'avc1.4d002a', // Main Profile Level 4.2
          width: targetWidth,
          height: targetHeight,
          bitrate: videoBitrateBps,
          framerate: targetFps,
          latencyMode: 'quality',
          bitrateMode: 'variable',
          hardwareAcceleration: 'prefer-hardware'
        };

        try {
          encoder.configure(encoderConfig);
        } catch {
          try {
            encoder.configure({ ...encoderConfig, codec: 'avc1.42001f' });
          } catch {
            encoder.configure({ ...encoderConfig, codec: 'avc1.42001f', hardwareAcceleration: 'no-preference' });
          }
        }

        // 3. Initialize VideoDecoder
        decoder = new VideoDecoder({
          output: (frame: VideoFrame) => {
            try {
              if (isCompleted) return;
              resetWatchdog(30000);

              // FPS Throttling
              if (lastEncodedTimestamp >= 0 && frame.timestamp - lastEncodedTimestamp < frameIntervalMicros * 0.85) {
                return; // Skip intermediate frame to reduce FPS
              }

              if (ctx && canvas && encoder && encoder.state === 'configured') {
                ctx.drawImage(frame, 0, 0, targetWidth, targetHeight);
                const isKeyFrame = framesProcessed % (targetFps * 2) === 0;

                const scaledFrame = new VideoFrame(canvas, {
                  timestamp: frame.timestamp,
                  duration: frame.duration ?? undefined
                });

                try {
                  encoder.encode(scaledFrame, { keyFrame: isKeyFrame });
                } catch (encErr) {
                  console.warn('Encoder frame dropped:', encErr);
                } finally {
                  scaledFrame.close(); // Immediate memory cleanup!
                }

                lastEncodedTimestamp = frame.timestamp;
                framesProcessed++;

                // Progress calculation
                const now = performance.now();
                const elapsedSec = Math.max(0.001, (now - startTime) / 1000);
                const currentFps = Math.round((framesProcessed / elapsedSec) * 10) / 10;
                const remainingFrames = Math.max(0, totalFrames - framesProcessed);
                const timeRemaining = formatTimeRemaining(currentFps > 0 ? remainingFrames / currentFps : 0);
                const percent = Math.min(99, Math.max(1, Math.round((framesProcessed / Math.max(1, totalFrames)) * 100)));

                onProgress({
                  type: 'progress',
                  percent,
                  fps: currentFps,
                  timeRemaining,
                  stage: 'Compressing...'
                });
              }
            } finally {
              frame.close(); // CRITICAL: prevent V8 crashes by strictly closing decoded frame
            }
          },
          error: (e) => {
            cleanup();
            reject(new Error(`VideoDecoder error: ${e.message}`));
          }
        });

        const description = extractAvcConfig(mp4boxFile, videoTrack.id);
        decoder.configure({
          codec: videoTrack.codec,
          description: description || undefined,
          codedWidth: srcW,
          codedHeight: srcH,
          hardwareAcceleration: 'prefer-hardware'
        });

        // Set sample extraction synchronously
        mp4boxFile.setExtractionOptions(videoTrack.id, null, { nbSamples: 100 });
        if (audioTrack) {
          mp4boxFile.setExtractionOptions(audioTrack.id, null, { nbSamples: 100 });
        }
        mp4boxFile.start();
      } catch (err: any) {
        cleanup();
        reject(err);
      }
    };

    mp4boxFile.onSamples = (trackId: number, _ref: any, samples: any[]) => {
      try {
        resetWatchdog(30000);
        if (videoTrack && trackId === videoTrack.id && decoder && decoder.state === 'configured') {
          samplesExtracted += samples.length;
          for (const sample of samples) {
            const chunk = new EncodedVideoChunk({
              type: sample.is_sync ? 'key' : 'delta',
              timestamp: (1_000_000 * sample.cts) / sample.timescale,
              duration: (1_000_000 * sample.duration) / sample.timescale,
              data: sample.data
            });
            decoder.decode(chunk);
          }
        } else if (!isMuted && audioTrack && trackId === audioTrack.id && muxer) {
          for (const sample of samples) {
            try {
              muxer.addAudioChunkRaw(
                sample.data,
                sample.is_sync ? 'key' : 'delta',
                (1_000_000 * sample.cts) / sample.timescale,
                (1_000_000 * sample.duration) / sample.timescale
              );
            } catch (audioErr) {
              console.warn('Audio sample mux warning:', audioErr);
            }
          }
        }
      } catch (err: any) {
        cleanup();
        reject(err);
      }
    };

    // Feed buffer to mp4box
    const bufferWithStart = arrayBuffer as ArrayBuffer & { fileStart?: number };
    bufferWithStart.fileStart = 0;
    mp4boxFile.appendBuffer(bufferWithStart);
    mp4boxFile.flush();

    allSamplesReceived = true;
    if (samplesExtracted > 0) {
      totalFrames = samplesExtracted;
    }

    // Finalize once extraction finishes and queues drain
    completionTimer = setInterval(async () => {
      if (isCompleted) return;
      const isDecodeQueueEmpty = !decoder || decoder.decodeQueueSize === 0;
      const isEncodeQueueEmpty = !encoder || encoder.encodeQueueSize === 0;
      if (
        (allSamplesReceived && isDecodeQueueEmpty && isEncodeQueueEmpty && framesProcessed > 0) ||
        (totalFrames > 0 && framesProcessed >= totalFrames && isEncodeQueueEmpty)
      ) {
        await finishIfReady();
      }
    }, 100);
  });
}
