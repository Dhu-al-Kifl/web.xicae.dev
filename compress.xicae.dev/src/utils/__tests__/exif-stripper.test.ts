import { describe, it, expect } from 'vitest';
import { stripJpegMetadata, stripPngMetadata, stripExifFromBuffer } from '../exif-stripper';

describe('exif-stripper', () => {
  it('strips JPEG APP1 (EXIF) segment and preserves SOI and SOS', () => {
    // Construct minimal synthetic JPEG:
    // SOI: 0xFF, 0xD8
    // APP1: 0xFF, 0xE1, 0x00, 0x08, 'E', 'x', 'i', 'f', 0x00, 0x00
    // SOS: 0xFF, 0xDA, 0x00, 0x02, 0x12, 0x34
    const exifData = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00]; // "Exif\0\0"
    const app1Length = 2 + exifData.length; // 8 bytes
    const jpegBytes = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xe1, 0x00, app1Length, ...exifData, // APP1
      0xff, 0xda, 0x00, 0x04, 0xaa, 0xbb, // SOS + payload
      0xff, 0xd9 // EOI
    ]);

    const { data, removed } = stripJpegMetadata(jpegBytes);
    expect(removed).toHaveLength(1);
    expect(removed[0]).toContain('APP1');

    // Result should start with SOI (0xFF, 0xD8) and directly have SOS (0xFF, 0xDA)
    expect(data[0]).toBe(0xff);
    expect(data[1]).toBe(0xd8);
    expect(data[2]).toBe(0xff);
    expect(data[3]).toBe(0xda);
  });

  it('strips PNG metadata chunks (tEXt, eXIf) while keeping IHDR and IEND', () => {
    // Minimal PNG header
    const pngHeader = [137, 80, 78, 71, 13, 10, 26, 10];

    // Helper to build a chunk: [4 bytes len][4 bytes type][data][4 bytes crc]
    function buildChunk(type: string, data: number[]): number[] {
      const len = data.length;
      const typeBytes = [type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)];
      return [
        (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff,
        ...typeBytes,
        ...data,
        0x00, 0x00, 0x00, 0x00 // dummy CRC
      ];
    }

    const ihdr = buildChunk('IHDR', [0x00, 0x01, 0x00, 0x01, 8, 2, 0, 0, 0]);
    const textChunk = buildChunk('tEXt', [0x43, 0x6f, 0x6d, 0x6d, 0x65, 0x6e, 0x74]); // Comment
    const exifChunk = buildChunk('eXIf', [0x47, 0x50, 0x53, 0x21]); // GPS!
    const iend = buildChunk('IEND', []);

    const rawPng = new Uint8Array([
      ...pngHeader,
      ...ihdr,
      ...textChunk,
      ...exifChunk,
      ...iend
    ]);

    const { data, removed } = stripPngMetadata(rawPng);
    expect(removed).toContain('PNG tEXt Chunk');
    expect(removed).toContain('PNG eXIf Chunk');

    const resultBuffer = stripExifFromBuffer(rawPng.buffer);
    expect(resultBuffer.stripped).toBe(true);
    expect(resultBuffer.removedChunks.length).toBe(2);
  });

  it('safely handles non-image data without modifications', () => {
    const randomData = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const res = stripExifFromBuffer(randomData.buffer);
    expect(res.stripped).toBe(false);
    expect(res.removedChunks).toHaveLength(0);
  });
});
