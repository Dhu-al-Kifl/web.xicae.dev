import { describe, it, expect } from 'vitest';
import { buildTwoPassGifCommands, buildGifToMp4Command, estimateGifSavings } from '../gif-palette';

describe('gif-palette', () => {
  it('builds two-pass GIF commands with lanczos scaling and bayer dithering', () => {
    const res = buildTwoPassGifCommands('video.mp4', 'output.gif', {
      fps: 15,
      width: 480,
      dither: 'bayer',
      bayerScale: 5
    });

    // Pass 1
    expect(res.pass1Args).toContain('-vf');
    expect(res.pass1Args.join(' ')).toContain('fps=15,scale=480:-1:flags=lanczos,palettegen=stats_mode=diff');

    // Pass 2
    expect(res.pass2Args).toContain('-lavfi');
    expect(res.pass2Args.join(' ')).toContain('paletteuse=dither=bayer:bayer_scale=5');

    // Single line CLI
    expect(res.singleLineCli).toContain('ffmpeg -i video.mp4');
    expect(res.singleLineCli).toContain('palettegen=stats_mode=diff');
    expect(res.singleLineCli).toContain('paletteuse=dither=bayer:bayer_scale=5');
  });

  it('supports floyd-steinberg and none dither modes', () => {
    const fsRes = buildTwoPassGifCommands('clip.mov', 'clip.gif', {
      fps: 24,
      width: 640,
      dither: 'floyd_steinberg'
    });
    expect(fsRes.pass2Args.join(' ')).toContain('paletteuse=dither=floyd_steinberg');

    const noneRes = buildTwoPassGifCommands('clip.mov', 'clip.gif', {
      fps: 10,
      width: 320,
      dither: 'none'
    });
    expect(noneRes.pass2Args.join(' ')).toContain('paletteuse=dither=none');
  });

  it('builds reverse GIF to MP4 converter command with yuv420p', () => {
    const { args, singleLineCli } = buildGifToMp4Command('bloated.gif', 'clean.mp4', 23);

    expect(args).toContain('-pix_fmt');
    expect(args).toContain('yuv420p');
    expect(args).toContain('-movflags');
    expect(args).toContain('+faststart');
    expect(args).toContain('scale=trunc(iw/2)*2:trunc(ih/2)*2');
    expect(singleLineCli).toContain('-c:v libx264 -crf 23');
  });

  it('estimates savings accurately for GIF and MP4 conversions', () => {
    const mp4Savings = estimateGifSavings(20_000_000, 'mp4'); // 20MB GIF to MP4
    expect(mp4Savings.savingsPercent).toBe(90);
    expect(mp4Savings.estimatedBytes).toBe(2_000_000); // 2MB

    const gifSavings = estimateGifSavings(10_000_000, 'gif');
    expect(gifSavings.savingsPercent).toBe(65);
    expect(gifSavings.estimatedBytes).toBe(3_500_000);
  });
});
