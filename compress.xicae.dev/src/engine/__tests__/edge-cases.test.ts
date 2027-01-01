import { describe, it, expect, beforeEach, vi } from 'vitest';
import { compressPdf } from '../pdf-engine';
import { inspectPdf } from '../../utils/pdf-compressor';
import { decodeAudioFile, extractWaveformPeaks, processAudioData } from '../../utils/audio-processor';
import {
  calculateDimensions,
  makeEven,
  analyzeAspectRatio,
  validateTargetSize,
  calculateTargetBitrate
} from '../../workers/video-math';
import { transcodeWithFFmpeg } from '../../workers/ffmpeg-engine';
import { BatchQueueSupervisor } from '../batch-queue';
import { saveToVault } from '../opfs-vault';

// Mock Web Audio Context for Node test environment
class MockAudioBuffer {
  public length: number;
  public numberOfChannels: number;
  public sampleRate: number;
  public duration: number;
  private channelData: Float32Array[];

  constructor(options: { numberOfChannels: number; length: number; sampleRate: number }) {
    this.numberOfChannels = options.numberOfChannels;
    this.length = options.length;
    this.sampleRate = options.sampleRate;
    this.duration = options.length / options.sampleRate;
    this.channelData = Array.from(
      { length: options.numberOfChannels },
      () => new Float32Array(options.length)
    );
  }

  getChannelData(channel: number): Float32Array {
    return this.channelData[channel] || new Float32Array(this.length);
  }
}

class MockAudioContext {
  public state = 'running';
  resume = vi.fn().mockResolvedValue(undefined);
  decodeAudioData = vi.fn().mockImplementation((buf: ArrayBuffer) => {
    if (buf.byteLength < 8) {
      return Promise.reject(new Error('Invalid audio data'));
    }
    return Promise.resolve(new MockAudioBuffer({ numberOfChannels: 2, length: 44100, sampleRate: 44100 }));
  });
  createBuffer = vi.fn().mockImplementation((channels: number, length: number, sampleRate: number) => {
    return new MockAudioBuffer({ numberOfChannels: channels, length, sampleRate });
  });
}

beforeEach(() => {
  (globalThis as any).AudioContext = MockAudioContext;
  vi.stubGlobal('window', {
    dispatchEvent: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn()
  });
});

