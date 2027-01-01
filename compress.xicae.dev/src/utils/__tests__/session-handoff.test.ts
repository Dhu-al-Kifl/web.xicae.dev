import { describe, it, expect } from 'vitest';
import {
  saveActiveSessionFile,
  getActiveSessionFile,
  consumeActiveSessionFile,
  clearActiveSessionFile,
  detectRedirectTarget
} from '../session-handoff';

describe('session-handoff', () => {
  it('detects video routes correctly', () => {
    const mp4File = new File(['dummy'], 'vacation.mp4', { type: 'video/mp4' });
    const movFile = new File(['dummy'], 'clip.mov', { type: 'video/quicktime' });
    const mkvFile = new File(['dummy'], 'movie.mkv', { type: 'video/x-matroska' });

    expect(detectRedirectTarget(mp4File)).toBe('/compress/mp4');
    expect(detectRedirectTarget(movFile)).toBe('/compress/mp4');
    expect(detectRedirectTarget(mkvFile)).toBe('/compress/mp4');
  });

  it('detects image routes correctly', () => {
    const jpgFile = new File(['dummy'], 'photo.jpg', { type: 'image/jpeg' });
    const pngFile = new File(['dummy'], 'graphic.png', { type: 'image/png' });
    const heicFile = new File(['dummy'], 'shot.heic', { type: 'image/heic' });
    const avifFile = new File(['dummy'], 'banner.avif', { type: 'image/avif' });

    expect(detectRedirectTarget(jpgFile)).toBe('/compress/webp');
    expect(detectRedirectTarget(pngFile)).toBe('/compress/webp');
    expect(detectRedirectTarget(heicFile)).toBe('/compress/webp');
    expect(detectRedirectTarget(avifFile)).toBe('/compress/webp');
  });

  it('detects pdf route correctly', () => {
    const pdfFile = new File(['dummy'], 'document.pdf', { type: 'application/pdf' });
    expect(detectRedirectTarget(pdfFile)).toBe('/compress/pdf');
  });

  it('detects audio routes correctly', () => {
    const mp3File = new File(['dummy'], 'voice.mp3', { type: 'audio/mpeg' });
    const wavFile = new File(['dummy'], 'track.wav', { type: 'audio/wav' });
    const flacFile = new File(['dummy'], 'lossless.flac', { type: 'audio/flac' });

    expect(detectRedirectTarget(mp3File)).toBe('/studio/audio');
    expect(detectRedirectTarget(wavFile)).toBe('/studio/audio');
    expect(detectRedirectTarget(flacFile)).toBe('/studio/audio');
  });

  it('supports localized route targets', () => {
    const videoFile = new File(['dummy'], 'vacation.mp4', { type: 'video/mp4' });
    const imageFile = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const audioFile = new File(['dummy'], 'track.mp3', { type: 'audio/mpeg' });
    const pdfFile = new File(['dummy'], 'doc.pdf', { type: 'application/pdf' });

    expect(detectRedirectTarget(videoFile, 'es')).toBe('/es/compress/mp4');
    expect(detectRedirectTarget(imageFile, 'fr')).toBe('/fr/compress/webp');
    expect(detectRedirectTarget(audioFile, 'de')).toBe('/studio/audio');
    expect(detectRedirectTarget(pdfFile, 'es')).toBe('/compress/pdf');
  });

  it('saves, retrieves, and clears active session file', async () => {
    const testPdf = new File(['%PDF-1.4 test content'], 'doc.pdf', { type: 'application/pdf' });
    await saveActiveSessionFile(testPdf);

    const retrieved = await getActiveSessionFile();
    expect(retrieved).not.toBeNull();
    expect(retrieved?.name).toBe('doc.pdf');

    await clearActiveSessionFile();
    const afterClear = await getActiveSessionFile();
    expect(afterClear).toBeNull();
  });
});
