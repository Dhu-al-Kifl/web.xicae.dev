/**
 * timecode.ts - Video timecode parser and formatter
 * Handles conversions between seconds (float) and format MM:SS.S or HH:MM:SS.S
 */

export function secondsToTimecode(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00.0';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const tenths = Math.floor((totalSeconds % 1) * 10);

  const mm = minutes.toString().padStart(2, '0');
  const ss = seconds.toString().padStart(2, '0');
  const t = tenths.toString();

  if (hours > 0) {
    const hh = hours.toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}.${t}`;
  }

  return `${mm}:${ss}.${t}`;
}

export const formatTimecode = secondsToTimecode;

export function timecodeToSeconds(timecode: string): number {
  if (!timecode || typeof timecode !== 'string') return 0;

  const trimmed = timecode.trim();
  // Support raw seconds like "25.5"
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return parseFloat(trimmed);
  }

  const parts = trimmed.split(':');
  if (parts.length === 2) {
    // MM:SS.S
    const mins = parseFloat(parts[0]) || 0;
    const secs = parseFloat(parts[1]) || 0;
    return Math.max(0, mins * 60 + secs);
  } else if (parts.length === 3) {
    // HH:MM:SS.S
    const hours = parseFloat(parts[0]) || 0;
    const mins = parseFloat(parts[1]) || 0;
    const secs = parseFloat(parts[2]) || 0;
    return Math.max(0, hours * 3600 + mins * 60 + secs);
  }

  return 0;
}
