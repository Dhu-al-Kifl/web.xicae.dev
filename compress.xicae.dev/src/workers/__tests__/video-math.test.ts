import { describe, it, expect } from 'vitest';
import {
  calculateTargetBitrate,
  calculateDimensions,
  makeEven,
  formatTimeRemaining
} from '../video-math';

describe('Video Math & Bitrate Engine', () => {
  it('calculates bitrate correctly using formula: bitrate = (targetBytes * 8) / durationSeconds - audioBitrate', () => {
    const targetBytes = 10 * 1024 * 1024; // 10 MB = 10,485,760 bytes
    const durationSeconds = 10;
    const audioBitrate = 128_000; // 128 kbps

    const { videoBitrateBps, audioBitrateBps } = calculateTargetBitrate(
      durationSeconds,
      targetBytes,
      undefined,
      23,
      1920,
      1080,
      30,
      audioBitrate
    );

    // Total bits = 10,485,760 * 8 = 83,886,080
    // Total bitrate = 8,388,608 bps
    // Video bitrate = 8,388,608 - 128,000 = 8,260,608 bps
    expect(videoBitrateBps).toBe(8_260_608);
    expect(audioBitrateBps).toBe(128_000);
  });

  it('handles targetSizeMB correctly', () => {
    const targetSizeMB = 5;
    const durationSeconds = 20;
    const { videoBitrateBps } = calculateTargetBitrate(durationSeconds, undefined, targetSizeMB);

    // 5 MB = 5 * 1024 * 1024 * 8 / 20 - 128,000 = 2,097,152 - 128,000 = 1,969,152
    expect(videoBitrateBps).toBe(1_969_152);
  });

  it('enforces safe lower bounds for extreme compression targets', () => {
    // 100 KB for 1000 seconds would result in negative bitrate without safeguard
    const { videoBitrateBps } = calculateTargetBitrate(1000, 100 * 1024);
    expect(videoBitrateBps).toBeGreaterThanOrEqual(100_000);
  });

  it('supports CRF presets (18 to 32) scaling bitrate progressively', () => {
    const crf18 = calculateTargetBitrate(10, undefined, undefined, 18, 1920, 1080, 30);
    const crf23 = calculateTargetBitrate(10, undefined, undefined, 23, 1920, 1080, 30);
    const crf28 = calculateTargetBitrate(10, undefined, undefined, 28, 1920, 1080, 30);
    const crf32 = calculateTargetBitrate(10, undefined, undefined, 32, 1920, 1080, 30);

    expect(crf18.videoBitrateBps).toBeGreaterThan(crf23.videoBitrateBps);
    expect(crf23.videoBitrateBps).toBeGreaterThan(crf28.videoBitrateBps);
    expect(crf28.videoBitrateBps).toBeGreaterThan(crf32.videoBitrateBps);
  });

  it('enforces even pixel dimensions for H.264 macroblocks', () => {
    expect(makeEven(1920)).toBe(1920);
    expect(makeEven(1921)).toBe(1920);
    expect(makeEven(719)).toBe(718);
  });

  it('downscales resolutions properly to 1080p, 720p, 480p preserving aspect ratio', () => {
    // 4K downscale to 1080p
    const r1080 = calculateDimensions(3840, 2160, '1080p');
    expect(r1080.width).toBe(1920);
    expect(r1080.height).toBe(1080);
    expect(r1080.width % 2).toBe(0);
    expect(r1080.height % 2).toBe(0);

    // 1080p downscale to 720p
    const r720 = calculateDimensions(1920, 1080, '720p');
    expect(r720.width).toBe(1280);
    expect(r720.height).toBe(720);

    // 1080p downscale to 480p
    const r480 = calculateDimensions(1920, 1080, '480p');
    expect([852, 854]).toContain(r480.width);
    expect(r480.height).toBe(480);

    // Portrait video: 1080x1920 downscale to 720p
    const portrait720 = calculateDimensions(1080, 1920, '720p');
    expect(portrait720.height).toBeLessThanOrEqual(720);
    expect(portrait720.width % 2).toBe(0);
    expect(portrait720.height % 2).toBe(0);
    // 50% scale
    const r50 = calculateDimensions(1920, 1080, '50pct');
    expect(r50.width).toBe(960);
    expect(r50.height).toBe(540);
  });

  it('allocates full budget to video when audioBitrate is 0 (muted)', () => {
    const targetBytes = 10 * 1024 * 1024;
    const durationSeconds = 10;
    const { videoBitrateBps, audioBitrateBps } = calculateTargetBitrate(
      durationSeconds,
      targetBytes,
      undefined,
      23,
      1920,
      1080,
      30,
      0 // Muted
    );

    // Total bits = 83,886,080 / 10 = 8,388,608 bps
    expect(audioBitrateBps).toBe(0);
    expect(videoBitrateBps).toBe(8_388_608);
  });

  it('reserves container safety margin when safetyMargin is provided', () => {
    const targetBytes = 10 * 1024 * 1024;
    const durationSeconds = 10;
    const { videoBitrateBps } = calculateTargetBitrate(
      durationSeconds,
      targetBytes,
      undefined,
      23,
      1920,
      1080,
      30,
      128_000,
      0.965 // 3.5% container safety margin
    );

    // 8,388,608 * 0.965 = 8,095,006.72 - 128,000 = ~7,967,007
    expect(videoBitrateBps).toBe(7_967_007);
  });

  it('formats remaining time into human-friendly strings', () => {
    expect(formatTimeRemaining(15)).toBe('15s');
    expect(formatTimeRemaining(90)).toBe('01:30');
    expect(formatTimeRemaining(3605)).toBe('60:05');
  });
});
