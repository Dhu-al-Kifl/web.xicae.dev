import { describe, it, expect, vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { compressPdf, type PdfProgress } from '../pdf-engine';

describe('PDF Engine Compression', () => {
  async function generateTestPdf(pageCount = 3): Promise<Uint8Array> {
    const doc = await PDFDocument.create();
    for (let i = 0; i < pageCount; i++) {
      const page = doc.addPage([595.28, 841.89]); // A4
      page.drawText(`Test Page ${i + 1} - PDF Engine`);
    }
    return doc.save();
  }

  it('compresses a multi-page PDF document and returns valid result metrics', async () => {
    const rawPdf = await generateTestPdf(3);
    const progressEvents: PdfProgress[] = [];

    const result = await compressPdf(rawPdf, {
      dpi: 150,
      onProgress: (p) => progressEvents.push(p)
    });

    expect(result).toBeDefined();
    expect(result.totalPages).toBe(3);
    expect(result.originalSize).toBe(rawPdf.byteLength);
    expect(result.compressedSize).toBeGreaterThan(0);
    expect(result.dpi).toBe(150);
    expect(result.bytes.byteLength).toBe(result.compressedSize);
    expect(result.blob).toBeInstanceOf(Blob);
    expect(progressEvents.length).toBeGreaterThan(0);
    expect(progressEvents[progressEvents.length - 1].percent).toBe(100);
  });

  it('supports 72 DPI (Extreme) and 200 DPI (High Quality) presets', async () => {
    const rawPdf = await generateTestPdf(2);

    const lowDpiResult = await compressPdf(rawPdf, { dpi: 72 });
    expect(lowDpiResult.dpi).toBe(72);
    expect(lowDpiResult.totalPages).toBe(2);

    const highDpiResult = await compressPdf(rawPdf, { dpi: 200 });
    expect(highDpiResult.dpi).toBe(200);
    expect(highDpiResult.totalPages).toBe(2);
  });

  it('rejects on corrupt or empty buffers gracefully', async () => {
    const corruptBuffer = new Uint8Array([0, 1, 2, 3, 4]);
    await expect(compressPdf(corruptBuffer)).rejects.toThrow();
  });
});
