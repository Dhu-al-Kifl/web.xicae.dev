/**
 * audio-transcoder.ts - Universal Audio Transcoder
 * Converts AudioBuffer to MP3, WAV, AAC, FLAC, OGG, M4A, or OPUS via Web Audio and FFmpeg WASM.
 */

import { audioBufferToWav } from './wav-encoder';

export type AudioOutputFormat = 'mp3' | 'wav' | 'aac' | 'flac' | 'ogg' | 'm4a' | 'opus' | 'aiff';

export interface AudioTranscodeResult {
  blob: Blob;
  mimeType: string;
  ext: string;
}

const MIME_MAP: Record<AudioOutputFormat, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  aac: 'audio/aac',
  flac: 'audio/flac',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  opus: 'audio/opus',
  aiff: 'audio/aiff'
};

/**
 * Transcodes an AudioBuffer to the target symmetric audio format.
 */
export async function transcodeAudioBuffer(
  audioBuffer: AudioBuffer,
  format: AudioOutputFormat,
  bitrateBps: number = 128_000,
  onProgress?: (percent: number, stage: string) => void
): Promise<AudioTranscodeResult> {
  const ext = format.toLowerCase() as AudioOutputFormat;
  const mimeType = MIME_MAP[ext] || 'audio/mpeg';

  // Fast path: WAV encoding is 100% native Web Audio (instantaneous)
  if (ext === 'wav') {
    onProgress?.(50, 'Encoding 16-bit PCM WAV');
    const wavBlob = audioBufferToWav(audioBuffer);
    onProgress?.(100, 'Complete');
    return { blob: wavBlob, mimeType: 'audio/wav', ext: 'wav' };
  }

  // Transcode via FFmpeg using intermediate WAV PCM
  onProgress?.(20, 'Generating audio stream...');
  const wavBlob = audioBufferToWav(audioBuffer);
  const wavBuffer = await wavBlob.arrayBuffer();
  const uint8 = new Uint8Array(wavBuffer);

  onProgress?.(40, 'Transcoding audio...');
  const { transcodeWithFFmpeg } = await import('../workers/ffmpeg-engine');

  const result = await transcodeWithFFmpeg(
    uint8,
    `input.wav`,
    {
      file: wavBuffer,
      format: ext,
      audioBitrate: bitrateBps,
      durationSeconds: audioBuffer.duration
    },
    (prog) => {
      onProgress?.(40 + Math.round((prog.percent / 100) * 55), prog.stage || 'Transcoding');
    }
  );

  const outBlob = new Blob([result.data.buffer as ArrayBuffer], { type: mimeType });
  onProgress?.(100, 'Complete');

  return { blob: outBlob, mimeType, ext };
}
