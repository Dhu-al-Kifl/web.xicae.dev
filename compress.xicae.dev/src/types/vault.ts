export interface VaultMetadata {
  id: string;
  fileName: string;
  format: string;
  originalSize: number;
  compressedSize: number;
  timestamp: number;
  duration?: number;
  opfsPath: string;
  savedPercent?: number;
}

export interface StorageQuotaInfo {
  usageBytes: number;
  quotaBytes: number;
  percentUsed: number;
  usageFormatted: string;
  quotaFormatted: string;
}
