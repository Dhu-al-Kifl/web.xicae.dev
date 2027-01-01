import { describe, it, expect } from 'vitest';
import { generateFFmpegCommand } from '../cli-generator';

describe('cli-generator', () => {
  it('generates standard MP4 command with CRF and scale filter', () => {
    const cmd = generateFFmpegCommand({
      inputFile: 'video.mov',
      format: 'mp4',
      crf: 23,
      resolution: '1080p'
    });
    expect(cmd).toContain('ffmpeg -i video.mov');
    expect(cmd).toContain('-c:v libx264 -crf 23 -preset fast');
    expect(cmd).toContain('-vf "scale=1920:1080:force_original_aspect_ratio=decrease"');
    expect(cmd).toContain('video_compressed.mp4');
  });

  it('incorporates trimming flags -ss and -to when specified', () => {
    const cmd = generateFFmpegCommand({
      inputFile: 'clip.mp4',
      trimStart: 10.0,
      trimEnd: 35.5
    });
    expect(cmd).toContain('-ss 10.0 -to 35.5 -i clip.mp4');
  });

  it('handles mute audio and custom fps', () => {
    const cmd = generateFFmpegCommand({
      inputFile: 'clip.mp4',
      muteAudio: true,
      fps: 30
    });
    expect(cmd).toContain('-an');
    expect(cmd).toContain('-r 30');
  });

  it('generates mp3 extraction command', () => {
    const cmd = generateFFmpegCommand({
      inputFile: 'video.mp4',
      format: 'mp3'
    });
    expect(cmd).toContain('-vn -c:a libmp3lame -q:a 2');
    expect(cmd).toContain('video_compressed.mp3');
  });

  it('generates lossless and uncompressed audio CLI commands (WAV, FLAC, AIFF)', () => {
    const wavCmd = generateFFmpegCommand({ inputFile: 'audio.mp3', format: 'wav' });
    expect(wavCmd).toContain('-vn -c:a pcm_s16le');

    const flacCmd = generateFFmpegCommand({ inputFile: 'audio.wav', format: 'flac' });
    expect(flacCmd).toContain('-vn -c:a flac');

    const aiffCmd = generateFFmpegCommand({ inputFile: 'audio.wav', format: 'aiff' });
    expect(aiffCmd).toContain('-vn -c:a pcm_s16be');
  });

  it('generates container-safe video commands for WMV, AVI, and GIF', () => {
    const wmvCmd = generateFFmpegCommand({ inputFile: 'video.mp4', format: 'wmv' });
    expect(wmvCmd).toContain('-c:v msmpeg4v2');
    expect(wmvCmd).toContain('-c:a wmav2');

    const gifCmd = generateFFmpegCommand({ inputFile: 'video.mp4', format: 'gif' });
    expect(gifCmd).toContain('-an -loop 0');
    expect(gifCmd).not.toContain('libx264');
  });
});
