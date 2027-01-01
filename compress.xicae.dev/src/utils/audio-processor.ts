import { audioBufferToWav } from './wav-encoder';

export { audioBufferToWav };

export interface AudioProcessOptions {
  startTime?: number;
  endTime?: number;
  normalize?: boolean;
  fadeIn?: boolean;
  fadeOut?: boolean;
  monoDownmix?: boolean;
  volume?: number;
}

export { getAudioContext, suspendAudioContext, closeAudioContext } from './audio-context-manager';
import { getAudioContext } from './audio-context-manager';

/**
 * Decodes any audio File/Blob/ArrayBuffer into an AudioBuffer using the Web Audio API.
 */
export async function decodeAudioFile(file: File | Blob | ArrayBuffer): Promise<AudioBuffer> {
  if (!file) {
    throw new Error('No audio file provided.');
  }

  const byteLength = file instanceof ArrayBuffer ? file.byteLength : file.size;
  if (byteLength === 0) {
    throw new Error('Cannot process empty audio file (0 bytes).');
  }

  const ctx = getAudioContext();
  let arrayBuffer: ArrayBuffer;

  if (file instanceof ArrayBuffer) {
    arrayBuffer = file.slice(0);
  } else {
    arrayBuffer = await file.arrayBuffer();
  }

  try {
    return await ctx.decodeAudioData(arrayBuffer);
  } catch (err: any) {
    throw new Error(`Corrupted or unsupported audio format: ${err?.message || 'decodeAudioData failed'}`);
  }
}

/**
 * Extracts normalized peak amplitudes from an AudioBuffer for visual waveform rendering.
 */
export function extractWaveformPeaks(buffer: AudioBuffer, numSamples: number = 180): Float32Array {
  if (!buffer || buffer.length === 0 || buffer.numberOfChannels === 0) {
    return new Float32Array(numSamples);
  }
  const channelData = buffer.getChannelData(0);
  const totalLength = channelData.length;
  const blockSize = Math.max(1, Math.floor(totalLength / numSamples));
  const peaks = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const start = i * blockSize;
    const end = Math.min(start + blockSize, totalLength);
    let max = 0;

    for (let j = start; j < end; j++) {
      const val = Math.abs(channelData[j]);
      if (val > max) max = val;
    }
    peaks[i] = max;
  }

  // Normalize so highest peak reaches ~1.0
  let maxPeak = 0;
  for (let i = 0; i < numSamples; i++) {
    if (peaks[i] > maxPeak) maxPeak = peaks[i];
  }
  if (maxPeak > 0) {
    for (let i = 0; i < numSamples; i++) {
      peaks[i] = peaks[i] / maxPeak;
    }
  }

  return peaks;
}

/**
 * Draws audio waveform peaks with in/out trim region highlights and playhead indicator.
 */
export function renderWaveformToCanvas(
  canvas: HTMLCanvasElement,
  peaks: Float32Array,
  startRatio: number = 0,
  endRatio: number = 1,
  playRatio?: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const numBars = peaks.length;
  const barWidth = width / numBars;

  for (let i = 0; i < numBars; i++) {
    const ratio = i / numBars;
    const isSelected = ratio >= startRatio && ratio <= endRatio;
    const barHeight = Math.max(4, peaks[i] * (height * 0.8));
    const x = i * barWidth;
    const y = (height - barHeight) / 2;

    if (isSelected) {
      const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
      grad.addColorStop(0, '#f43f5e'); // rose pink
      grad.addColorStop(0.5, '#10B981'); // warm terracotta
      grad.addColorStop(1, '#9f1239'); // deep velvet crimson
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
    }

    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x + 1, y, Math.max(1, barWidth - 1.5), barHeight, 2);
      ctx.fill();
    } else {
      ctx.fillRect(x + 1, y, Math.max(1, barWidth - 1.5), barHeight);
    }
  }

  // Draw playhead if within range
  if (playRatio !== undefined && playRatio >= 0 && playRatio <= 1) {
    const playX = playRatio * width;
    ctx.strokeStyle = '#ffe4e6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playX, 0);
    ctx.lineTo(playX, height);
    ctx.stroke();
  }
}

