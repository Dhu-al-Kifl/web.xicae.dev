/// <reference lib="webworker" />

import type {
  ImageCompressConfig,
  ImageProgressMessage,
  ImageDoneMessage,
  ImageErrorMessage,
  ImageOutputFormat
} from '../types/worker-messages';
import { isHeic, decodeHeic } from './heic-decoder';
import { encodeBmp } from './bmp-encoder';
import { encodeIco } from './ico-encoder';

declare const self: DedicatedWorkerGlobalScope;

function calculateTargetDimensions(
  srcW: number,
  srcH: number,
  maxW?: number,
  maxH?: number,
  scaleFactor?: number
): { width: number; height: number } {
  if (scaleFactor && scaleFactor > 0 && scaleFactor <= 1) {
    return {
      width: Math.max(1, Math.round(srcW * scaleFactor)),
      height: Math.max(1, Math.round(srcH * scaleFactor))
    };
  }
  if (!maxW && !maxH) return { width: srcW, height: srcH };

  const limitW = maxW || srcW;
  const limitH = maxH || srcH;
  const scale = Math.min(1, Math.min(limitW / srcW, limitH / srcH));

  return {
    width: Math.max(1, Math.round(srcW * scale)),
    height: Math.max(1, Math.round(srcH * scale))
  };
}

async function resizeImageData(imageData: ImageData, targetW: number, targetH: number): Promise<ImageData> {
  if (imageData.width === targetW && imageData.height === targetH) {
    return imageData;
  }
  const bitmap = await createImageBitmap(imageData);
  const canvas = new OffscreenCanvas(targetW, targetH);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();
  const resized = ctx.getImageData(0, 0, targetW, targetH);
  // Free canvas backbuffer memory immediately
  canvas.width = 0;
  canvas.height = 0;
  return resized;
}

function resolveFormat(format?: ImageOutputFormat, fileName: string = '', mimeType: string = ''): 'jpeg' | 'png' | 'webp' | 'avif' | 'bmp' | 'ico' {
  if (format && format !== 'original') {
    return format;
  }
  const lower = (fileName + ' ' + mimeType).toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('avif')) return 'avif';
  if (lower.includes('bmp')) return 'bmp';
  if (lower.includes('ico')) return 'ico';
  return 'jpeg';
}

function getOutputFilename(originalName: string, format: string): string {
  const base = originalName.replace(/\.[^/.]+$/, '');
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `${base}_compressed.${ext}`;
}

