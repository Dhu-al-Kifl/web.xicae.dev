import { Zip, AsyncZipDeflate } from 'fflate';

export interface ZipFileEntry {
  name: string;
  blob: Blob;
}

export interface ZipStreamOptions {
  fileName?: string;
  autoDownload?: boolean;
  onProgress?: (percent: number) => void;
}

/**
 * Triggers a download of any Blob.
 */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Ensures file names within the archive are unique to avoid collision.
 */
function deduplicateNames(entries: ZipFileEntry[]): ZipFileEntry[] {
  const seen = new Map<string, number>();
  return entries.map((entry) => {
    const rawName = entry.name.trim() || 'unnamed-file';
    const count = seen.get(rawName) || 0;
    seen.set(rawName, count + 1);

    if (count === 0) return { name: rawName, blob: entry.blob };

    const dotIdx = rawName.lastIndexOf('.');
    if (dotIdx !== -1) {
      const base = rawName.slice(0, dotIdx);
      const ext = rawName.slice(dotIdx);
      return { name: `${base} (${count})${ext}`, blob: entry.blob };
    }
    return { name: `${rawName} (${count})`, blob: entry.blob };
  });
}

/**
 * Streams multiple Blobs into a single ZIP archive in memory.
 * Employs fflate.Zip with chunked streaming to avoid high-allocation V8 spikes.
 */
export async function streamZipBundle(
  entries: ZipFileEntry[],
  options: ZipStreamOptions = {}
): Promise<Blob> {
  if (!entries || entries.length === 0) {
    throw new Error('Cannot create ZIP archive: No files provided.');
  }

  const bundleName = options.fileName || 'compress-xicae-bundle.zip';
  const cleanEntries = deduplicateNames(entries);

  return new Promise<Blob>(async (resolve, reject) => {
    try {
      const chunks: Uint8Array[] = [];

      const zip = new Zip((err, chunk, isFinal) => {
        if (err) {
          reject(err);
          return;
        }
        if (chunk && chunk.length > 0) {
          chunks.push(chunk);
        }
        if (isFinal) {
          const zipBlob = new Blob(chunks as unknown as BlobPart[], { type: 'application/zip' });
          if (options.autoDownload !== false) {
            triggerDownload(zipBlob, bundleName);
          }
          resolve(zipBlob);
        }
      });

      const totalFiles = cleanEntries.length;

      for (let i = 0; i < totalFiles; i++) {
        const item = cleanEntries[i];
        // Compression level 1 for fast throughput on pre-compressed media
        const deflateFile = new AsyncZipDeflate(item.name, { level: 1 });
        zip.add(deflateFile);

        if (typeof item.blob.stream === 'function') {
          const stream = item.blob.stream();
          const reader = stream.getReader();

          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              deflateFile.push(new Uint8Array(0), true);
              break;
            }
            if (value && value.length > 0) {
              deflateFile.push(value, false);
            }
          }
        } else {
          const buffer = await item.blob.arrayBuffer();
          deflateFile.push(new Uint8Array(buffer), true);
        }

        if (options.onProgress) {
          options.onProgress(Math.round(((i + 1) / totalFiles) * 100));
        }
      }

      zip.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Convenience helper to bundle files and trigger instant download.
 */
export async function downloadZipBundle(
  entries: ZipFileEntry[],
  zipName: string = 'compress-xicae-bundle.zip',
  onProgress?: (percent: number) => void
): Promise<Blob> {
  return streamZipBundle(entries, {
    fileName: zipName,
    autoDownload: true,
    onProgress
  });
}
