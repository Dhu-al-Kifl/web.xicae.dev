import type { TransferSession } from '../types';
import { createOptimalFileSink, triggerBlobDownload, type IFileSink } from '../storage/StreamWriter.ts';

export class ChunkReceiver {
  private receivingSinks = new Map<string, { sink: IFileSink; receivedBytes: number }>();

  async onFileHeader(session: TransferSession, fileIndex: number): Promise<void> {
    const meta = session.files[fileIndex];
    if (!meta || fileIndex !== session.currentFileIndex || this.receivingSinks.has(session.id)
        || !Number.isSafeInteger(meta.size) || meta.size < 0) {
      throw new Error('Unexpected file header');
    }
    session.currentFileBytes = 0;
    {
      const { sink } = await createOptimalFileSink(meta.name, meta.type);
      this.receivingSinks.set(session.id, { sink, receivedBytes: 0 });
    }
  }

  async onBinaryChunk(session: TransferSession, data: ArrayBuffer, onProgress: (session: TransferSession) => void): Promise<void> {
    const entry = this.receivingSinks.get(session.id);
    if (!entry || entry.receivedBytes + data.byteLength > session.files[session.currentFileIndex].size) {
      throw new Error('Unexpected file data');
    }

    const bytes = new Uint8Array(data);
    await entry.sink.writeChunk(bytes);
    entry.receivedBytes += bytes.byteLength;
    session.transferredBytes += bytes.byteLength;
    session.currentFileBytes += bytes.byteLength;
    session.progressPercent = Math.min(99, Math.round((session.transferredBytes / (session.totalBytes || 1)) * 100));

    const elapsed = (Date.now() - session.startTime) / 1000;
    if (elapsed > 0.5) {
      session.speedBps = Math.round(session.transferredBytes / elapsed);
      const rem = session.totalBytes - session.transferredBytes;
      session.etaSeconds = session.speedBps > 0 ? Math.round(rem / session.speedBps) : 0;
    }

    onProgress(session);
  }

  async onFileEnd(session: TransferSession): Promise<boolean> {
    const entry = this.receivingSinks.get(session.id);
    if (!entry || entry.receivedBytes !== session.files[session.currentFileIndex]?.size
        || (session.currentFileIndex === session.files.length - 1 && session.transferredBytes !== session.totalBytes)) {
      throw new Error('Incomplete transfer');
    }

    const meta = session.files[session.currentFileIndex];
    const res = await entry.sink.close();
    if (res instanceof Blob && meta) {
      triggerBlobDownload(res, meta.name);
    }
    this.receivingSinks.delete(session.id);

    session.currentFileIndex++;
    if (session.currentFileIndex >= session.files.length) {
      session.status = 'completed';
      session.progressPercent = 100;
      return true; // Session fully completed
    }
    return false;
  }

  cleanup(sessionId: string): void {
    const entry = this.receivingSinks.get(sessionId);
    if (entry) {
      entry.sink.abort().catch(() => {});
      this.receivingSinks.delete(sessionId);
    }
  }
}
