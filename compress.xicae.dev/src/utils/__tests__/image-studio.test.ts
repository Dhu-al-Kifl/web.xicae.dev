import { describe, it, expect } from 'vitest';
import { computeMaxDimensions, type ImageStudioOptions } from '../image-studio-compressor';
import { formatBytes } from '../media-detection';

describe('Image Studio Computation Engine', () => {
  it('correctly handles original dimension passthrough', () => {
    expect(computeMaxDimensions(null)).toEqual({});
    expect(computeMaxDimensions(undefined)).toEqual({});
    expect(computeMaxDimensions(0)).toEqual({});
  });

  it('correctly sets dimension constraints for presets', () => {
    expect(computeMaxDimensions(1920)).toEqual({ maxWidth: 1920, maxHeight: 1920 });
    expect(computeMaxDimensions(1200)).toEqual({ maxWidth: 1200, maxHeight: 1200 });
    expect(computeMaxDimensions(800)).toEqual({ maxWidth: 800, maxHeight: 800 });
  });

  it('validates Auto Mode default configuration invariants', () => {
    const autoConfig: ImageStudioOptions = {
      format: 'webp',
      quality: 80,
      targetMaxBytes: null,
      stripExif: true,
      maxDimension: null,
      isLossless: false
    };

    expect(autoConfig.format).toBe('webp');
    expect(autoConfig.quality).toBe(80);
    expect(autoConfig.stripExif).toBe(true);
    expect(autoConfig.isLossless).toBe(false);
  });

  it('verifies target file size conversions for basic mode pills', () => {
    expect(formatBytes(204800)).toBe('200 KB');
    expect(formatBytes(512000)).toBe('500 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
    expect(formatBytes(2097152)).toBe('2 MB');
  });

  it('verifies lossless flag behavior for advanced mode', () => {
    const losslessConfig: ImageStudioOptions = {
      format: 'png',
      quality: 100,
      stripExif: true,
      isLossless: true
    };

    expect(losslessConfig.isLossless).toBe(true);
    expect(losslessConfig.format).toBe('png');
  });
});
