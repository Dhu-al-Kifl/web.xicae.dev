import { describe, it, expect } from 'vitest';
import {
  clampDpi,
  getQualityForDpi,
  calculatePdfSavings
} from '../pdf-studio-controller';
import type { PdfInspectionResult } from '../pdf-compressor';

describe('PdfStudioController', () => {
  it('clamps DPI target strictly within 36 to 300 bounds', () => {
    expect(clampDpi(150)).toBe(150);
    expect(clampDpi(20)).toBe(36);
    expect(clampDpi(500)).toBe(300);
    expect(clampDpi(NaN)).toBe(150);
    expect(clampDpi(Infinity)).toBe(150);
  });

  it('determines appropriate MozJPEG quality for given DPI', () => {
    expect(getQualityForDpi(72)).toBe(50);
    expect(getQualityForDpi(150)).toBe(72);
    expect(getQualityForDpi(200)).toBe(85);
    expect(getQualityForDpi(300)).toBe(85);
  });

  it('calculates realistic savings for standard, grayscale, and scanned document B&W', () => {
    const mockInspection: PdfInspectionResult = {
      pageCount: 10,
      originalSize: 10 * 1024 * 1024, // 10 MB bloated scan
      formattedSize: '10.0 MB',
      width: 612,
      height: 792,
      estimates: {
        low72Dpi: { estimatedBytes: 700 * 1024, formattedSize: '700 KB', savedPercent: 93 },
        medium150Dpi: { estimatedBytes: 1800 * 1024, formattedSize: '1.8 MB', savedPercent: 82 },
        high200Dpi: { estimatedBytes: 3200 * 1024, formattedSize: '3.2 MB', savedPercent: 68 }
      }
    };

    // Standard 150 DPI color
    const standard = calculatePdfSavings(mockInspection, 150, false, false);
    expect(standard.savedPercent).toBeGreaterThan(70);

    // Grayscale mode
    const gray = calculatePdfSavings(mockInspection, 150, false, true);
    expect(gray.estimatedBytes).toBeLessThan(standard.estimatedBytes);

    // Black & White 1-bit scanned document portal mode
    const bw = calculatePdfSavings(mockInspection, 150, true, false);
    expect(bw.estimatedBytes).toBeLessThan(gray.estimatedBytes);
    expect(bw.savedPercent).toBeGreaterThan(90);
  });

  it('handles null inspection gracefully', () => {
    const res = calculatePdfSavings(null, 150, false, false);
    expect(res.formattedSize).toBe('Calculating...');
    expect(res.savedPercent).toBe(0);
  });
});
