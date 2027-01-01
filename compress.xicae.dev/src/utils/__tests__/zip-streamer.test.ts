import { describe, it, expect } from 'vitest';
import { streamZipBundle, type ZipFileEntry } from '../zip-streamer';
import { unzipSync, strFromU8 } from 'fflate';

describe('Zip Streamer Engine', () => {
  it('throws error when no entries are passed', async () => {
    await expect(streamZipBundle([], { autoDownload: false })).rejects.toThrow(
      'Cannot create ZIP archive: No files provided.'
    );
  });

  it('streams multiple files into a valid ZIP blob with preserved contents', async () => {
    const file1Content = 'Compressed video metadata';
    const file2Content = 'High performance media engine audio';

    const entries: ZipFileEntry[] = [
      {
        name: 'video_output.mp4',
        blob: new Blob([file1Content], { type: 'video/mp4' })
      },
      {
        name: 'audio_output.mp3',
        blob: new Blob([file2Content], { type: 'audio/mp3' })
      }
    ];

    let progressCalls = 0;
    const zipBlob = await streamZipBundle(entries, {
      autoDownload: false,
      onProgress: (pct) => {
        progressCalls++;
        expect(pct).toBeGreaterThan(0);
      }
    });

    expect(zipBlob).toBeInstanceOf(Blob);
    expect(zipBlob.type).toBe('application/zip');
    expect(zipBlob.size).toBeGreaterThan(0);
    expect(progressCalls).toBe(2);

    // Verify uncompressed content matches
    const arrayBuffer = await zipBlob.arrayBuffer();
    const unzipped = unzipSync(new Uint8Array(arrayBuffer));

    expect(unzipped['video_output.mp4']).toBeDefined();
    expect(unzipped['audio_output.mp3']).toBeDefined();
    expect(strFromU8(unzipped['video_output.mp4'])).toBe(file1Content);
    expect(strFromU8(unzipped['audio_output.mp3'])).toBe(file2Content);
  });

  it('deduplicates conflicting file names in zip bundle', async () => {
    const entries: ZipFileEntry[] = [
      {
        name: 'image.webp',
        blob: new Blob(['image 1'], { type: 'image/webp' })
      },
      {
        name: 'image.webp',
        blob: new Blob(['image 2'], { type: 'image/webp' })
      },
      {
        name: 'image.webp',
        blob: new Blob(['image 3'], { type: 'image/webp' })
      }
    ];

    const zipBlob = await streamZipBundle(entries, { autoDownload: false });
    const arrayBuffer = await zipBlob.arrayBuffer();
    const unzipped = unzipSync(new Uint8Array(arrayBuffer));

    expect(unzipped['image.webp']).toBeDefined();
    expect(unzipped['image (1).webp']).toBeDefined();
    expect(unzipped['image (2).webp']).toBeDefined();

    expect(strFromU8(unzipped['image.webp'])).toBe('image 1');
    expect(strFromU8(unzipped['image (1).webp'])).toBe('image 2');
    expect(strFromU8(unzipped['image (2).webp'])).toBe('image 3');
  });
});
