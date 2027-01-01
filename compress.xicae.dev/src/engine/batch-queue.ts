import { detectCategory } from '../utils/media-detection';
import type { BatchItem, BatchProcessOptions, BatchSummary, BatchItemStatus } from '../types/batch';
import { spawnBatchWorker } from './batch-worker-runner';
import { saveToVault } from './opfs-vault';

export type { BatchItem, BatchProcessOptions, BatchSummary, BatchItemStatus };

export class BatchQueueSupervisor {
  private items: BatchItem[] = [];
  // Dynamic multi-core concurrency scaled to host CPU threads
  private concurrency: number = 4;
  private activeWorkers = new Map<string, Worker>();
  private isProcessing: boolean = false;
  private currentOptions: BatchProcessOptions = {};

  constructor(concurrencyLimit?: number) {
    const hw = typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 4;
    const target = concurrencyLimit ?? hw;
    this.setConcurrency(target);
  }

  public getItems(): BatchItem[] {
    return [...this.items];
  }

  public getProcessingState(): boolean {
    return this.isProcessing;
  }

  public setConcurrency(limit: number): void {
    this.concurrency = Number.isFinite(limit) ? Math.max(1, Math.min(4, Math.floor(limit))) : 2;
    if (this.isProcessing) this.pump();
  }