/**
 * Trims, normalizes loudness (-0.17 dBFS peak safe), and applies 1-second fade in/out curves.
 */
export function processAudioData(
  sourceBuffer: AudioBuffer,
  options: AudioProcessOptions = {}
): AudioBuffer {
  if (!sourceBuffer || sourceBuffer.length === 0 || sourceBuffer.numberOfChannels === 0) {
    throw new Error('Cannot process empty audio buffer.');
  }

  const ctx = getAudioContext();
  const sampleRate = sourceBuffer.sampleRate;
  const numChannels = sourceBuffer.numberOfChannels;

  let startTime = Number.isFinite(options.startTime) ? Math.max(0, options.startTime!) : 0;
  let endTime = Number.isFinite(options.endTime) ? Math.min(sourceBuffer.duration, options.endTime!) : sourceBuffer.duration;
  if (startTime > endTime) {
    const temp = startTime;
    startTime = endTime;
    endTime = temp;
  }

  const startSample = Math.floor(startTime * sampleRate);
  const endSample = Math.max(startSample + 1, Math.min(sourceBuffer.length, Math.floor(endTime * sampleRate)));
  const newLength = Math.max(1, endSample - startSample);

  const isMono = options.monoDownmix === true;
  const outChannels = isMono ? 1 : numChannels;
  const processedBuffer = ctx.createBuffer(outChannels, newLength, sampleRate);

  // 1. Copy & Trim (with mono downmix if enabled)
  if (isMono && numChannels > 1) {
    const dst = processedBuffer.getChannelData(0);
    for (let i = 0; i < newLength; i++) {
      let sum = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        sum += sourceBuffer.getChannelData(ch)[startSample + i] || 0;
      }
      dst[i] = sum / numChannels;
    }
  } else {
    for (let ch = 0; ch < outChannels; ch++) {
      const src = sourceBuffer.getChannelData(ch);
      const dst = processedBuffer.getChannelData(ch);
      for (let i = 0; i < newLength; i++) {
        dst[i] = src[startSample + i] || 0;
      }
    }
  }

  // 2. Loudness Peak Normalization (-0.17 dBFS safe target = 0.98)
  if (options.normalize) {
    let globalPeak = 0;
    for (let ch = 0; ch < outChannels; ch++) {
      const data = processedBuffer.getChannelData(ch);
      for (let i = 0; i < newLength; i++) {
        const val = Math.abs(data[i]);
        if (val > globalPeak) globalPeak = val;
      }
    }

    if (globalPeak > 0 && globalPeak !== 0.98) {
      const gain = 0.98 / globalPeak;
      for (let ch = 0; ch < outChannels; ch++) {
        const data = processedBuffer.getChannelData(ch);
        for (let i = 0; i < newLength; i++) {
          data[i] *= gain;
        }
      }
    }
  }

  // 3. Volume scaling (if specified, e.g. 0.0 to 2.0)
  if (typeof options.volume === 'number' && Number.isFinite(options.volume) && options.volume !== 1.0) {
    const vol = Math.max(0, options.volume);
    for (let ch = 0; ch < outChannels; ch++) {
      const data = processedBuffer.getChannelData(ch);
      for (let i = 0; i < newLength; i++) {
        data[i] *= vol;
      }
    }
  }

  // 4. Smooth 1-second Fade-In & Fade-Out Envelopes
  const fadeSamples = Math.min(Math.floor(sampleRate * 1.0), Math.floor(newLength / 2));

  for (let ch = 0; ch < outChannels; ch++) {
    const data = processedBuffer.getChannelData(ch);

    if (options.fadeIn && fadeSamples > 0) {
      for (let i = 0; i < fadeSamples; i++) {
        const factor = 0.5 * (1 - Math.cos((Math.PI * i) / fadeSamples));
        data[i] *= factor;
      }
    }

    if (options.fadeOut && fadeSamples > 0) {
      for (let i = 0; i < fadeSamples; i++) {
        const factor = 0.5 * (1 + Math.cos((Math.PI * i) / fadeSamples));
        data[newLength - fadeSamples + i] *= factor;
      }
    }
  }

  return processedBuffer;
}

export { AudioRegionPlayer } from './audio-player';