describe('Edge Cases & Defensive Guards', () => {
  describe('0-Byte & Corrupted ArrayBuffers', () => {
    it('safely rejects 0-byte PDF buffer in compressPdf', async () => {
      const emptyBuf = new ArrayBuffer(0);
      await expect(compressPdf(emptyBuf)).rejects.toThrow(/input buffer is 0 bytes/i);
    });

    it('safely rejects corrupted garbage PDF bytes in compressPdf', async () => {
      const corruptBuf = new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0x01, 0x02, 0x03]);
      await expect(compressPdf(corruptBuf)).rejects.toThrow(/Invalid or corrupted PDF file/i);
    });

    it('safely rejects 0-byte buffer in inspectPdf', async () => {
      const emptyBuf = new Uint8Array(0);
      await expect(inspectPdf(emptyBuf)).rejects.toThrow(/Cannot inspect empty PDF/i);
    });

    it('safely rejects 0-byte audio file in decodeAudioFile', async () => {
      const emptyAudio = new ArrayBuffer(0);
      await expect(decodeAudioFile(emptyAudio)).rejects.toThrow(/Cannot process empty audio file/i);
    });

    it('safely rejects corrupted audio bytes in decodeAudioFile', async () => {
      const corruptAudio = new Uint8Array([0x01, 0x02, 0x03]); // < 8 bytes
      await expect(decodeAudioFile(corruptAudio.buffer)).rejects.toThrow(/Corrupted or unsupported audio format/i);
    });

    it('safely rejects 0-byte buffer in transcodeWithFFmpeg', async () => {
      const emptyVideo = new Uint8Array(0);
      await expect(
        transcodeWithFFmpeg(emptyVideo, 'silent.mp4', { file: emptyVideo, crf: 23 } as any, () => {})
      ).rejects.toThrow(/input is 0 bytes/i);
    });
  });

  describe('Invalid & Inverted Timecodes', () => {
    it('swaps inverted timecodes (startTime > endTime) gracefully in processAudioData', () => {
      const audioCtx = new MockAudioContext();
      const buf = audioCtx.createBuffer(2, 44100 * 5, 44100); // 5 sec audio
      // Inverted: startTime = 4, endTime = 1
      const processed = processAudioData(buf as any, { startTime: 4, endTime: 1 });
      expect(processed).toBeDefined();
      expect(processed.duration).toBeCloseTo(3, 1);
    });

    it('clamps negative or NaN timecodes safely in processAudioData', () => {
      const audioCtx = new MockAudioContext();
      const buf = audioCtx.createBuffer(2, 44100 * 4, 44100); // 4 sec audio
      const processed = processAudioData(buf as any, { startTime: -10, endTime: NaN });
      expect(processed).toBeDefined();
      expect(processed.duration).toBeCloseTo(4, 1);
    });

    it('handles zero-length or zero-channel AudioBuffer without throwing', () => {
      const emptyBuf = { length: 0, numberOfChannels: 0, duration: 0 } as any;
      const peaks = extractWaveformPeaks(emptyBuf, 100);
      expect(peaks.length).toBe(100);
      expect(peaks.every((v) => v === 0)).toBe(true);

      expect(() => processAudioData(emptyBuf)).toThrow(/Cannot process empty audio buffer/i);
    });
  });

  describe('Extreme Aspect Ratios & Boundary Clamping', () => {
    it('detects ultra-wide panorama and extreme aspect ratios', () => {
      const pano = analyzeAspectRatio(10000, 500);
      expect(pano.isExtreme).toBe(true);
      expect(pano.isPanoramic).toBe(true);
      expect(pano.isVertical).toBe(false);
      expect(pano.description).toBe('Ultra-Wide Panorama');
    });

    it('detects 9:16 vertical shorts and ultra-tall vertical media', () => {
      const shorts = analyzeAspectRatio(1080, 1920);
      expect(shorts.isVertical).toBe(true);
      expect(shorts.description).toBe('Vertical Short (9:16)');

      const tall = analyzeAspectRatio(500, 10000);
      expect(tall.isExtreme).toBe(true);
      expect(tall.isVertical).toBe(true);
    });

    it('caps extreme panorama dimensions to hardware limits in calculateDimensions', () => {
      const result = calculateDimensions(10000, 500, 'original');
      expect(result.width).toBeLessThanOrEqual(4096);
      expect(result.width % 2).toBe(0);
      expect(result.height % 2).toBe(0);
      expect(result.height).toBeGreaterThanOrEqual(16);
    });

    it('handles negative or NaN dimensions defensively in calculateDimensions and makeEven', () => {
      const dim = calculateDimensions(-100, 0, '1080p');
      expect(dim.width).toBeGreaterThanOrEqual(16);
      expect(dim.height).toBeGreaterThanOrEqual(16);
      expect(dim.width % 2).toBe(0);
      expect(dim.height % 2).toBe(0);

      expect(makeEven(-5)).toBe(16);
      expect(makeEven(NaN)).toBe(16);
    });
  });

  describe('Target File Size vs Original Size Guard', () => {
    it('warns when target MB exceeds original file size', () => {
      const originalBytes = 10 * 1024 * 1024; // 10 MB
      const targetMb = 25; // 25 MB
      const result = validateTargetSize(targetMb, originalBytes, true);

      expect(result.isLarger).toBe(true);
      expect(result.warning).toContain('exceeds original file');
    });

    it('allows valid target MB below original size without warning', () => {
      const originalBytes = 50 * 1024 * 1024; // 50 MB
      const targetMb = 10; // 10 MB
      const result = validateTargetSize(targetMb, originalBytes, true);

      expect(result.isLarger).toBe(false);
      expect(result.warning).toBeNull();
    });

    it('ensures calculateTargetBitrate maintains safe minimum bitrate for tiny targets', () => {
      const { videoBitrateBps, audioBitrateBps } = calculateTargetBitrate(
        60, // 60s
        50_000, // 50KB tiny target
        undefined,
        23,
        1920,
        1080,
        30,
        128_000
      );
      expect(videoBitrateBps).toBeGreaterThanOrEqual(100_000);
      expect(audioBitrateBps).toBe(128_000);
    });
  });

  describe('Batch Queue 0-Byte Protection & Fault Tolerance', () => {
    it('marks 0-byte empty files as error immediately without spawning workers', () => {
      const supervisor = new BatchQueueSupervisor(2);
      const emptyFile = new File([], 'empty.mp4', { type: 'video/mp4' });
      const validFile = new File(['valid content here'], 'valid.mp4', { type: 'video/mp4' });

      supervisor.addFiles([emptyFile, validFile]);
      const items = supervisor.getItems();

      expect(items.length).toBe(2);
      expect(items[0].status).toBe('error');
      expect(items[0].error).toContain('0 bytes');
      expect(items[1].status).toBe('pending');
    });
  });

  describe('Storage Quota Overflow Handling', () => {
    it('catches QuotaExceededError and provides descriptive storage message', async () => {
      // Mock navigator.storage to trigger QuotaExceededError
      const quotaErr = new Error('Quota exceeded');
      quotaErr.name = 'QuotaExceededError';

      const mockVaultDir = {
        getFileHandle: vi.fn().mockResolvedValue({
          createWritable: vi.fn().mockResolvedValue({
            write: vi.fn().mockRejectedValue(quotaErr),
            close: vi.fn().mockResolvedValue(undefined)
          })
        })
      };

      const mockRoot = {
        getDirectoryHandle: vi.fn().mockResolvedValue(mockVaultDir)
      };

      Object.defineProperty(globalThis.navigator, 'storage', {
        value: {
          getDirectory: vi.fn().mockResolvedValue(mockRoot)
        },
        configurable: true
      });

      const testBlob = new Blob(['test content']);
      await expect(
        saveToVault(testBlob, {
          fileName: 'large.mp4',
          format: 'mp4',
          originalSize: 1000,
          compressedSize: 500
        })
      ).rejects.toThrow(/Storage quota exceeded/i);
    });
  });
});
