/**
 * src/engine/__tests__/all-formats-e2e.test.ts
 * Multi-Format & Multi-Document End-to-End Processing Tests
 */

import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { inspectPdf } from '../../utils/pdf-compressor';
import { optimizeSvg } from '../../utils/svg-optimizer';
import { encodeBmp } from '../../workers/bmp-encoder';
import { encodeIco } from '../../workers/ico-encoder';
import { audioBufferToWav } from '../../utils/wav-encoder';
import { stripJpegMetadata, stripPngMetadata } from '../../utils/exif-stripper';
import { buildTwoPassGifCommands, estimateGifSavings } from '../../utils/gif-palette';
import { calculateTargetBitrate, makeEven, formatTimeRemaining } from '../../workers/video-math';
import { streamZipBundle, type ZipFileEntry } from '../../utils/zip-streamer';

describe('Universal Multi-Format End-to-End Engine', () => {
  it('inspects and validates multi-page PDF documents locally', async () => {
    const pdfDoc = await PDFDocument.create();
    const page1 = pdfDoc.addPage([600, 400]);
    page1.drawText('Page 1 Vector Headline');
    const page2 = pdfDoc.addPage([600, 400]);
    page2.drawText('Page 2 Content');
    const originalPdfBytes = await pdfDoc.save();

    const inspection = await inspectPdf(originalPdfBytes);
    expect(inspection.pageCount).toBe(2);
    expect(inspection.originalSize).toBe(originalPdfBytes.byteLength);
    expect(inspection.estimates.medium150Dpi).toBeDefined();
  });

  it('minifies vector SVG documents and strips XSS vectors', () => {
    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="100.000" height="100.000" onload="alert(1)">
      <!-- Editor metadata bloat -->
      <metadata><desc>Test metadata</desc></metadata>
      <script>badScript()</script>
      <circle cx="50.0000" cy="50.0000" r="40.0000" fill="#E11D48"/>
    </svg>`;
    const result = optimizeSvg(rawSvg);
    expect(result.minifiedSize).toBeLessThan(result.originalSize);
    expect(result.minifiedSvg).not.toContain('<script');
    expect(result.minifiedSvg).not.toContain('onload');
    expect(result.minifiedSvg).toContain('<circle');
  });

  it('encodes pixel buffers to uncompressed 24bpp BMP images with valid headers', () => {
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
    const bytes = new Uint8Array(buffer);
    expect(bytes[0]).toBe(0x42); // 'B'
    expect(bytes[1]).toBe(0x4D); // 'M'
    expect(bytes.byteLength).toBe(54 + 2 * 2 * 3 + 2 * 2); // 54 header + padded rows
  });

  it('encodes PNG pixel buffers to standard ICO favicons', () => {
    const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const icoBuffer = encodeIco(fakePng, 64, 64);
    const view = new DataView(icoBuffer);
    expect(view.getUint16(0, true)).toBe(0); // Reserved
    expect(view.getUint16(2, true)).toBe(1); // 1 = ICO
    expect(view.getUint16(4, true)).toBe(1); // 1 image
    expect(view.getUint8(6)).toBe(64);       // width
    expect(view.getUint8(7)).toBe(64);       // height
    expect(icoBuffer.byteLength).toBe(22 + fakePng.length);
  });

  it('encodes PCM floating-point audio data into valid 16-bit stereo WAV streams', async () => {
    const sampleRate = 44100;
    const numChannels = 2;
    const length = 1000;
    const mockLeft = new Float32Array(length).fill(0.5);
    const mockRight = new Float32Array(length).fill(-0.5);
    const mockBuffer = {
      numberOfChannels: numChannels,
      sampleRate,
      length,
      duration: length / sampleRate,
      getChannelData: (ch: number) => (ch === 0 ? mockLeft : mockRight)
    } as unknown as AudioBuffer;

    const wavBlob = audioBufferToWav(mockBuffer);
    expect(wavBlob.type).toBe('audio/wav');
    expect(wavBlob.size).toBe(44 + length * numChannels * 2);

    const arrayBuffer = await wavBlob.arrayBuffer();
    const view = new DataView(arrayBuffer);
    const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
    expect(riff).toBe('RIFF');
    expect(wave).toBe('WAVE');
  });

  it('strips invasive EXIF and metadata chunks from JPEG and PNG streams', () => {
    const exifData = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00];
    const app1Length = 2 + exifData.length;
    const jpegBytes = new Uint8Array([
      0xff, 0xd8,
      0xff, 0xe1, 0x00, app1Length, ...exifData,
      0xff, 0xda, 0x00, 0x04, 0xaa, 0xbb,
      0xff, 0xd9
    ]);
    const { data: cleanedJpeg, removed } = stripJpegMetadata(jpegBytes);
    expect(removed).toHaveLength(1);
    expect(cleanedJpeg[0]).toBe(0xff);
    expect(cleanedJpeg[1]).toBe(0xd8);

    const pngHeader = [137, 80, 78, 71, 13, 10, 26, 10];
    const rawPng = new Uint8Array([
      ...pngHeader,
      0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82 // IEND
    ]);
    const { data: cleanedPng } = stripPngMetadata(rawPng);
    expect(cleanedPng.byteLength).toBe(rawPng.byteLength);
  });

  it('computes two-pass GIF palette filter pipelines and estimated savings', () => {
    const gifCommands = buildTwoPassGifCommands('clip.mov', 'clip.gif', {
      fps: 15,
      width: 480,
      dither: 'bayer',
      bayerScale: 5
    });
    expect(gifCommands.pass1Args).toContain('-vf');
    expect(gifCommands.singleLineCli).toContain('palettegen');
    expect(gifCommands.singleLineCli).toContain('paletteuse');

    const savings = estimateGifSavings(10_000_000, 'gif');
    expect(savings.savingsPercent).toBe(65);
    expect(savings.estimatedBytes).toBe(3_500_000);
  });

  it('accurately computes video bitrate and timecode parameters', () => {
    const target = calculateTargetBitrate(60, 25 * 1024 * 1024);
    expect(target.videoBitrateBps).toBeGreaterThan(1_000_000);
    expect(makeEven(1081)).toBe(1080);
    expect(formatTimeRemaining(95)).toBe('01:35');
  });

  it('streams and bundles multiple processed formats into valid ZIP archives', async () => {
    const entries: ZipFileEntry[] = [
      { name: 'video.mp4', blob: new Blob(['dummy video'], { type: 'video/mp4' }) },
      { name: 'audio.wav', blob: new Blob(['dummy audio'], { type: 'audio/wav' }) }
    ];
    const zipBlob = await streamZipBundle(entries, { autoDownload: false });
    expect(zipBlob.type).toBe('application/zip');
    expect(zipBlob.size).toBeGreaterThan(0);
  });
});
