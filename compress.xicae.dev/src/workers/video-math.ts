import type { VideoResolutionPreset } from '../types/worker-messages';

export interface CalculatedVideoParams {
  width: number;
  height: number;
  fps: number;
  bitrateBps: number;
  audioBitrateBps: number;
}

/**
 * Calculates target video bitrate from target byte size or CRF preset.
 * Formula: bitrate = (targetBytes * 8) / durationSeconds - audioBitrate
 */
export function calculateTargetBitrate(
  durationSeconds: number,
  targetBytes?: number,
  targetSizeMB?: number,
  crf: number = 23,
  width: number = 1920,
  height: number = 1080,
  fps: number = 30,
  audioBitrate: number = 128_000,
  safetyMargin: number = 1.0
): { videoBitrateBps: number; audioBitrateBps: number } {
  const safeDuration = Math.max(0.1, durationSeconds);
  const audioBps = audioBitrate === 0 ? 0 : Math.max(32_000, Math.min(320_000, audioBitrate));

  const resolvedTargetBytes = targetBytes ?? (targetSizeMB ? targetSizeMB * 1024 * 1024 : undefined);

  if (resolvedTargetBytes && resolvedTargetBytes > 0) {
    const budgetedBytes = resolvedTargetBytes * safetyMargin;
    const totalBits = budgetedBytes * 8;
    const totalBitrate = totalBits / safeDuration;
    // bitrate = (budgetedBytes * 8) / durationSeconds - audioBitrate
    const rawVideoBitrate = totalBitrate - audioBps;
    // Clamp to ensure minimum valid video bitrate
    const videoBitrateBps = Math.max(100_000, Math.round(rawVideoBitrate));
    return { videoBitrateBps, audioBitrateBps: audioBps };
  }

  // CRF-based estimation (presets 18 to 32)
  const clampedCrf = Math.max(18, Math.min(32, crf));
  const pixelsPerSec = width * height * fps;
  // Baseline: CRF 23 ~ 0.07 bits per pixel. Halves/doubles roughly every 6 CRF steps.
  const bitsPerPixel = 0.07 * Math.pow(2, (23 - clampedCrf) / 6);
  const estimatedBitrate = Math.round(pixelsPerSec * bitsPerPixel);
  const videoBitrateBps = Math.max(150_000, Math.min(25_000_000, estimatedBitrate));

  return { videoBitrateBps, audioBitrateBps: audioBps };
}

/**
 * Analyzes aspect ratio and flags extreme panoramas or vertical shorts.
 */
export interface AspectRatioInfo {
  ratio: number;
  isVertical: boolean;
  isPanoramic: boolean;
  isExtreme: boolean;
  description: string;
}

export function analyzeAspectRatio(width: number, height: number): AspectRatioInfo {
  const safeW = Math.max(1, Number.isFinite(width) ? width : 1920);
  const safeH = Math.max(1, Number.isFinite(height) ? height : 1080);
  const ratio = Math.round((safeW / safeH) * 100) / 100;
  const isVertical = safeH > safeW;
  const isPanoramic = ratio >= 2.4;
  const isExtreme = ratio >= 5.0 || ratio <= 0.2; // e.g. 10000x500 (20:1) or 500x10000 (1:20)

  let description = 'Standard';
  if (isPanoramic) description = 'Ultra-Wide Panorama';
  else if (ratio <= 0.58) description = 'Vertical Short (9:16)';
  else if (ratio >= 1.7) description = 'Widescreen (16:9)';
  else if (ratio >= 1.3) description = 'Standard (4:3)';
  else if (ratio >= 0.95 && ratio <= 1.05) description = 'Square (1:1)';

  return { ratio, isVertical, isPanoramic, isExtreme, description };
}

/**
 * Validates whether target file size exceeds original file size.
 */
export interface TargetSizeValidation {
  isLarger: boolean;
  targetBytes: number;
  originalBytes: number;
  warning: string | null;
}

export function validateTargetSize(
  targetBytesOrMb: number,
  originalBytes: number,
  isMbInput: boolean = false
): TargetSizeValidation {
  const targetBytes = isMbInput ? targetBytesOrMb * 1024 * 1024 : targetBytesOrMb;
  if (!targetBytes || targetBytes <= 0 || !originalBytes || originalBytes <= 0) {
    return { isLarger: false, targetBytes, originalBytes, warning: null };
  }

  const isLarger = targetBytes > originalBytes;
  const warning = isLarger
    ? `Target size (${(targetBytes / 1024 / 1024).toFixed(1)} MB) exceeds original file (${(originalBytes / 1024 / 1024).toFixed(1)} MB). Compressing may increase file size.`
    : null;

  return { isLarger, targetBytes, originalBytes, warning };
}

/**
 * Calculates downscaled dimensions adhering to H.264 even-pixel requirements,
 * with portrait/vertical orientation awareness and extreme aspect ratio bounds.
 */
export function calculateDimensions(
  srcWidth: number,
  srcHeight: number,
  preset: VideoResolutionPreset = 'original'
): { width: number; height: number } {
  // Defensive clamp for non-positive or non-finite inputs
  const safeSrcW = Math.max(16, Number.isFinite(srcWidth) ? srcWidth : 1920);
  const safeSrcH = Math.max(16, Number.isFinite(srcHeight) ? srcHeight : 1080);
  const isVertical = safeSrcH > safeSrcW;

  // Maximum dimension cap for GPU/hardware encoder safety (H.264 Level 5.2 max is 4096)
  const MAX_DIMENSION = 4096;

  if (preset === 'original' || !preset) {
    let w = safeSrcW;
    let h = safeSrcH;
    if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
      const clampScale = Math.min(MAX_DIMENSION / w, MAX_DIMENSION / h);
      w = Math.round(w * clampScale);
      h = Math.round(h * clampScale);
    }
    return {
      width: Math.max(16, makeEven(w)),
      height: Math.max(16, makeEven(h))
    };
  }

  let maxW = safeSrcW;
  let maxH = safeSrcH;

  if (preset === '1080p') {
    maxW = 1920;
    maxH = 1080;
  } else if (preset === '720p') {
    maxW = 1280;
    maxH = 720;
  } else if (preset === '480p') {
    maxW = 854;
    maxH = 480;
  } else if (preset === '50pct') {
    maxW = Math.round(safeSrcW * 0.5);
    maxH = Math.round(safeSrcH * 0.5);
  } else if (typeof preset === 'object') {
    maxW = preset.width;
    maxH = preset.height;
  }

  const scale = Math.min(1, Math.min(maxW / safeSrcW, maxH / safeSrcH));
  let scaledWidth = makeEven(Math.round(safeSrcW * scale));
  let scaledHeight = makeEven(Math.round(safeSrcH * scale));

  // Cap extreme dimensions to hardware limits
  if (scaledWidth > MAX_DIMENSION) scaledWidth = MAX_DIMENSION;
  if (scaledHeight > MAX_DIMENSION) scaledHeight = MAX_DIMENSION;

  return {
    width: Math.max(16, scaledWidth),
    height: Math.max(16, scaledHeight)
  };
}

/**
 * Ensures dimensions are even (divisible by 2) for H.264 macroblocks.
 */
export function makeEven(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 16;
  return Math.floor(val / 2) * 2;
}

/**
 * Formats seconds into human-readable MM:SS or seconds string.
 */
export function formatTimeRemaining(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return 'calculating...';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
