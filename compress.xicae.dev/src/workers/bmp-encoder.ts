/**
 * bmp-encoder.ts - 24-bit Windows Bitmap (BMP) Encoder
 * Generates uncompressed standard Windows V3 BMP buffers with zero dependencies.
 */

export interface BmpEncodingOptions {
  dpi?: number;
}

/**
 * Encodes RGBA ImageData into a standard 24-bit Windows BMP ArrayBuffer.
 * Adheres strictly to the BITMAPFILEHEADER (14 bytes) + BITMAPINFOHEADER (40 bytes) spec.
 */
export function encodeBmp(imageData: ImageData, options: BmpEncodingOptions = {}): ArrayBuffer {
  const { width, height, data } = imageData;
  if (width <= 0 || height <= 0) {
    throw new Error('Invalid image dimensions for BMP encoding.');
  }

  // Each scanline in BMP must be padded to a multiple of 4 bytes
  const bytesPerPixel = 3; // 24-bit BGR
  const rawRowSize = width * bytesPerPixel;
  const rowPadding = (4 - (rawRowSize % 4)) % 4;
  const rowSize = rawRowSize + rowPadding;
  const pixelArraySize = rowSize * height;

  const fileHeaderSize = 14;
  const infoHeaderSize = 40;
  const dataOffset = fileHeaderSize + infoHeaderSize;
  const totalFileSize = dataOffset + pixelArraySize;

  const buffer = new ArrayBuffer(totalFileSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // 1. BITMAPFILEHEADER (14 bytes)
  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, totalFileSize, true); // File size
  view.setUint16(6, 0, true); // Reserved 1
  view.setUint16(8, 0, true); // Reserved 2
  view.setUint32(10, dataOffset, true); // Offset to pixel array

  // 2. BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, infoHeaderSize, true); // Header size (40)
  view.setInt32(18, width, true); // Width
  view.setInt32(22, height, true); // Height (positive = bottom-up)
  view.setUint16(26, 1, true); // Color planes (1)
  view.setUint16(28, 24, true); // Bits per pixel (24)
  view.setUint32(30, 0, true); // BI_RGB (uncompressed)
  view.setUint32(34, pixelArraySize, true); // Image payload size
  const ppm = Math.round((options.dpi || 72) * 39.3701); // Pixels per meter
  view.setInt32(38, ppm, true); // X resolution ppm
  view.setInt32(42, ppm, true); // Y resolution ppm
  view.setUint32(46, 0, true); // Colors in color table (0 = none)
  view.setUint32(50, 0, true); // Important color count

  // 3. Pixel Array (Bottom-up scanlines, BGR order)
  let writeOffset = dataOffset;

  for (let y = height - 1; y >= 0; y--) {
    const rowStart = y * width * 4;
    for (let x = 0; x < width; x++) {
      const pxIndex = rowStart + x * 4;
      bytes[writeOffset++] = data[pxIndex + 2]; // Blue
      bytes[writeOffset++] = data[pxIndex + 1]; // Green
      bytes[writeOffset++] = data[pxIndex];     // Red
    }
    // Pad row to 4-byte boundary
    for (let p = 0; p < rowPadding; p++) {
      bytes[writeOffset++] = 0;
    }
  }

  return buffer;
}
