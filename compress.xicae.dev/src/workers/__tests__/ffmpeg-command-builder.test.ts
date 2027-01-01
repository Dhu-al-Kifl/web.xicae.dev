import { describe, it, expect } from 'vitest';
import { buildFFmpegArgs, buildScaleFilter } from '../ffmpeg-command-builder';

describe('ffmpeg-command-builder', () => {
  it('correctly builds scale filter for preset resolutions', () => {
    expect(buildScaleFilter('original')).toBeNull();
    expect(buildScaleFilter('1080p')).toContain("scale='min(1920,iw)'");
    expect(buildScaleFilter('720p')).toContain("scale='min(1280,iw)'");
    expect(buildScaleFilter('480p')).toContain("scale='min(854,iw)'");
  });

  it('builds valid MP4 arguments with faststart', () => {
    const args = buildFFmpegArgs({
      inputName: 'input.mov',
      outputName: 'output.mp4',
      outExt: 'mp4',
      ext: 'mov',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10), crf: 23 }
    });

    expect(args).toContain('-movflags');
    expect(args).toContain('+faststart');
    expect(args).toContain('-c:v');
    expect(args).toContain('libx264');
    expect(args).toContain('output.mp4');
  });

  it('builds valid MKV arguments without invalid movflags', () => {
    const args = buildFFmpegArgs({
      inputName: 'input.mp4',
      outputName: 'output.mkv',
      outExt: 'mkv',
      ext: 'mp4',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10), crf: 23 }
    });

    expect(args).not.toContain('-movflags');
    expect(args).toContain('output.mkv');
  });

  it('builds audio-only extraction arguments for MP3, FLAC, and AAC', () => {
    const mp3Args = buildFFmpegArgs({
      inputName: 'input.mp4',
      outputName: 'output.mp3',
      outExt: 'mp3',
      ext: 'mp4',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10), audioBitrate: 320000 }
    });
    expect(mp3Args).toContain('-vn');
    expect(mp3Args).toContain('libmp3lame');
    expect(mp3Args).toContain('320k');

    const flacArgs = buildFFmpegArgs({
      inputName: 'input.wav',
      outputName: 'output.flac',
      outExt: 'flac',
      ext: 'wav',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10) }
    });
    expect(flacArgs).toContain('-vn');
    expect(flacArgs).toContain('flac');

    const aiffArgs = buildFFmpegArgs({
      inputName: 'input.wav',
      outputName: 'output.aiff',
      outExt: 'aiff',
      ext: 'wav',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10) }
    });
    expect(aiffArgs).toContain('-vn');
    expect(aiffArgs).toContain('pcm_s16be');
  });

  it('builds palette-optimized GIF commands without libx264 or faststart', () => {
    const gifArgs = buildFFmpegArgs({
      inputName: 'input.mp4',
      outputName: 'output.gif',
      outExt: 'gif',
      ext: 'mp4',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 10,
      config: { file: new ArrayBuffer(10), fps: 15 }
    });

    expect(gifArgs).toContain('-an');
    expect(gifArgs).toContain('-loop');
    expect(gifArgs).toContain('0');
    expect(gifArgs).not.toContain('libx264');
    expect(gifArgs).not.toContain('+faststart');
    const vfIndex = gifArgs.indexOf('-vf');
    expect(vfIndex).toBeGreaterThan(-1);
    expect(gifArgs[vfIndex + 1]).toContain('palettegen');
    expect(gifArgs[vfIndex + 1]).toContain('paletteuse');
  });

  it('builds valid FLV, TS, and WMV container commands', () => {
    const flvArgs = buildFFmpegArgs({
      inputName: 'input.mp4',
      outputName: 'output.flv',
      outExt: 'flv',
      ext: 'mp4',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10) }
    });
    expect(flvArgs).toContain('output.flv');
    expect(flvArgs).not.toContain('+faststart');

    const wmvArgs = buildFFmpegArgs({
      inputName: 'input.mp4',
      outputName: 'output.wmv',
      outExt: 'wmv',
      ext: 'mp4',
      concurrency: 4,
      trimArgs: [],
      estimatedDuration: 30,
      config: { file: new ArrayBuffer(10) }
    });
    expect(wmvArgs).toContain('msmpeg4v2');
    expect(wmvArgs).toContain('output.wmv');
  });
});
