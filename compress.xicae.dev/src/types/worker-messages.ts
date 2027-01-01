export type VideoResolutionPreset = 'original' | '1080p' | '720p' | '480p' | '50pct' | { width: number; height: number };

export interface VideoCompressConfig {
  file: File | Blob | ArrayBuffer;
  fileName?: string;
  mimeType?: string;
  targetBytes?: number;
  targetSizeMB?: number;
  durationSeconds?: number;
  crf?: number; // 18 to 32
  resolution?: VideoResolutionPreset;
  fps?: number;
  audioBitrate?: number; // In bps (default 128_000)
  muteAudio?: boolean;
  normalizeAudio?: boolean;
  codec?: 'h264' | 'vp9' | 'hevc' | 'vp8' | 'prores' | 'copy';
  enginePreference?: 'auto' | 'webcodecs' | 'ffmpeg';
  format?: string;
  concurrency?: number;
  ffmpegCoreBaseUrl?: string;
  trimStart?: number;
  trimEnd?: number;
  customCliFlags?: string;
}

export interface VideoProgressMessage {
  type: 'progress';
  percent: number;
  fps: number;
  timeRemaining: string;
  stage?: string;
}

export interface VideoDoneMessage {
  type: 'done';
  blob: Blob;
  fileName: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number; // e.g. 0.42 (42% of original)
  savedPercent: number; // e.g. 58 (%)
  duration: number;
  engineUsed: 'webcodecs' | 'ffmpeg';
  width: number;
  height: number;
}

export interface VideoErrorMessage {
  type: 'error';
  error: string;
}

export type VideoWorkerMessage = VideoProgressMessage | VideoDoneMessage | VideoErrorMessage;

export type ImageOutputFormat = 'jpeg' | 'png' | 'webp' | 'avif' | 'bmp' | 'ico' | 'original';

export interface ImageCompressConfig {
  file: File | Blob | ArrayBuffer;
  fileName?: string;
  mimeType?: string;
  format?: ImageOutputFormat;
  quality?: number; // 1 to 100
  pngOptimizationLevel?: number; // 0 to 6 (OxiPNG)
  maxWidth?: number;
  maxHeight?: number;
  scaleFactor?: number;
  lossless?: boolean;
}

export interface ImageProgressMessage {
  type: 'progress';
  percent: number;
  stage: string;
}

export interface ImageDoneMessage {
  type: 'done';
  blob: Blob;
  fileName: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  savedPercent: number;
  width: number;
  height: number;
  format: string;
}

export interface ImageErrorMessage {
  type: 'error';
  error: string;
}

export type ImageWorkerMessage = ImageProgressMessage | ImageDoneMessage | ImageErrorMessage;
