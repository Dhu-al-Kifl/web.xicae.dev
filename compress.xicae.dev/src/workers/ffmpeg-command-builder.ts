/**
 * ffmpeg-command-builder.ts - Modular FFmpeg CLI Argument Generator
 * Builds high-performance, container-safe commands for all symmetric video & audio formats.
 */

import type { VideoCompressConfig } from '../types/worker-messages';
import { calculateTargetBitrate } from './video-math';

export interface CommandBuilderOptions {
  inputName: string;
  outputName: string;
  outExt: string;
  ext: string;
  concurrency?: number;
  trimArgs: string[];
  estimatedDuration: number;
  config: VideoCompressConfig;
}

export function buildScaleFilter(resolution?: VideoCompressConfig['resolution'], isFromGif?: boolean): string | null {
  if (!resolution || resolution === 'original') {
    return isFromGif ? 'scale=trunc(iw/2)*2:trunc(ih/2)*2' : null;
  }
  if (resolution === '50pct') {
    return 'scale=trunc(iw/4)*2:trunc(ih/4)*2';
  }
  let maxW = 1920;
  let maxH = 1080;
  if (resolution === '1080p') {
    maxW = 1920;
    maxH = 1080;
  } else if (resolution === '720p') {
    maxW = 1280;
    maxH = 720;
  } else if (resolution === '480p') {
    maxW = 854;
    maxH = 480;
  } else if (typeof resolution === 'object') {
    maxW = resolution.width;
    maxH = resolution.height;
  }
  return `scale='min(${maxW},iw)':'min(${maxH},ih)':force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2`;
}

export function buildFFmpegArgs(opts: CommandBuilderOptions): string[] {
  const { inputName, outputName, outExt, ext, concurrency, trimArgs, estimatedDuration, config } = opts;
  const hwThreads = typeof navigator !== 'undefined' ? Math.min(Math.max(navigator.hardwareConcurrency || 4, 2), 8) : 4;
  let threadCount = typeof concurrency === 'number' && concurrency > 0 ? Math.min(concurrency, 8) : hwThreads;
  if (config.codec === 'vp9' || config.codec === 'vp8' || outExt === 'webm') {
    threadCount = 1; // Avoid pthread locks in WASM libvpx
  }
  const args: string[] = [];

  args.push(...trimArgs, '-i', inputName, '-threads', threadCount.toString());

  const vfFilters: string[] = [];
  const scaleFilter = buildScaleFilter(config.resolution, ext === 'gif');
  if (scaleFilter) vfFilters.push(scaleFilter);
  if (vfFilters.length > 0) args.push('-vf', vfFilters.join(','));
  if (config.fps && config.fps > 0) args.push('-r', config.fps.toString());

  const isMute = Boolean(config.muteAudio || config.audioBitrate === 0 || config.customCliFlags?.includes('-an') || ext === 'gif');
  const effectiveAudioBitrate = isMute ? 0 : (config.audioBitrate ?? 128_000);
  const audioKbps = Math.round(effectiveAudioBitrate / 1000);

  // Audio-only formats
  if (['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'opus', 'aiff', 'aif'].includes(outExt)) {
    args.push('-vn');
    if (config.normalizeAudio) args.push('-af', 'loudnorm=I=-16:TP=-0.17:LRA=11');

    if (outExt === 'mp3') {
      args.push('-c:a', 'libmp3lame', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'wav') {
      args.push('-c:a', 'pcm_s16le');
    } else if (outExt === 'aac' || outExt === 'm4a') {
      args.push('-c:a', 'aac', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'flac') {
      args.push('-c:a', 'flac');
    } else if (outExt === 'ogg') {
      args.push('-c:a', 'libvorbis', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'opus') {
      args.push('-c:a', 'libopus', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'aiff' || outExt === 'aif') {
      args.push('-c:a', 'pcm_s16be');
    }
    args.push(outputName);
    return args;
  }

  // Animated GIF Output
  if (outExt === 'gif') {
    const fps = Math.min(config.fps || 15, 24);
    const baseScale = buildScaleFilter(config.resolution, false);
    const scalePart = baseScale ? `${baseScale},` : 'scale=trunc(iw/2)*2:trunc(ih/2)*2,';
    args.push('-an', '-vf', `fps=${fps},${scalePart}split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`);
    args.push('-loop', '0', outputName);
    return args;
  }

  const chosenCodec = config.codec;

  // 1. Direct Stream Copy (Lossless Passthrough)
  if (chosenCodec === 'copy') {
    args.push('-c:v', 'copy');
    if (isMute) {
      args.push('-an');
    } else {
      args.push('-c:a', 'copy');
    }
    if (outExt === 'mp4' || outExt === 'mov') {
      args.push('-movflags', '+faststart');
    }
    args.push(outputName);
    return args;
  }

  // 2. Video Codec Selection
  if (chosenCodec === 'hevc') {
    args.push('-c:v', 'libx265', '-preset', 'ultrafast', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p');
  } else if (chosenCodec === 'vp9' || (outExt === 'webm' && chosenCodec !== 'vp8')) {
    args.push('-c:v', 'libvpx-vp9', '-quality', 'realtime', '-speed', '8', '-pix_fmt', 'yuv420p');
  } else if (chosenCodec === 'vp8') {
    args.push('-c:v', 'libvpx', '-quality', 'realtime', '-speed', '8', '-pix_fmt', 'yuv420p');
  } else if (chosenCodec === 'prores') {
    args.push('-c:v', 'prores_ks', '-profile:v', '2', '-pix_fmt', 'yuv422p10le');
  } else if (outExt === 'wmv') {
    args.push('-c:v', 'msmpeg4v2', '-q:v', '4');
  } else {
    // Default: Universal libx264
    args.push('-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p');
  }

  // 3. Video Bitrate / CRF
  if (config.targetBytes || config.targetSizeMB) {
    const { videoBitrateBps } = calculateTargetBitrate(
      estimatedDuration,
      config.targetBytes,
      config.targetSizeMB,
      config.crf ?? 23,
      1920,
      1080,
      config.fps || 30,
      effectiveAudioBitrate,
      0.965
    );
    const kbps = Math.round(videoBitrateBps / 1000);
    args.push('-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.5)}k`, '-bufsize', `${Math.round(kbps * 2)}k`);
  } else {
    const crf = Math.max(18, Math.min(32, config.crf ?? 23));
    if (chosenCodec === 'vp9' || (outExt === 'webm' && chosenCodec !== 'vp8')) {
      args.push('-b:v', '0', '-crf', crf.toString());
    } else if (chosenCodec !== 'prores') {
      args.push('-crf', crf.toString());
    }
  }

  // 4. Audio Codec Selection matching container
  if (isMute) {
    args.push('-an');
  } else {
    if (config.normalizeAudio) args.push('-af', 'loudnorm=I=-16:TP=-0.17:LRA=11');
    if (outExt === 'webm') {
      args.push('-c:a', 'libopus', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'avi') {
      args.push('-c:a', 'mp3', '-b:a', `${audioKbps}k`);
    } else if (outExt === 'wmv') {
      args.push('-c:a', 'wmav2', '-b:a', `${audioKbps}k`);
    } else if (chosenCodec === 'prores') {
      args.push('-c:a', 'pcm_s16le');
    } else {
      args.push('-c:a', 'aac', '-b:a', `${audioKbps}k`);
    }
  }

  if (outExt === 'mp4' || outExt === 'mov') {
    args.push('-movflags', '+faststart');
  }

  args.push(outputName);
  return args;
}
