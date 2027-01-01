import { describe, it, expect, vi } from 'vitest';

// Mock Web Audio Context for Node test runner
class MockAudioBuffer {
  numberOfChannels: number;
  length: number;
  sampleRate: number;
  duration: number;
  channels: Float32Array[];

  constructor(options: { numberOfChannels: number; length: number; sampleRate: number }) {
    this.numberOfChannels = options.numberOfChannels;
    this.length = options.length;
    this.sampleRate = options.sampleRate;
    this.duration = options.length / options.sampleRate;
    this.channels = Array.from({ length: options.numberOfChannels }, () => new Float32Array(options.length));
  }

  getChannelData(ch: number) {
    return this.channels[ch];
  }
}

vi.stubGlobal('AudioContext', class {
  state: 'running' | 'suspended' | 'closed' = 'running';
  suspend = vi.fn(async () => { this.state = 'suspended'; });
  resume = vi.fn(async () => { this.state = 'running'; });
  close = vi.fn(async () => { this.state = 'closed'; });

  createBuffer(channels: number, length: number, sampleRate: number) {
    return new MockAudioBuffer({ numberOfChannels: channels, length, sampleRate });
  }
});

import { extractWaveformPeaks, processAudioData, getAudioContext, suspendAudioContext, closeAudioContext } from '../audio-processor';

describe('Audio Processor DSP Engine', () => {
  it('extracts and normalizes waveform peaks correctly', () => {
    const sampleRate = 1000;
    const length = 1000;
    const buffer = new MockAudioBuffer({ numberOfChannels: 1, length, sampleRate });
    const data = buffer.getChannelData(0);

    // Create a burst in the middle
    data[500] = 0.8;
    data[501] = -0.4;

    const peaks = extractWaveformPeaks(buffer as unknown as AudioBuffer, 10);
    expect(peaks.length).toBe(10);

    // The maximum peak should be normalized to 1.0
    let max = 0;
    for (let i = 0; i < peaks.length; i++) {
      if (peaks[i] > max) max = peaks[i];
    }
    expect(max).toBeCloseTo(1.0, 2);
  });

  it('trims audio samples accurately based on in and out times', () => {
    const sampleRate = 1000;
    const length = 5000; // 5 seconds
    const buffer = new MockAudioBuffer({ numberOfChannels: 1, length, sampleRate });
    const data = buffer.getChannelData(0);

    // Fill with sample numbers
    for (let i = 0; i < length; i++) {
      data[i] = i / length;
    }

    // Trim 1.0s to 3.0s (2000 samples)
    const processed = processAudioData(buffer as unknown as AudioBuffer, {
      startTime: 1.0,
      endTime: 3.0,
      normalize: false,
      fadeIn: false,
      fadeOut: false
    });

    expect(processed.length).toBe(2000);
    expect(processed.duration).toBe(2.0);
    expect(processed.getChannelData(0)[0]).toBeCloseTo(data[1000], 4);
  });

  it('applies loudness peak normalization safely to 0.98 (-0.17 dBFS)', () => {
    const sampleRate = 1000;
    const length = 1000;
    const buffer = new MockAudioBuffer({ numberOfChannels: 1, length, sampleRate });
    const data = buffer.getChannelData(0);

    // Quiet audio peaking at 0.2
    data[100] = 0.2;
    data[200] = -0.15;

    const processed = processAudioData(buffer as unknown as AudioBuffer, {
      normalize: true,
      fadeIn: false,
      fadeOut: false
    });

    const outData = processed.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < outData.length; i++) {
      const val = Math.abs(outData[i]);
      if (val > peak) peak = val;
    }

    expect(peak).toBeCloseTo(0.98, 2);
  });

  it('applies smooth 1-second fade in and fade out envelopes', () => {
    const sampleRate = 1000;
    const length = 4000; // 4 seconds
    const buffer = new MockAudioBuffer({ numberOfChannels: 1, length, sampleRate });
    const data = buffer.getChannelData(0);
    data.fill(1.0); // Flat waveform

    const processed = processAudioData(buffer as unknown as AudioBuffer, {
      normalize: false,
      fadeIn: true,
      fadeOut: true
    });

    const outData = processed.getChannelData(0);

    // First sample should be close to 0 (fade-in start)
    expect(outData[0]).toBeCloseTo(0, 2);

    // Sample at 1 second (index 1000) should be 1.0
    expect(outData[1000]).toBeCloseTo(1.0, 1);

    // Last sample should be close to 0 (fade-out end)
    expect(outData[length - 1]).toBeCloseTo(0, 2);
  });

  it('downmixes multi-channel stereo audio to mono correctly', () => {
    const sampleRate = 1000;
    const length = 1000;
    const buffer = new MockAudioBuffer({ numberOfChannels: 2, length, sampleRate });
    const ch0 = buffer.getChannelData(0);
    const ch1 = buffer.getChannelData(1);
    ch0.fill(0.6);
    ch1.fill(0.2);

    const processed = processAudioData(buffer as unknown as AudioBuffer, {
      monoDownmix: true,
      normalize: false
    });

    expect(processed.numberOfChannels).toBe(1);
    const outData = processed.getChannelData(0);
    expect(outData[0]).toBeCloseTo(0.4, 2); // (0.6 + 0.2) / 2 = 0.4
  });

  it('scales master volume correctly', () => {
    const sampleRate = 1000;
    const length = 1000;
    const buffer = new MockAudioBuffer({ numberOfChannels: 1, length, sampleRate });
    const data = buffer.getChannelData(0);
    data.fill(0.3);

    const processed = processAudioData(buffer as unknown as AudioBuffer, {
      volume: 1.5,
      normalize: false
    });

    const outData = processed.getChannelData(0);
    expect(outData[0]).toBeCloseTo(0.45, 2); // 0.3 * 1.5 = 0.45
  });

  it('suspends and closes AudioContext cleanly for memory hygiene', async () => {
    const ctx = getAudioContext();
    expect(ctx).toBeDefined();

    await suspendAudioContext();
    expect(ctx.suspend).toHaveBeenCalled();

    await closeAudioContext();
    expect(ctx.close).toHaveBeenCalled();
  });
});
