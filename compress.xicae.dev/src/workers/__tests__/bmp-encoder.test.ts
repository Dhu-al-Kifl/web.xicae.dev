import { describe, it, expect } from 'vitest';
import { encodeBmp } from '../bmp-encoder';

describe('encodeBmp', () => {
  it('throws error for invalid dimensions', () => {
    const invalidData = {
      width: 0,
      height: 0,
      data: new Uint8ClampedArray(0)
    } as ImageData;

    expect(() => encodeBmp(invalidData)).toThrow('Invalid image dimensions');
  });

  it('correctly encodes a 2x2 image into valid 24-bit BMP structure', () => {
    // 2x2 image with RGBA pixels:
    // Pixel (0,0): Red, Pixel (1,0): Green
    // Pixel (0,1): Blue, Pixel (1,1): White
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255,    0, 255, 0, 255,
      0, 0, 255, 255,    255, 255, 255, 255
    ]);
    const mockImageData = {
      width: 2,
      height: 2,
      data: pixels
    } as ImageData;

    const buffer = encodeBmp(mockImageData);
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);

    // Verify 'BM' magic numbers
    expect(bytes[0]).toBe(0x42);
    expect(bytes[1]).toBe(0x4d);

    // Header sizes
    const dataOffset = view.getUint32(10, true);
    expect(dataOffset).toBe(54); // 14 + 40

    // Dimensions
    expect(view.getInt32(18, true)).toBe(2);
    expect(view.getInt32(22, true)).toBe(2);

    // Color planes and bit count
    expect(view.getUint16(26, true)).toBe(1);
    expect(view.getUint16(28, true)).toBe(24);

    // Total file size: 54 + (2 * 3 + 2 padding bytes = 8 bytes per row) * 2 rows = 54 + 16 = 70 bytes
    expect(buffer.byteLength).toBe(70);
    expect(view.getUint32(2, true)).toBe(70);
  });
});
