/**
 * Stream Writer: Safe In-Memory & Blob Sink with universal cross-platform download
 * Works across desktop and mobile browsers without requiring transient user permissions.
 */

export interface IFileSink {
  writeChunk(chunk: Uint8Array<ArrayBuffer>): Promise<void>;
  close(): Promise<Blob | void>;
  abort(reason?: any): Promise<void>;
}

export class MemoryBlobSink implements IFileSink {
  private chunks: Uint8Array<ArrayBuffer>[] = [];
  private mimeType: string;

  constructor(mimeType: string) {
    this.mimeType = mimeType || 'application/octet-stream';
  }

  async writeChunk(chunk: Uint8Array<ArrayBuffer>): Promise<void> {
    this.chunks.push(chunk);
  }

  async close(): Promise<Blob> {
    const blob = new Blob(this.chunks, { type: this.mimeType });
    this.chunks = [];
    return blob;
  }

  async abort(): Promise<void> {
    this.chunks = [];
  }
}

export async function createOptimalFileSink(fileName: string, mimeType: string): Promise<{ sink: IFileSink; isDirectDisk: boolean }> {
  return { sink: new MemoryBlobSink(mimeType), isDirectDisk: false };
}

export function triggerBlobDownload(blob: Blob, fileName: string) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 2000);
}
