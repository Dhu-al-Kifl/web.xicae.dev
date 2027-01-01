import type {
  ImageCompressConfig,
  ImageOutputFormat,
  ImageWorkerMessage
} from '../types/worker-messages';
import { stripExifFromFile } from './exif-stripper';

export interface ImageStudioOptions {
  format: 'webp' | 'avif' | 'jpeg' | 'png' | 'bmp' | 'ico';
  quality: number; // 1 to 100
  targetMaxBytes?: number | null;
  stripExif: boolean;
  maxDimension?: number | null;
  isLossless?: boolean;
}

export interface ImageStudioResult {
  blob: Blob;
  url: string;
  fileName: string;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  width: number;
  height: number;
  format: string;
}

let activeWorker: Worker | null = null;

function terminateWorker(): void {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

function runSingleCompression(
  file: File,
  config: ImageCompressConfig,
  onProgress?: (percent: number, stage: string) => void
): Promise<ImageStudioResult> {
  return new Promise((resolve, reject) => {
    terminateWorker();

    try {
      activeWorker = new Worker(
        new URL('../workers/image-worker.ts', import.meta.url),
        { type: 'module' }
      );
    } catch (err) {
      reject(new Error('Failed to spawn image compression worker'));
      return;
    }

    activeWorker.onmessage = (e: MessageEvent<ImageWorkerMessage>) => {
      const data = e.data;
      if (data.type === 'progress') {
        onProgress?.(data.percent, data.stage);
      } else if (data.type === 'done') {
        terminateWorker();
        const url = URL.createObjectURL(data.blob);
        resolve({
          blob: data.blob,
          url,
          fileName: data.fileName,
          originalSize: data.originalSize,
          compressedSize: data.compressedSize,
          savedPercent: data.savedPercent,
          width: data.width,
          height: data.height,
          format: data.format
        });
      } else if (data.type === 'error') {
        terminateWorker();
        reject(new Error(data.error || 'Image compression failed'));
      }
    };

    activeWorker.onerror = (err) => {
      terminateWorker();
      reject(new Error(err.message || 'Worker encounter error'));
    };

    activeWorker.postMessage(config);
  });
}

export function computeMaxDimensions(maxDimension?: number | null): {
  maxWidth?: number;
  maxHeight?: number;
} {
  if (!maxDimension || maxDimension <= 0) return {};
  return { maxWidth: maxDimension, maxHeight: maxDimension };
}

export async function compressStudioImage(
  file: File,
  options: ImageStudioOptions,
  onProgress?: (percent: number, stage: string) => void
): Promise<ImageStudioResult> {
  const isSvg = file.name.toLowerCase().endsWith('.svg') || file.type.includes('svg');
  if (isSvg && (options.format === ('svg' as any) || options.format === ('original' as any) || !options.format)) {
    onProgress?.(50, 'Executing lossless SVG minifier');
    const { optimizeSvg } = await import('./svg-optimizer');
    const text = await file.text();
    const opt = optimizeSvg(text);
    const url = URL.createObjectURL(opt.blob);
    onProgress?.(100, 'SVG Optimization complete');
    return {
      blob: opt.blob,
      url,
      fileName: file.name.replace(/\.[^/.]+$/, '') + '_optimized.svg',
      originalSize: opt.originalSize,
      compressedSize: opt.minifiedSize,
      savedPercent: opt.savedPercent,
      width: 0,
      height: 0,
      format: 'svg'
    };
  }

  let processedFile = file;
  if (options.stripExif) {
    onProgress?.(5, 'Stripping sensitive EXIF metadata');
    processedFile = await stripExifFromFile(file);
  }

  const { maxWidth, maxHeight } = computeMaxDimensions(options.maxDimension);

  let currentQuality = Math.max(1, Math.min(100, options.quality));
  if (options.isLossless) {
    currentQuality = 100;
  }

  const baseConfig: ImageCompressConfig = {
    file: processedFile,
    fileName: processedFile.name,
    mimeType: processedFile.type,
    format: options.format as ImageOutputFormat,
    quality: currentQuality,
    maxWidth,
    maxHeight,
    lossless: options.isLossless
  };

  onProgress?.(15, `Encoding ${options.format.toUpperCase()} (Quality: ${currentQuality}%)`);
  let result = await runSingleCompression(processedFile, baseConfig, onProgress);

  // If a strict target size ceiling is set and initial output exceeds it
  const targetBytes = options.targetMaxBytes;
  if (targetBytes && targetBytes > 0 && result.compressedSize > targetBytes && !options.isLossless) {
    let attempts = 0;
    let quality = currentQuality;
    let currentMaxWidth = maxWidth;
    let currentMaxHeight = maxHeight;

    while (result.compressedSize > targetBytes && attempts < 2) {
      attempts++;
      const ratio = targetBytes / result.compressedSize;
      quality = Math.max(15, Math.floor(quality * ratio * 0.92));

      onProgress?.(
        30 + attempts * 25,
        `Optimizing to meet max size ceiling (${quality}% quality pass)`
      );

      // If quality is already quite low, reduce dimensions slightly
      if (quality <= 25 && !currentMaxWidth) {
        currentMaxWidth = Math.round(result.width * 0.85);
        currentMaxHeight = Math.round(result.height * 0.85);
      }

      const retryConfig: ImageCompressConfig = {
        ...baseConfig,
        quality,
        maxWidth: currentMaxWidth,
        maxHeight: currentMaxHeight
      };

      try {
        const nextResult = await runSingleCompression(processedFile, retryConfig, onProgress);
        // Revoke intermediate object URL
        URL.revokeObjectURL(result.url);
        result = nextResult;
      } catch {
        break;
      }
    }
  }

  return result;
}
