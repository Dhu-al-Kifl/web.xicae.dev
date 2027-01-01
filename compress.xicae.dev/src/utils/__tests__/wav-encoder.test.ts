import { describe, it, expect } from 'vitest';
import { audioBufferToWav } from '../wav-encoder';

describe('WAV Binary Audio Encoder', () => {
  it('encodes an AudioBuffer into valid 16-bit PCM WAV Blob with proper header', async () => {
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
    expect(wavBlob).toBeInstanceOf(Blob);
    expect(wavBlob.type).toBe('audio/wav');

    // Header size (44) + data size (length * numChannels * 2 bytes = 1000 * 2 * 2 = 4000)
    expect(wavBlob.size).toBe(44 + 4000);

    const arrayBuffer = await wavBlob.arrayBuffer();
    const view = new DataView(arrayBuffer);

    // Read header strings
    const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
    const fmt = String.fromCharCode(view.getUint8(12), view.getUint8(13), view.getUint8(14), view.getUint8(15));
    const data = String.fromCharCode(view.getUint8(36), view.getUint8(37), view.getUint8(38), view.getUint8(39));

    expect(riff).toBe('RIFF');
    expect(wave).toBe('WAVE');
    expect(fmt).toBe('fmt ');
    expect(data).toBe('data');

    // PCM format = 1, channels = 2, sampleRate = 44100, bitsPerSample = 16
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(numChannels);
    expect(view.getUint32(24, true)).toBe(sampleRate);
    expect(view.getUint16(34, true)).toBe(16);
  });
});