self.onmessage = async (e: MessageEvent<ImageCompressConfig>) => {
  const config = e.data;
  const fileName = config.fileName || 'image.jpg';
  const mimeType = config.mimeType || '';

  const emitProgress = (percent: number, stage: string) => {
    const msg: ImageProgressMessage = { type: 'progress', percent, stage };
    self.postMessage(msg);
  };

  try {
    emitProgress(5, 'Reading image data into memory');

    let buffer: ArrayBuffer;
    let blob: Blob;

    if (config.file instanceof ArrayBuffer) {
      buffer = config.file;
      blob = new Blob([buffer], { type: mimeType });
    } else {
      blob = config.file;
      buffer = await blob.arrayBuffer();
    }

    const originalSize = buffer.byteLength;
    const targetFormat = resolveFormat(config.format, fileName, mimeType);

    let imageData: ImageData;
    let outWidth = 0;
    let outHeight = 0;

    // 1. Decode Input
    if (isHeic(fileName, mimeType, buffer)) {
      emitProgress(20, 'Decoding image...');
      const rawHeicData = await decodeHeic(buffer);
      const dims = calculateTargetDimensions(rawHeicData.width, rawHeicData.height, config.maxWidth, config.maxHeight, config.scaleFactor);
      outWidth = dims.width;
      outHeight = dims.height;
      imageData = await resizeImageData(rawHeicData, dims.width, dims.height);
    } else {
      emitProgress(25, 'Reading image...');
      const bitmap = await createImageBitmap(blob);
      const dims = calculateTargetDimensions(bitmap.width, bitmap.height, config.maxWidth, config.maxHeight, config.scaleFactor);
      outWidth = dims.width;
      outHeight = dims.height;

      const canvas = new OffscreenCanvas(dims.width, dims.height);
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap, 0, 0, dims.width, dims.height);
      bitmap.close();

      imageData = ctx.getImageData(0, 0, dims.width, dims.height);
      // Immediately release canvas backbuffer memory
      canvas.width = 0;
      canvas.height = 0;
    }

    emitProgress(50, `Optimizing ${targetFormat.toUpperCase()}...`);

    // 2. Compress via targeted engine (strictly lazy loaded on-demand)
    let compressedBuffer: ArrayBuffer;
    let finalMime = 'image/jpeg';
    const quality = Math.max(1, Math.min(100, config.quality ?? 80));

    if (targetFormat === 'jpeg') {
      finalMime = 'image/jpeg';
      emitProgress(65, 'Compressing photo...');
      const { default: jpegEncode } = await import('@jsquash/jpeg/encode');
      compressedBuffer = await jpegEncode(imageData, { quality });
    } else if (targetFormat === 'png') {
      finalMime = 'image/png';
      emitProgress(60, 'Processing PNG...');
      const [{ default: pngEncode }, { default: oxipngOptimise }] = await Promise.all([
        import('@jsquash/png/encode'),
        import('@jsquash/oxipng/optimise')
      ]);
      const rawPng = await pngEncode(imageData);

      emitProgress(75, 'Applying lossless compression...');
      const oxipngLevel = Math.max(0, Math.min(6, config.pngOptimizationLevel ?? 2));
      compressedBuffer = await oxipngOptimise(rawPng, { level: oxipngLevel });
    } else if (targetFormat === 'webp') {
      finalMime = 'image/webp';
      emitProgress(70, 'Compressing WebP...');
      const { default: webpEncode } = await import('@jsquash/webp/encode');
      compressedBuffer = await webpEncode(imageData, {
        quality,
        lossless: config.lossless ? 1 : 0
      });
    } else if (targetFormat === 'avif') {
      finalMime = 'image/avif';
      emitProgress(70, 'Compressing AVIF...');
      const { default: avifEncode } = await import('@jsquash/avif/encode');
      compressedBuffer = await avifEncode(imageData, { quality, speed: 6 });
    } else if (targetFormat === 'bmp') {
      finalMime = 'image/bmp';
      emitProgress(70, 'Encoding BMP...');
      compressedBuffer = encodeBmp(imageData);
    } else if (targetFormat === 'ico') {
      finalMime = 'image/x-icon';
      emitProgress(60, 'Preparing icon...');
      let icoImageData = imageData;
      if (icoImageData.width > 256 || icoImageData.height > 256) {
        const icoDims = calculateTargetDimensions(icoImageData.width, icoImageData.height, 256, 256);
        icoImageData = await resizeImageData(icoImageData, icoDims.width, icoDims.height);
        outWidth = icoDims.width;
        outHeight = icoDims.height;
      }
      const { default: pngEncode } = await import('@jsquash/png/encode');
      const rawPng = await pngEncode(icoImageData);
      emitProgress(80, 'Packaging icon...');
      compressedBuffer = encodeIco(new Uint8Array(rawPng), icoImageData.width, icoImageData.height);
    } else {
      throw new Error(`Unsupported target image format: ${targetFormat}`);
    }

    emitProgress(95, 'Finalizing file...');

    const resultBlob = new Blob([compressedBuffer], { type: finalMime });
    const compressedSize = resultBlob.size;
    const compressionRatio = originalSize > 0 ? compressedSize / originalSize : 1;
    const savedPercent = Math.max(0, Math.round((1 - compressionRatio) * 100));

    emitProgress(100, 'Compression completed successfully');

    const doneMessage: ImageDoneMessage = {
      type: 'done',
      blob: resultBlob,
      fileName: getOutputFilename(fileName, targetFormat),
      originalSize,
      compressedSize,
      compressionRatio: Math.round(compressionRatio * 1000) / 1000,
      savedPercent,
      width: outWidth,
      height: outHeight,
      format: targetFormat
    };

    self.postMessage(doneMessage);
  } catch (err: any) {
    const errorMsg: ImageErrorMessage = {
      type: 'error',
      error: err?.message || 'An error occurred during image compression.'
    };
    self.postMessage(errorMsg);
  }
};
