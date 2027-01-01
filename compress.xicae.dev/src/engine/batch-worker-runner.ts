import type { BatchItem, BatchProcessOptions } from '../types/batch';
import type {
  VideoCompressConfig,
  ImageCompressConfig,
  VideoWorkerMessage,
  ImageWorkerMessage
} from '../types/worker-messages';

export interface WorkerRunnerCallbacks {
  onProgress: (percent: number) => void;
  onDone: (result: {
    blob: Blob;
    compressedSize: number;
    fileName: string;
    compressionRatio: number;
    savedPercent: number;
  }) => void;
  onError: (errorMsg: string) => void;
}

/**
 * Spawns an isolated Web Worker for a batch item with browser execution.
 */
export function spawnBatchWorker(
  item: BatchItem,
  options: BatchProcessOptions,
  callbacks: WorkerRunnerCallbacks
): Worker {
  // Resolve auto or original format per item
  const ext = item.file.name.includes('.') ? (item.file.name.split('.').pop() || '').toLowerCase() : '';
  let resolvedFormat = options.format;
  if (!resolvedFormat || resolvedFormat === 'auto') {
    if (item.category === 'image' && (ext === 'heic' || ext === 'heif')) {
      resolvedFormat = 'jpeg';
    } else if (ext) {
      resolvedFormat = ext;
    } else {
      resolvedFormat = item.category === 'image' ? 'webp' : (item.category === 'audio' ? 'mp3' : 'mp4');
    }
  }

  if (item.category === 'pdf' || resolvedFormat === 'pdf' || ext === 'pdf') {
    let cancelled = false;
    (async () => {
      try {
        const { compressPdfFile } = await import('../utils/pdf-compressor');
        if (cancelled) return;
        const res = await compressPdfFile(item.file, {
          dpi: 150,
          quality: 72,
          onProgress: (p) => {
            if (!cancelled) callbacks.onProgress(p.percent);
          }
        });
        if (cancelled) return;
        const baseName = item.file.name.replace(/\.pdf$/i, '');
        callbacks.onDone({
          blob: res.blob,
          compressedSize: res.compressedSize,
          fileName: `${baseName}_compressed.pdf`,
          compressionRatio: res.savedPercent,
          savedPercent: res.savedPercent
        });
      } catch (err: any) {
        if (!cancelled) callbacks.onError(err?.message || 'PDF compression failed');
      }
    })();

    return {
      terminate: () => {
        cancelled = true;
      },
      postMessage: () => {},
      onmessage: null,
      onerror: null
    } as any;
  }

  const isSvg = item.file.name.toLowerCase().endsWith('.svg') || item.file.type.includes('svg');
  if (isSvg) {
    let cancelled = false;
    (async () => {
      try {
        const { optimizeSvg } = await import('../utils/svg-optimizer');
        if (cancelled) return;
        const text = await item.file.text();
        const res = optimizeSvg(text);
        if (cancelled) return;
        const baseName = item.file.name.replace(/\.svg$/i, '');
        callbacks.onDone({
          blob: res.blob,
          compressedSize: res.compressedSize,
          fileName: `${baseName}_optimized.svg`,
          compressionRatio: res.savedPercent,
          savedPercent: res.savedPercent
        });
      } catch (err: any) {
        if (!cancelled) callbacks.onError(err?.message || 'SVG optimization failed');
      }
    })();

    return {
      terminate: () => {
        cancelled = true;
      },
      postMessage: () => {},
      onmessage: null,
      onerror: null
    } as any;
  }

  const isVideoOrAudio =
    item.category === 'video' ||
    item.category === 'audio' ||
    ['mp4', 'webm', 'mkv', 'mov', 'avi', 'mp3', 'wav'].includes(resolvedFormat);

  const worker = isVideoOrAudio
    ? new Worker(new URL('../workers/video-worker.ts', import.meta.url), { type: 'module' })
    : new Worker(new URL('../workers/image-worker.ts', import.meta.url), { type: 'module' });

  const start = (config: VideoCompressConfig | ImageCompressConfig) => {
    try {
      worker.postMessage(config);
    } catch (error) {
      worker.terminate();
      throw error;
    }
  };

  if (isVideoOrAudio) {
    const config: VideoCompressConfig = {
      file: item.file,
      fileName: item.file.name,
      mimeType: item.file.type,
      targetSizeMB: options.targetMb || undefined,
      crf: options.crf ?? 23,
      resolution: (options.resolution || 'original') as any,
      audioBitrate: options.muteAudio ? 0 : 128_000,
      muteAudio: options.muteAudio,
      format: resolvedFormat
    };
    start(config);
  } else {
    const crf = options.crf ?? 23;
    const quality = Math.max(10, Math.min(100, Math.round(100 - (crf - 16) * 4)));
    let scaleFactor: number | undefined;
    let maxWidth: number | undefined;
    let maxHeight: number | undefined;
    if (options.resolution === '50pct') {
      scaleFactor = 0.5;
    } else if (options.resolution === '1080p') {
      maxWidth = 1920; maxHeight = 1080;
    } else if (options.resolution === '720p') {
      maxWidth = 1280; maxHeight = 720;
    } else if (options.resolution === '480p') {
      maxWidth = 854; maxHeight = 480;
    }

    const format = (resolvedFormat === 'jpg' ? 'jpeg' : resolvedFormat) as any;

    const config: ImageCompressConfig = {
      file: item.file,
      fileName: item.file.name,
      mimeType: item.file.type,
      format,
      quality,
      pngOptimizationLevel: 2,
      scaleFactor,
      maxWidth,
      maxHeight
    };
    start(config);
  }

  worker.onmessage = (e: MessageEvent<VideoWorkerMessage | ImageWorkerMessage>) => {
    const msg = e.data;
    if (msg.type === 'progress') {
      callbacks.onProgress(msg.percent);
    } else if (msg.type === 'done') {
      callbacks.onDone({
        blob: msg.blob,
        compressedSize: msg.compressedSize,
        fileName: msg.fileName,
        compressionRatio: msg.compressionRatio,
        savedPercent: msg.savedPercent
      });
    } else if (msg.type === 'error') {
      callbacks.onError(msg.error || 'Job failed');
    }
  };

  worker.onerror = (err) => {
    callbacks.onError(err.message || 'Worker thread execution error');
  };

  return worker;
}
