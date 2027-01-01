/**
 * ico-encoder.ts - Windows Icon (.ico) encoder
 * Encodes PNG raster bytes into a standards-compliant .ico container.
 * Zero external dependencies.
 */

export function encodeIco(pngBytes: Uint8Array, width: number, height: number): ArrayBuffer {
  // ICO Header: 6 bytes
  // ICONDIRENTRY: 16 bytes
  // Image Data: pngBytes.byteLength bytes
  const totalLength = 6 + 16 + pngBytes.byteLength;
  const buffer = new ArrayBuffer(totalLength);
  const view = new DataView(buffer);
  const outBytes = new Uint8Array(buffer);

  // 1. ICONDIR (6 bytes)
  view.setUint16(0, 0, true); // Reserved (0)
  view.setUint16(2, 1, true); // 1 = Icon (.ico)
  view.setUint16(4, 1, true); // 1 Image entry in container

  // 2. ICONDIRENTRY (16 bytes)
  // bWidth / bHeight: 0 means 256 according to ICO specification
  const iconW = width >= 256 ? 0 : width;
  const iconH = height >= 256 ? 0 : height;
  view.setUint8(6, iconW);
  view.setUint8(7, iconH);
  view.setUint8(8, 0); // Color count (0 for 32bpp)
  view.setUint8(9, 0); // Reserved (0)
  view.setUint16(10, 1, true); // Color planes (1)
  view.setUint16(12, 32, true); // Bits per pixel (32bpp)
  view.setUint32(14, pngBytes.byteLength, true); // Image data size in bytes
  view.setUint32(18, 22, true); // Offset where image data begins (6 + 16 = 22)

  // 3. PNG Image Data
  outBytes.set(pngBytes, 22);

  return buffer;
}
