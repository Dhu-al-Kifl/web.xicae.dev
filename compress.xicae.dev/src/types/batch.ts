export type BatchItemStatus = 'pending' | 'processing' | 'done' | 'error';

export interface BatchItem {
  id: string;
  file: File;
  status: BatchItemStatus;
  progress: number;
  originalSize: number;
  compressedSize?: number;
  outputBlob?: Blob;
  outputFileName?: string;
  category: 'video' | 'audio' | 'image' | 'pdf' | 'unknown';
  error?: string;
  compressionRatio?: number;
  savedPercent?: number;
}

export interface BatchProcessOptions {
  crf?: number;
  targetMb?: number | null;
  format?: string;
  resolution?: string;
  muteAudio?: boolean;
}

export interface BatchSummary {
  total: number;
  pending: number;
  processing: number;
  done: number;
  error: number;
  overallProgress: number;
  totalOriginalBytes: number;
  totalCompressedBytes: number;
  totalSavedPercent: number;
}
