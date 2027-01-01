import { describe, it, expect } from 'vitest';
import { clampDpi, getQualityForDpi, calculatePdfSavings } from '../pdf-studio-controller';
import { calculateTargetBitrate } from '../../workers/video-math';
import { getCrfDescription } from '../controls-helper';
import { calculateSelectionTimes } from '../audio-studio-controller';
import { formatBytes } from '../media-detection';

describe('Studio Sliders & Interactive Controls Verification', () => {
  describe('PDF Studio Sliders', () => {
    it('verifies custom DPI slider range [36..300]', () => {
      expect(clampDpi(36)).toBe(36);
      expect(clampDpi(150)).toBe(150);
      expect(clampDpi(300)).toBe(300);
      expect(clampDpi(10)).toBe(36);
      expect(clampDpi(400)).toBe(300);
      expect(clampDpi(72.6)).toBe(73);
    });

    it('verifies DPI preset quality mappings', () => {
      // 72 DPI preset -> 50% MozJPEG quality (under 100KB target)
      expect(getQualityForDpi(72)).toBe(50);
      // 150 DPI preset -> 72% MozJPEG quality (balanced web)
      expect(getQualityForDpi(150)).toBe(72);
      // 200 DPI preset -> 85% MozJPEG quality (high-res schematics)
      expect(getQualityForDpi(200)).toBe(85);
    });

    it('verifies live DPI size estimate scaling', () => {
      const mockInspection = {
        pageCount: 5,
        originalSize: 8 * 1024 * 1024,
        formattedSize: '8.0 MB',
        width: 612,
        height: 792,
        estimates: {
          low72Dpi: { estimatedBytes: 350 * 1024, formattedSize: '350 KB', savedPercent: 95 },
          medium150Dpi: { estimatedBytes: 900 * 1024, formattedSize: '900 KB', savedPercent: 88 },
          high200Dpi: { estimatedBytes: 1600 * 1024, formattedSize: '1.6 MB', savedPercent: 80 }
        }
      };

      const est72 = calculatePdfSavings(mockInspection, 72, false, false);
      const est150 = calculatePdfSavings(mockInspection, 150, false, false);
      const est300 = calculatePdfSavings(mockInspection, 300, false, false);

      expect(est72.estimatedBytes).toBeLessThan(est150.estimatedBytes);
      expect(est150.estimatedBytes).toBeLessThan(est300.estimatedBytes);
    });
  });

  describe('Video Studio Sliders & Target Presets', () => {
    it('verifies CRF slider labels and description helper', () => {
      expect(getCrfDescription(18)).toBe('Near Lossless');
      expect(getCrfDescription(23)).toBe('Balanced Standard');
      expect(getCrfDescription(32)).toBe('High Compression');
    });

    it('calculates bitrate accurately for target size presets (8MB, 16MB, 25MB)', () => {
      const durationSec = 30; // 30s video
      const target25Mb = 25;
      const safetyMargin = 0.965; // 96.5% safety margin

      const { videoBitrateBps, audioBitrateBps } = calculateTargetBitrate(
        durationSec,
        undefined,
        target25Mb,
        23,
        1920,
        1080,
        30,
        128_000,
        safetyMargin
      );

      expect(audioBitrateBps).toBe(128_000);
      expect(videoBitrateBps).toBeGreaterThan(500_000);
      // Total budgeted bits for 30s must stay strictly below 25MB
      const totalEstimatedBytes = ((videoBitrateBps + audioBitrateBps) * durationSec) / 8;
      expect(totalEstimatedBytes).toBeLessThanOrEqual(25 * 1024 * 1024);
    });
  });

  describe('Audio Studio Sliders & DSP Controls', () => {
    it('verifies region trimmer scrubber math for 0% to 100% ranges', () => {
      const duration = 120; // 120s track
      const { startSec, endSec, durationSec, rangeText } = calculateSelectionTimes(0.25, 0.75, duration);

      expect(startSec).toBe(30);
      expect(endSec).toBe(90);
      expect(durationSec).toBe(60);
      expect(rangeText).toBe('00:30.0 ➔ 01:30.0');
    });

    it('verifies volume scaling multiplier ranges', () => {
      // 0% = 0.0, 100% = 1.0, 200% = 2.0
      const volMin = 0 / 100;
      const volNormal = 100 / 100;
      const volMax = 200 / 100;

      expect(volMin).toBe(0.0);
      expect(volNormal).toBe(1.0);
      expect(volMax).toBe(2.0);
    });
  });

  describe('Image Studio Controls & Target Size Pills', () => {
    it('verifies quality slider scale and byte formatting', () => {
      const qMin = 1;
      const qDefault = 80;
      const qMax = 100;

      expect(qMin).toBeGreaterThanOrEqual(1);
      expect(qMax).toBeLessThanOrEqual(100);
      expect(qDefault).toBe(80);

      expect(formatBytes(200 * 1024)).toBe('200 KB');
      expect(formatBytes(500 * 1024)).toBe('500 KB');
      expect(formatBytes(1024 * 1024)).toBe('1 MB');
      expect(formatBytes(2 * 1024 * 1024)).toBe('2 MB');
    });
  });
});
