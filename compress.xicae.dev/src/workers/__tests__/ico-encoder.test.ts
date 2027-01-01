import { describe, it, expect } from 'vitest';
import { encodeIco } from '../ico-encoder';

describe('ico-encoder', () => {
  it('correctly constructs a standards-compliant ICO header and directory entry', () => {
    // Fake 8-byte PNG payload
    const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const icoBuffer = encodeIco(fakePng, 64, 64);

    expect(icoBuffer.byteLength).toBe(22 + 8);
    const view = new DataView(icoBuffer);

    // ICONDIR
    expect(view.getUint16(0, true)).toBe(0); // Reserved
    expect(view.getUint16(2, true)).toBe(1); // 1 = ICO
    expect(view.getUint16(4, true)).toBe(1); // 1 image

    // ICONDIRENTRY
    expect(view.getUint8(6)).toBe(64); // width
    expect(view.getUint8(7)).toBe(64); // height
    expect(view.getUint8(8)).toBe(0);  // color count
    expect(view.getUint16(10, true)).toBe(1); // planes
    expect(view.getUint16(12, true)).toBe(32); // bpp
    expect(view.getUint32(14, true)).toBe(8); // size
    expect(view.getUint32(18, true)).toBe(22); // offset

    // Data verification
    const outBytes = new Uint8Array(icoBuffer);
    expect(outBytes[22]).toBe(0x89);
    expect(outBytes[23]).toBe(0x50);
  });

  it('clamps 256px dimensions to 0 per ICO specification', () => {
    const fakePng = new Uint8Array([1, 2, 3, 4]);
    const icoBuffer = encodeIco(fakePng, 256, 256);
    const view = new DataView(icoBuffer);

    expect(view.getUint8(6)).toBe(0); // 0 means 256
    expect(view.getUint8(7)).toBe(0); // 0 means 256
  });
});
