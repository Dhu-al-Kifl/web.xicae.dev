import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { inspectPdf, compressPdfFile } from '../pdf-compressor';

describe('PDF Compressor Inspection & Utilities', () => {
  async function createSamplePdf(pages = 4): Promise<Uint8Array> {
    const doc = await PDFDocument.create();
    for (let i = 0; i < pages; i++) {
      const page = doc.addPage([612, 792]);
      page.drawText(`Sample Content Page ${i + 1}`);
    }
    return doc.save();
  }

  it('inspects a PDF document and extracts accurate page count and dimensions', async () => {
    const bytes = await createSamplePdf(4);
    const inspection = await inspectPdf(bytes);

    expect(inspection.pageCount).toBe(4);
    expect(inspection.originalSize).toBe(bytes.byteLength);
    expect(inspection.width).toBe(612);
    expect(inspection.height).toBe(792);
    expect(inspection.formattedSize).toContain('B');
  });

  it('computes realistic estimated reductions across 72, 150, and 200 DPI presets', async () => {
    const bytes = await createSamplePdf(5);
    const inspection = await inspectPdf(bytes);

    expect(inspection.estimates.low72Dpi).toBeDefined();
    expect(inspection.estimates.medium150Dpi).toBeDefined();
    expect(inspection.estimates.high200Dpi).toBeDefined();

    expect(inspection.estimates.low72Dpi.estimatedBytes).toBeLessThanOrEqual(
      inspection.estimates.medium150Dpi.estimatedBytes
    );
    expect(inspection.estimates.medium150Dpi.estimatedBytes).toBeLessThanOrEqual(
      inspection.estimates.high200Dpi.estimatedBytes
    );
  });

  it('compresses a PDF File object using compressPdfFile wrapper', async () => {
    const bytes = await createSamplePdf(2);
    const file = new File([bytes as BlobPart], 'scanned_doc.pdf', { type: 'application/pdf' });

    const result = await compressPdfFile(file, { dpi: 72 });
    expect(result.totalPages).toBe(2);
    expect(result.dpi).toBe(72);
    expect(result.blob).toBeDefined();
  });
});
