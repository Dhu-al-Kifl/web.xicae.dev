/**
 * cli-generator.ts - Generates and parses dynamic FFmpeg CLI command strings
 */

export interface CliGeneratorParams {
  inputFile?: string;
  format?: string;
  crf?: number;
  resolution?: string;
  trimStart?: number | null;
  trimEnd?: number | null;
  fps?: number | null;
  muteAudio?: boolean;
  codec?: string | null;
}

export function generateFFmpegCommand(params: CliGeneratorParams): string {
  const input = params.inputFile || 'input.mp4';
  const format = (params.format || 'mp4').toLowerCase();
  const baseName = input.replace(/\.[^/.]+$/, '');
  const output = `${baseName}_compressed.${format}`;

  const args: string[] = ['ffmpeg'];

  // Trimming flags
  if (params.trimStart !== undefined && params.trimStart !== null && params.trimStart > 0) {
    args.push('-ss', params.trimStart.toFixed(1));
  }
  if (params.trimEnd !== undefined && params.trimEnd !== null && params.trimEnd > 0) {
    args.push('-to', params.trimEnd.toFixed(1));
  }

  // Input
  args.push('-i', input);

  // Video Filters (Scale & FPS)
  const vfFilters: string[] = [];
  if (params.resolution === '1080p') {
    vfFilters.push('scale=1920:1080:force_original_aspect_ratio=decrease');
  } else if (params.resolution === '720p') {
    vfFilters.push('scale=1280:720:force_original_aspect_ratio=decrease');
  } else if (params.resolution === '480p') {
    vfFilters.push('scale=854:480:force_original_aspect_ratio=decrease');
  } else if (params.resolution === '50pct') {
    vfFilters.push('scale=iw/2:ih/2');
  }

  if (vfFilters.length > 0) {
    args.push('-vf', `"${vfFilters.join(',')}"`);
  }

  if (params.fps && params.fps > 0) {
    args.push('-r', params.fps.toString());
  }

  // Codecs & CRF
  if (format === 'mp3') {
    args.push('-vn', '-c:a', 'libmp3lame', '-q:a', '2');
  } else if (format === 'wav') {
    args.push('-vn', '-c:a', 'pcm_s16le');
  } else if (format === 'aac' || format === 'm4a') {
    args.push('-vn', '-c:a', 'aac', '-b:a', '192k');
  } else if (format === 'flac') {
    args.push('-vn', '-c:a', 'flac');
  } else if (format === 'ogg') {
    args.push('-vn', '-c:a', 'libvorbis', '-q:a', '4');
  } else if (format === 'opus') {
    args.push('-vn', '-c:a', 'libopus', '-b:a', '128k');
  } else if (format === 'aiff' || format === 'aif') {
    args.push('-vn', '-c:a', 'pcm_s16be');
  } else if (format === 'gif') {
    args.push('-an', '-loop', '0');
  } else if (format === 'webm') {
    args.push('-c:v', 'libvpx-vp9', '-crf', (params.crf ?? 28).toString(), '-b:v', '0');
    if (params.muteAudio) {
      args.push('-an');
    } else {
      args.push('-c:a', 'libopus');
    }
  } else if (format === 'avi') {
    args.push('-c:v', 'libx264', '-crf', (params.crf ?? 23).toString(), '-preset', 'fast');
    if (params.muteAudio) {
      args.push('-an');
    } else {
      args.push('-c:a', 'mp3', '-b:a', '192k');
    }
  } else if (format === 'wmv') {
    args.push('-c:v', 'msmpeg4v2', '-q:v', '4');
    if (params.muteAudio) {
      args.push('-an');
    } else {
      args.push('-c:a', 'wmav2', '-b:a', '128k');
    }
  } else {
    // MP4, MOV, MKV, FLV, TS
    const vCodec = params.codec || 'libx264';
    args.push('-c:v', vCodec, '-crf', (params.crf ?? 23).toString(), '-preset', 'fast');
    if (params.muteAudio) {
      args.push('-an');
    } else {
      args.push('-c:a', 'aac', '-b:a', '128k');
    }
    if (format === 'mp4' || format === 'mov') {
      args.push('-movflags', '+faststart');
    }
  }

  args.push(output);
  return args.join(' ');
}
