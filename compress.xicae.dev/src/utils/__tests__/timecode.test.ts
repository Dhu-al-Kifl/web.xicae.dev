import { describe, it, expect } from 'vitest';
import { secondsToTimecode, timecodeToSeconds } from '../timecode';

describe('timecode', () => {
  it('formats seconds into MM:SS.S timecode', () => {
    expect(secondsToTimecode(10.0)).toBe('00:10.0');
    expect(secondsToTimecode(35.5)).toBe('00:35.5');
    expect(secondsToTimecode(75.2)).toBe('01:15.2');
    expect(secondsToTimecode(3661.5)).toBe('01:01:01.5');
    expect(secondsToTimecode(0)).toBe('00:00.0');
  });

  it('parses MM:SS.S and HH:MM:SS.S into seconds', () => {
    expect(timecodeToSeconds('00:10.0')).toBeCloseTo(10.0);
    expect(timecodeToSeconds('00:35.5')).toBeCloseTo(35.5);
    expect(timecodeToSeconds('01:15.2')).toBeCloseTo(75.2);
    expect(timecodeToSeconds('01:01:01.5')).toBeCloseTo(3661.5);
    expect(timecodeToSeconds('25.5')).toBeCloseTo(25.5);
    expect(timecodeToSeconds('')).toBe(0);
  });
});
