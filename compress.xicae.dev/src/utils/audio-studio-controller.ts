import { formatTimecode } from './timecode';
import { formatBytes } from './media-detection';

export interface SelectionTimes {
  startSec: number;
  endSec: number;
  durationSec: number;
  rangeText: string;
  durationText: string;
}

/**
 * Calculates start and end timestamps and formatted text from scrub ratios.
 */
export function calculateSelectionTimes(
  startRatio: number,
  endRatio: number,
  totalDuration: number
): SelectionTimes {
  const startSec = Math.max(0, startRatio * totalDuration);
  const endSec = Math.min(totalDuration, Math.max(startSec + 0.1, endRatio * totalDuration));
  const durationSec = endSec - startSec;

  return {
    startSec,
    endSec,
    durationSec,
    rangeText: `${formatTimecode(startSec)} ➔ ${formatTimecode(endSec)}`,
    durationText: `${durationSec.toFixed(1)}s`
  };
}

/**
 * Computes constrained clamp ratios for start and end drag handles.
 */
export function computeHandleRatio(
  clientX: number,
  trackRect: DOMRect,
  handle: 'start' | 'end',
  currentStart: number,
  currentEnd: number,
  minSpanRatio: number = 0.02
): { startRatio: number; endRatio: number } {
  const rawRatio = Math.max(0, Math.min(1, (clientX - trackRect.left) / trackRect.width));

  if (handle === 'start') {
    const newStart = Math.min(rawRatio, currentEnd - minSpanRatio);
    return { startRatio: Math.max(0, newStart), endRatio: currentEnd };
  } else {
    const newEnd = Math.max(rawRatio, currentStart + minSpanRatio);
    return { startRatio: currentStart, endRatio: Math.min(1, newEnd) };
  }
}

/**
 * Estimates output audio file size and percentage reduction.
 */
export function calculateAudioEstimates(
  durationSec: number,
  bitrateBps: number,
  isMono: boolean,
  originalSize: number,
  format?: string
): { estBytes: number; formattedSize: string; savedPercent: number } {
  let estBytes: number;
  if (format === 'wav' || format === 'aiff') {
    const channels = isMono ? 1 : 2;
    estBytes = 44 + Math.round(durationSec * 44100 * channels * 2);
  } else {
    const effBitrate = isMono ? Math.min(bitrateBps, 96000) : bitrateBps;
    estBytes = Math.max(10240, Math.round((durationSec * effBitrate) / 8));
  }
  const savedPercent = Math.max(0, Math.round((1 - estBytes / Math.max(1, originalSize)) * 100));

  return {
    estBytes,
    formattedSize: formatBytes(estBytes),
    savedPercent
  };
}
