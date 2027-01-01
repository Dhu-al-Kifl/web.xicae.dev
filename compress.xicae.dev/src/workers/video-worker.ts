/// <reference lib="webworker" />

import type {
  VideoCompressConfig,
  VideoProgressMessage,
  VideoDoneMessage,
  VideoErrorMessage
} from '../types/worker-messages';
import { isWebCodecsSupported, transcodeWithWebCodecs } from './webcodecs-engine';

declare const self: DedicatedWorkerGlobalScope;

function isMp4Format(fileName: string = '', mimeType: string = ''): boolean {
  const lowerName = fileName.toLowerCase();
  const lowerMime = mimeType.toLowerCase();
  return (
    lowerName.endsWith('.mp4') ||
    lowerName.endsWith('.m4v') ||
    lowerName.endsWith('.mov') ||
    lowerMime.includes('video/mp4') ||
    lowerMime.includes('video/mp4v-es') ||
    lowerMime.includes('video/quicktime')
  );
}

async function fileToArrayBuffer(file: File | Blob | ArrayBuffer): Promise<ArrayBuffer> {
  if (file instanceof ArrayBuffer) {
    return file;
  }
  return await file.arrayBuffer();
}

self.onmessage = async (e: MessageEvent<VideoCompressConfig>) => {
  const config = e.data;
  const fileName = config.fileName || 'video.mp4';
  const mimeType = config.mimeType || 'video/mp4';

  try {
    const rawBuffer = await fileToArrayBuffer(config.file);
    const originalSize = rawBuffer.byteLength;

    const onProgress = (prog: VideoProgressMessage) => {
      self.postMessage(prog);
    };

    let resultBlob: Blob | null = null;
    let engineUsed: 'webcodecs' | 'ffmpeg' = 'webcodecs';
    let outputWidth = 1920;
    let outputHeight = 1080;
    let outputDuration = config.durationSeconds || 1;

    const targetFormat = (config.format || 'mp4').toLowerCase();
    const isTrimmed = (config.trimStart !== undefined && config.trimStart > 0) || (config.trimEnd !== undefined && config.trimEnd > 0);
    const hasCustomCli = Boolean(config.customCliFlags);

    const shouldTryWebCodecs =
      config.enginePreference !== 'ffmpeg' &&
      !isTrimmed &&
      !hasCustomCli &&
      !config.normalizeAudio &&
      (!config.codec || config.codec === 'h264') &&
      targetFormat === 'mp4' &&
      isWebCodecsSupported() &&
      isMp4Format(fileName, mimeType);

    let webCodecsError: Error | null = null;

    if (shouldTryWebCodecs) {
      try {
        onProgress({
          type: 'progress',
          percent: 0,
          fps: 0,
          timeRemaining: 'Starting...',
          stage: 'Compressing...'
        });

        // Use isolated buffer slice to prevent buffer detachment issues
        const bufferCopy = rawBuffer.slice(0);
        const wcResult = await transcodeWithWebCodecs(bufferCopy, config, onProgress);

        resultBlob = new Blob([wcResult.buffer], { type: 'video/mp4' });
        engineUsed = 'webcodecs';
        outputWidth = wcResult.width;
        outputHeight = wcResult.height;
        outputDuration = wcResult.duration;
      } catch (err: any) {
        webCodecsError = err;
        // Fallback to FFmpeg
      }
    }

    // High Efficiency Encoding Fallback Path
    if (!resultBlob) {
      onProgress({
        type: 'progress',
        percent: 0,
        fps: 0,
        timeRemaining: 'Starting...',
        stage: 'Compressing...'
      });

      const { transcodeWithFFmpeg } = await import('./ffmpeg-engine');
      const uint8 = new Uint8Array(rawBuffer);
      const ffResult = await transcodeWithFFmpeg(uint8, fileName, config, onProgress);

      const mimeMap: Record<string, string> = {
        mp4: 'video/mp4',
        webm: 'video/webm',
        mkv: 'video/x-matroska',
        avi: 'video/x-msvideo',
        mov: 'video/quicktime',
        gif: 'image/gif',
        mp3: 'audio/mpeg',
        wav: 'audio/wav'
      };
      const outMime = mimeMap[targetFormat] || 'video/mp4';

      resultBlob = new Blob([ffResult.data.buffer as ArrayBuffer], { type: outMime });
      engineUsed = 'ffmpeg';
      outputDuration = ffResult.duration;
    }

    const compressedSize = resultBlob.size;
    const compressionRatio = originalSize > 0 ? compressedSize / originalSize : 1;
    const savedPercent = Math.max(0, Math.round((1 - compressionRatio) * 100));

    const outFileName = fileName.replace(/\.[^/.]+$/, '') + `_compressed.${targetFormat}`;

    const doneMessage: VideoDoneMessage = {
      type: 'done',
      blob: resultBlob,
      fileName: outFileName,
      originalSize,
      compressedSize,
      compressionRatio: Math.round(compressionRatio * 1000) / 1000,
      savedPercent,
      duration: outputDuration,
      engineUsed,
      width: outputWidth,
      height: outputHeight
    };

    self.postMessage(doneMessage);
  } catch (error: any) {
    const errorMessage: VideoErrorMessage = {
      type: 'error',
      error: error?.message || 'An unknown error occurred during video transcoding.'
    };
    self.postMessage(errorMessage);
  }
};
