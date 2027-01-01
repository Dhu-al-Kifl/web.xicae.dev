import { Zip, AsyncZipDeflate } from 'fflate';

export interface ZipFileEntry {
  name: string;
  blob: Blob;
}

export async function createZipBundle(entries: ZipFileEntry[]): Promise<File> {
  if (entries.length === 0) {
    throw new Error('No files to archive');
  }

  // zip.end() queues the central directory. Only the final callback means
  // the asynchronous deflaters have flushed every file.
  const zipBlob = await new Promise<Blob>((resolve, reject) => {
    const chunks: BlobPart[] = [];
    const zip = new Zip((err, chunk, isFinal) => {
      if (err) {
        reject(err);
        return;
      }
      chunks.push(new Uint8Array(chunk));
      if (isFinal) resolve(new Blob(chunks, { type: 'application/zip' }));
    });
    async function append() {
      for (const entry of entries) {
        const bytes = await entry.blob.arrayBuffer();
        const deflate = new AsyncZipDeflate(entry.name, { level: 6 });
        zip.add(deflate);
        deflate.push(new Uint8Array(bytes), true);
      }
      zip.end();
    }
    append().catch(reject);
  });
  const dateStr = new Date().toISOString().slice(0, 10);
  return new File([zipBlob], `WebDrop-Archive-${dateStr}.zip`, { type: 'application/zip' });
}
