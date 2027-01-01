import type { VideoCompressConfig, ImageCompressConfig, VideoWorkerMessage, ImageWorkerMessage } from '../types/worker-messages';
import { stripExifFromFile } from './exif-stripper';

let activeWorker: Worker | null = null;

export interface CompressionOptions {
  crf: number;
  targetMb: number | null;
  format: string;
  resolution: string;
  muteAudio?: boolean;
  normalizeAudio?: boolean;
  codec?: 'h264' | 'vp9' | 'hevc' | 'vp8' | 'prores' | 'copy';
  trimStart?: number | null;
  trimEnd?: number | null;
  stripExif?: boolean;
  customCliFlags?: string;
  dpi?: number;
  pdfQuality?: number;
  grayscale?: boolean;
}

export function terminateActiveWorker(): void {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function executePdfCompression(
  file: File,
  options: {
    dpi?: number;
    quality?: number;
    grayscale?: boolean;
    blackAndWhite?: boolean;
    stripMetadata?: boolean;
  } = {}
): Promise<void> {
  terminateActiveWorker();
  const { compressPdfFile } = await import('./pdf-compressor');

  try {
    window.dispatchEvent(new CustomEvent('compress:job-progress', {
      detail: { percent: 5, stage: 'Loading PDF document...', timeRemaining: 'Reading pages' }
    }));

    const result = await compressPdfFile(file, {
      dpi: options.dpi || 150,
      quality: options.quality,
      grayscale: options.grayscale,
      blackAndWhite: options.blackAndWhite,
      stripMetadata: options.stripMetadata,
      onProgress: (prog) => {
        window.dispatchEvent(new CustomEvent('compress:job-progress', {
          detail: {
            percent: prog.percent,
            stage: `Processing Page ${prog.pagesProcessed} of ${prog.totalPages}`,
            timeRemaining: `${prog.totalPages - prog.pagesProcessed} pages left`
          }
        }));
      }
    });

    const baseName = file.name.replace(/\.pdf$/i, '');
    window.dispatchEvent(new CustomEvent('compress:job-complete', {
      detail: {
        blob: result.blob,
        fileName: `${baseName}_compressed.pdf`,
        originalSize: result.originalSize,
        compressedSize: result.compressedSize,
        savedPercent: result.savedPercent,
        format: 'pdf',
        width: 0,
        height: 0,
        engineUsed: 'High Efficiency Compressor'
      }
    }));
  } catch (err: any) {
    window.dispatchEvent(new CustomEvent('compress:job-error', {
      detail: { error: err.message || 'PDF downsampling failed' }
    }));
  }
}

export async function executeCompression(
  file: File,
  category: 'video' | 'audio' | 'image' | 'pdf' | 'unknown',
  params: CompressionOptions
): Promise<void> {
  terminateActiveWorker();

  if (category === 'pdf' || params.format === 'pdf') {
    return executePdfCompression(file, {
      dpi: params.dpi || 150,
      quality: params.pdfQuality,
      grayscale: params.grayscale,
      blackAndWhite: (params as any).blackAndWhite,
      stripMetadata: (params as any).stripMetadata
    });
  }

  // Resolve 'auto' format to original source extension
  let resolvedFormat = params.format;
  if (!resolvedFormat || resolvedFormat === 'auto') {
    const ext = file.name.includes('.') ? (file.name.split('.').pop() || '').toLowerCase() : '';
    if (category === 'image' && (ext === 'heic' || ext === 'heif')) {
      resolvedFormat = 'jpeg';
    } else if (ext) {
      resolvedFormat = ext;
    } else {
      resolvedFormat = category === 'image' ? 'webp' : (category === 'audio' ? 'mp3' : 'mp4');
    }
  }

  const isVideoOrAudio =
    category === 'video' ||
    category === 'audio' ||
    ['mp4', 'webm', 'mkv', 'mov', 'avi', 'mp3', 'wav'].includes(resolvedFormat);

  if (isVideoOrAudio) {
    activeWorker = new Worker(new URL('../workers/video-worker.ts', import.meta.url), { type: 'module' });

    const config: VideoCompressConfig = {
      file,
      fileName: file.name,
      mimeType: file.type,
      targetSizeMB: params.targetMb || undefined,
      crf: params.crf,
      resolution: params.resolution as any,
      format: resolvedFormat,
      audioBitrate: params.muteAudio ? 0 : 128_000,
      muteAudio: params.muteAudio,
      normalizeAudio: params.normalizeAudio,
      codec: params.codec,
      trimStart: params.trimStart ?? undefined,
      trimEnd: params.trimEnd ?? undefined,
      customCliFlags: params.customCliFlags
    };

    activeWorker.onmessage = (e: MessageEvent<VideoWorkerMessage>) => {
      const data = e.data;
      if (data.type === 'progress') {
        window.dispatchEvent(new CustomEvent('compress:job-progress', { detail: data }));
      } else if (data.type === 'done') {
        terminateActiveWorker();
        window.dispatchEvent(new CustomEvent('compress:job-complete', { detail: data }));
      } else if (data.type === 'error') {
        terminateActiveWorker();
        window.dispatchEvent(new CustomEvent('compress:job-error', { detail: data }));
      }
    };

    activeWorker.onerror = (err) => {
      terminateActiveWorker();
      window.dispatchEvent(new CustomEvent('compress:job-error', { detail: { error: err.message || 'Worker thread failed' } }));
    };

    activeWorker.postMessage(config);
  } else {
    // Image compression (MozJPEG, OxiPNG, WebP, AVIF, HEIC)
    activeWorker = new Worker(new URL('../workers/image-worker.ts', import.meta.url), { type: 'module' });
    const quality = Math.max(10, Math.min(100, Math.round(100 - (params.crf - 16) * 4)));

    let scaleFactor: number | undefined;
    let maxWidth: number | undefined;
    let maxHeight: number | undefined;
    if (params.resolution === '50pct') {
      scaleFactor = 0.5;
    } else if (params.resolution === '1080p') {
      maxWidth = 1920; maxHeight = 1080;
    } else if (params.resolution === '720p') {
      maxWidth = 1280; maxHeight = 720;
    } else if (params.resolution === '480p') {
      maxWidth = 854; maxHeight = 480;
    }

    let fileToCompress = file;
    if (params.stripExif !== false) {
      fileToCompress = await stripExifFromFile(file);
    }

    const config: ImageCompressConfig = {
      file: fileToCompress,
      fileName: fileToCompress.name,
      mimeType: fileToCompress.type,
      format: (resolvedFormat === 'jpg' ? 'jpeg' : resolvedFormat) as any,
      quality,
      pngOptimizationLevel: 2,
      scaleFactor,
      maxWidth,
      maxHeight
    };

    activeWorker.onmessage = (e: MessageEvent<ImageWorkerMessage>) => {
      const data = e.data;
      if (data.type === 'progress') {
        window.dispatchEvent(new CustomEvent('compress:job-progress', { detail: data }));
      } else if (data.type === 'done') {
        terminateActiveWorker();
        window.dispatchEvent(new CustomEvent('compress:job-complete', { detail: data }));
      } else if (data.type === 'error') {
        terminateActiveWorker();
        window.dispatchEvent(new CustomEvent('compress:job-error', { detail: data }));
      }
    };

    activeWorker.onerror = (err) => {
      terminateActiveWorker();
      window.dispatchEvent(new CustomEvent('compress:job-error', { detail: { error: err.message || 'Worker thread failed' } }));
    };

    activeWorker.postMessage(config);
  }
}

// Auto-wire compress:pdf-start event
if (typeof window !== 'undefined') {
  window.addEventListener('compress:pdf-start', ((e: CustomEvent) => {
    const { file, dpi, quality, grayscale, blackAndWhite, stripMetadata } = e.detail || {};
    if (file) {
      executePdfCompression(file, { dpi, quality, grayscale, blackAndWhite, stripMetadata });
    }
  }) as EventListener);
}
