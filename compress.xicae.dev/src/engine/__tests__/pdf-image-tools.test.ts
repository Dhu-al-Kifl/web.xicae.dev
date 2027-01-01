import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { convertImagesToPdf } from '../pdf-image-tools';

describe('PDF Image Tools', () => {
  async function createTestPng(): Promise<Uint8Array> {
    // 1x1 transparent PNG byte array
    return new Uint8Array([
      137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
      0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196,
      137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0,
      5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174,
      66, 96, 130
    ]);
  }

  it('compiles multiple images into a single valid PDF document', async () => {
    const pngBytes = await createTestPng();
    const pdfBlob = await convertImagesToPdf([
      { data: pngBytes, name: 'page1.png', type: 'image/png' },
      { data: pngBytes, name: 'page2.png', type: 'image/png' }
    ], 'Test Multi-Page PDF');

    expect(pdfBlob).toBeInstanceOf(Blob);
    expect(pdfBlob.size).toBeGreaterThan(0);
    expect(pdfBlob.type).toBe('application/pdf');

    const arrayBuf = await pdfBlob.arrayBuffer();
    const loadedDoc = await PDFDocument.load(new Uint8Array(arrayBuf));
    expect(loadedDoc.getPageCount()).toBe(2);
    expect(loadedDoc.getTitle()).toBe('Test Multi-Page PDF');
  });

  it('throws an error if no images are provided', async () => {
    await expect(convertImagesToPdf([])).rejects.toThrow('No images provided');
  });
});