  public addFiles(files: File[]): void {
    if (!files || files.length === 0) return;

    for (const file of files) {
      const id = `item-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      if (!file || file.size === 0) {
        this.items.push({
          id,
          file,
          status: 'error',
          progress: 0,
          originalSize: 0,
          category: detectCategory(file),
          error: 'File is empty (0 bytes).'
        });
        continue;
      }

      this.items.push({
        id,
        file,
        status: 'pending',
        progress: 0,
        originalSize: file.size,
        category: detectCategory(file)
      });
    }

    this.dispatchUpdate();
    if (this.isProcessing) {
      this.pump();
    }
  }

  public removeFile(id: string): void {
    const worker = this.activeWorkers.get(id);
    if (worker) {
      worker.terminate();
      this.activeWorkers.delete(id);
    }

    this.items = this.items.filter((item) => item.id !== id);
    this.dispatchUpdate();

    if (this.isProcessing) {
      this.pump();
    }
  }

  public clearQueue(): void {
    for (const worker of this.activeWorkers.values()) {
      worker.terminate();
    }
    this.activeWorkers.clear();
    this.items = [];
    this.isProcessing = false;
    this.dispatchUpdate();
  }

  public startProcessing(options?: BatchProcessOptions): void {
    if (!this.items.length || this.isProcessing) return;
    if (options) {
      this.currentOptions = { ...options };
    }

    for (const item of this.items) {
      if (item.status === 'error') {
        item.status = 'pending';
        item.progress = 0;
        item.error = undefined;
      }
    }

    this.isProcessing = true;
    this.dispatchUpdate();
    this.pump();
  }

  public cancelAll(): void {
    for (const worker of this.activeWorkers.values()) {
      worker.terminate();
    }
    this.activeWorkers.clear();

    for (const item of this.items) {
      if (item.status === 'processing') {
        item.status = 'pending';
        item.progress = 0;
      }
    }

    this.isProcessing = false;
    this.dispatchUpdate();
  }

  public getSummary(): BatchSummary {
    const total = this.items.length;
    let pending = 0;
    let processing = 0;
    let done = 0;
    let error = 0;
    let progressSum = 0;
    let totalOrig = 0;
    let totalComp = 0;

    for (const it of this.items) {
      totalOrig += it.originalSize;
      if (it.status === 'done') {
        done++;
        progressSum += 100;
        totalComp += it.compressedSize || it.originalSize;
      } else if (it.status === 'processing') {
        processing++;
        progressSum += it.progress;
        totalComp += it.originalSize;
      } else if (it.status === 'error') {
        error++;
        progressSum += 100;
        totalComp += it.originalSize;
      } else {
        pending++;
        totalComp += it.originalSize;
      }
    }

    const overallProgress = total > 0 ? Math.round(progressSum / total) : 0;
    const totalSavedPercent =
      totalOrig > 0 && done > 0 && totalComp < totalOrig
        ? Math.max(0, Math.round((1 - totalComp / totalOrig) * 100))
        : 0;

    return {
      total,
      pending,
      processing,
      done,
      error,
      overallProgress,
      totalOriginalBytes: totalOrig,
      totalCompressedBytes: totalComp,
      totalSavedPercent
    };
  }

  private pump(): void {
    if (!this.isProcessing) return;

    while (this.isProcessing && this.activeWorkers.size < this.concurrency) {
      const nextItem = this.items.find((it) => it.status === 'pending');
      if (!nextItem) break;
      try {
        this.runItem(nextItem);
      } catch (error) {
        // A worker constructor can fail synchronously. Keep the rest of the batch moving.
        nextItem.status = 'error';
        nextItem.error = error instanceof Error ? error.message : String(error);
        this.dispatchUpdate();
      }
    }

    if (this.activeWorkers.size === 0) {
      const hasPending = this.items.some((it) => it.status === 'pending');
      if (this.isProcessing && !hasPending) {
        this.isProcessing = false;
        this.dispatchComplete();
      }
    }
  }

  private runItem(item: BatchItem): void {
    if (!item.file || item.file.size === 0) {
      item.status = 'error';
      item.error = 'Cannot compress empty (0 bytes) file.';
      // The enclosing pump loop advances to the next pending item.
      this.dispatchUpdate();
      return;
    }

    item.status = 'processing';
    item.progress = 0;
    this.dispatchUpdate();

    if (!this.isProcessing || !this.items.includes(item)) return;
    const worker = spawnBatchWorker(item, this.currentOptions, {
      onProgress: (percent) => {
        if (this.activeWorkers.get(item.id) !== worker) return;
        item.progress = Math.max(0, Math.min(99, Math.round(percent)));
        this.dispatchUpdate();
      },
      onDone: (result) => {
        if (this.activeWorkers.get(item.id) !== worker) return;
        item.status = 'done';
        item.progress = 100;
        item.outputBlob = result.blob;
        item.compressedSize = result.compressedSize;
        item.outputFileName = result.fileName;
        item.compressionRatio = result.compressionRatio;
        item.savedPercent = result.savedPercent;

        saveToVault(result.blob, {
          fileName: result.fileName,
          format: (result.fileName.split('.').pop() || 'bin').toLowerCase(),
          originalSize: item.originalSize,
          compressedSize: result.compressedSize
        }).catch(() => {});

        worker.terminate();
        this.activeWorkers.delete(item.id);
        this.dispatchUpdate();
        this.pump();
      },
      onError: (errorMsg) => {
        if (this.activeWorkers.get(item.id) !== worker) return;
        item.status = 'error';
        item.error = errorMsg;

        worker.terminate();
        this.activeWorkers.delete(item.id);
        this.dispatchUpdate();
        this.pump();
      }
    });

    this.activeWorkers.set(item.id, worker);
  }

  private dispatchUpdate(): void {
    if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
    window.dispatchEvent(
      new CustomEvent('compress:batch-updated', {
        detail: {
          items: this.getItems(),
          summary: this.getSummary(),
          isProcessing: this.isProcessing
        }
      })
    );
  }

  private dispatchComplete(): void {
    if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
    const successfulBlobs = this.items
      .filter((it) => it.status === 'done' && it.outputBlob)
      .map((it) => ({
        name: it.outputFileName || it.file.name,
        blob: it.outputBlob!
      }));

    window.dispatchEvent(
      new CustomEvent('compress:batch-complete', {
        detail: {
          items: this.getItems(),
          summary: this.getSummary(),
          successfulBlobs
        }
      })
    );
  }
}

export const batchQueue = new BatchQueueSupervisor(2);
