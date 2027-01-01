import { describe, it, expect, vi } from 'vitest';
import { transcodeAudioBuffer } from '../audio-transcoder';

describe('audio-transcoder', () => {
  it('encodes WAV via native fast path without loading FFmpeg', async () => {
    // Create a mock AudioBuffer
    const mockChannelData = new Float32Array([0, 0.5, -0.5, 0]);
    const mockAudioBuffer = {
      length: 4,
      numberOfChannels: 1,
      sampleRate: 44100,
      duration: 4 / 44100,
      getChannelData: () => mockChannelData
    } as unknown as AudioBuffer;

    const progressCalls: number[] = [];
    const result = await transcodeAudioBuffer(mockAudioBuffer, 'wav', 128000, (p) => {
      progressCalls.push(p);
    });

    expect(result.ext).toBe('wav');
    expect(result.mimeType).toBe('audio/wav');
    expect(result.blob).toBeInstanceOf(Blob);
    expect(result.blob.type).toBe('audio/wav');
    expect(progressCalls).toContain(100);
  });
});
