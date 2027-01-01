import { describe, it, expect } from 'vitest';
import { calculateSelectionTimes, computeHandleRatio, calculateAudioEstimates } from '../audio-studio-controller';

describe('AudioStudioController', () => {
  it('calculates start/end timestamps and formatted time strings accurately', () => {
    const totalDuration = 100; // 100s
    const times = calculateSelectionTimes(0.2, 0.6, totalDuration);

    expect(times.startSec).toBe(20);
    expect(times.endSec).toBe(60);
    expect(times.durationSec).toBe(40);
    expect(times.rangeText).toBe('00:20.0 ➔ 01:00.0');
    expect(times.durationText).toBe('40.0s');
  });

  it('clamps drag handle ratios within valid [0, 1] bounds and enforces minSpanRatio', () => {
    const trackRect = { left: 100, width: 200 } as DOMRect;

    // Drag start handle right past end handle
    const res1 = computeHandleRatio(250, trackRect, 'start', 0.2, 0.7, 0.05);
    expect(res1.startRatio).toBeLessThanOrEqual(0.65);
    expect(res1.endRatio).toBe(0.7);

    // Drag start handle left of 0
    const res2 = computeHandleRatio(50, trackRect, 'start', 0.2, 0.7, 0.05);
    expect(res2.startRatio).toBe(0);

    // Drag end handle right beyond 1
    const res3 = computeHandleRatio(350, trackRect, 'end', 0.2, 0.7, 0.05);
    expect(res3.endRatio).toBe(1);

    // Drag end handle left past start handle
    const res4 = computeHandleRatio(110, trackRect, 'end', 0.3, 0.7, 0.05);
    expect(res4.endRatio).toBeGreaterThanOrEqual(0.35);
  });

  it('calculates audio size estimates and savings percentage accurately', () => {
    const originalSize = 10 * 1024 * 1024; // 10 MB
    const durationSec = 60; // 60s
    const bitrateBps = 128000; // 128 kbps

    const est = calculateAudioEstimates(durationSec, bitrateBps, false, originalSize);
    expect(est.estBytes).toBeGreaterThan(0);
    expect(est.estBytes).toBeLessThan(originalSize);
    expect(est.savedPercent).toBeGreaterThan(80);
    expect(est.formattedSize).toContain('KB');

    // Mono downmix should yield smaller estimate
    const monoEst = calculateAudioEstimates(durationSec, bitrateBps, true, originalSize);
    expect(monoEst.estBytes).toBeLessThanOrEqual(est.estBytes);

    // Uncompressed WAV/AIFF calculation
    const wavEst = calculateAudioEstimates(durationSec, bitrateBps, false, originalSize, 'wav');
    // 60s * 44100 * 2 channels * 2 bytes = 10,584,000 bytes
    expect(wavEst.estBytes).toBeGreaterThan(10 * 1000 * 1000);

    const aiffMonoEst = calculateAudioEstimates(durationSec, bitrateBps, true, originalSize, 'aiff');
    expect(aiffMonoEst.estBytes).toBeLessThan(wavEst.estBytes);
  });
});
