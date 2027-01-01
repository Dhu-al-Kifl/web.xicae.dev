import { PDFDocument } from 'pdf-lib';
import { compressPdf, type PdfCompressOptions, type PdfCompressResult } from '../engine/pdf-engine';
import { formatBytes } from './media-detection';

export interface PdfInspectionResult {
  pageCount: number;
  originalSize: number;
  formattedSize: string;
  width: number;
  height: number;
  estimates: {
    low72Dpi: { estimatedBytes: number; formattedSize: string; savedPercent: number };
    medium150Dpi: { estimatedBytes: number; formattedSize: string; savedPercent: number };
    high200Dpi: { estimatedBytes: number; formattedSize: string; savedPercent: number };
  };
}

export async function inspectPdf(file: File | ArrayBuffer | Uint8Array): Promise<PdfInspectionResult> {
  const bytes = file instanceof File ? await file.arrayBuffer() : file;
  const originalSize = bytes.byteLength;
  if (!bytes || originalSize === 0) {
    throw new Error('Cannot inspect empty PDF (0 bytes).');
  }
  const doc = await PDFDocument.load(bytes as any, { ignoreEncryption: true });
  const pageCount = Math.max(1, doc.getPageCount());

  let width = 612;
  let height = 792;
  if (pageCount > 0) {
    const firstPage = doc.getPage(0);
    const size = firstPage.getSize();
    width = Math.round(size.width);
    height = Math.round(size.height);
  }

  // Realistic estimates for downsampled pages:
  // 72 DPI: ~70 KB/page
  // 150 DPI: ~180 KB/page
  // 200 DPI: ~380 KB/page
  const calcEstimate = (perPageBytes: number) => {
    const est = Math.min(originalSize, Math.max(30 * 1024, pageCount * perPageBytes));
    const saved = Math.max(0, Math.round((1 - est / Math.max(1, originalSize)) * 100));
    return {
      estimatedBytes: est,
      formattedSize: formatBytes(est),
      savedPercent: saved
    };
  };

  return {
    pageCount,
    originalSize,
    formattedSize: formatBytes(originalSize),
    width,
    height,
    estimates: {
      low72Dpi: calcEstimate(70 * 1024),
      medium150Dpi: calcEstimate(180 * 1024),
      high200Dpi: calcEstimate(380 * 1024)
    }
  };
}

export async function compressPdfFile(
  file: File,
  options: PdfCompressOptions = {}
): Promise<PdfCompressResult> {
  const buffer = await file.arrayBuffer();
  return compressPdf(buffer, options);
}
