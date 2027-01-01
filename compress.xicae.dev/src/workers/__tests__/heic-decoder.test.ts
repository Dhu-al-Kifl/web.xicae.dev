import { describe, it, expect } from 'vitest';
import { isHeic } from '../heic-decoder';

describe('HEIC / HEIF Decoder Module', () => {
  it('detects HEIC by filename extension', () => {
    expect(isHeic('photo.HEIC')).toBe(true);
    expect(isHeic('image.heif')).toBe(true);
    expect(isHeic('photo.jpg')).toBe(false);
    expect(isHeic('video.mp4')).toBe(false);
  });

  it('detects HEIC by MIME type', () => {
    expect(isHeic('', 'image/heic')).toBe(true);
    expect(isHeic('', 'image/heif')).toBe(true);
    expect(isHeic('', 'image/jpeg')).toBe(false);
  });

  it('detects HEIC by binary ftyp magic bytes', () => {
    const buffer = new ArrayBuffer(16);
    const view = new DataView(buffer);
    // ftyp at offset 4
    view.setUint8(4, 0x66); // 'f'
    view.setUint8(5, 0x74); // 't'
    view.setUint8(6, 0x79); // 'y'
    view.setUint8(7, 0x70); // 'p'
    // brand 'heic' at offset 8
    view.setUint8(8, 0x68); // 'h'
    view.setUint8(9, 0x65); // 'e'
    view.setUint8(10, 0x69); // 'i'
    view.setUint8(11, 0x63); // 'c'

    expect(isHeic('unknown_file', '', buffer)).toBe(true);
  });
});
