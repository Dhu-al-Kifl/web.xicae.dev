import type { TransferSession } from '../types';

const CHUNK_SIZE = 16 * 1024; // 16 KB SCTP-safe chunk size across browsers
const BUFFER_HIGH_WATERMARK = 4 * 1024 * 1024; // 4 MB backpressure threshold

export interface StreamerCallbacks {
  onProgress: (session: TransferSession) => void;
  onComplete: (session: TransferSession) => void;
  onError: (session: TransferSession, error: string) => void;
}

export class ChunkStreamer {
  async streamFiles(
    channel: RTCDataChannel,
    session: TransferSession,
    files: File[],
    callbacks: StreamerCallbacks
  ): Promise<void> {
    const cancelled = () => session.status === 'cancelled';
    try {
      for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
        if (cancelled()) return;

        session.currentFileIndex = fileIdx;
        session.currentFileBytes = 0;
        const file = files[fileIdx];

        if (channel.readyState !== 'open') {
          callbacks.onError(session, 'Connection lost while sending file');
          return;
        }

        channel.send(JSON.stringify({
          type: 'file-header',
          sessionId: session.id,
          fileIndex: fileIdx,
          fileName: file.name,
          size: file.size
        }));

        // Handle 0-byte files
        if (file.size === 0) {
          channel.send(JSON.stringify({
            type: 'file-end',
            sessionId: session.id,
            fileIndex: fileIdx
          }));
          continue;
        }

        let offset = 0;
        while (offset < file.size) {
          if (cancelled()) return;

          if (channel.readyState !== 'open') {
            callbacks.onError(session, 'Data channel closed unexpectedly');
            return;
          }

          // Backpressure throttling: wait if buffer exceeds high watermark
          while (!cancelled() && channel.readyState === 'open' && channel.bufferedAmount > BUFFER_HIGH_WATERMARK) {
            await new Promise<void>((resolve) => {
              const onLow = () => {
                channel.removeEventListener('bufferedamountlow', onLow);
                resolve();
              };
              channel.addEventListener('bufferedamountlow', onLow);
              // Fallback timeout in case event is missed
              setTimeout(() => {
                channel.removeEventListener('bufferedamountlow', onLow);
                resolve();
              }, 100);
            });
          }

          const slice = file.slice(offset, offset + CHUNK_SIZE);
          const buffer = await slice.arrayBuffer();
          if (cancelled()) return;
          channel.send(buffer);

          offset += buffer.byteLength;
          session.currentFileBytes += buffer.byteLength;
          session.transferredBytes += buffer.byteLength;
          session.progressPercent = Math.min(100, Math.round((session.transferredBytes / (session.totalBytes || 1)) * 100));

          const elapsed = (Date.now() - session.startTime) / 1000;
          if (elapsed > 0.5) {
            session.speedBps = Math.round(session.transferredBytes / elapsed);
            const rem = Math.max(0, session.totalBytes - session.transferredBytes);
            session.etaSeconds = session.speedBps > 0 ? Math.round(rem / session.speedBps) : 0;
          }

          callbacks.onProgress(session);
        }

        channel.send(JSON.stringify({
          type: 'file-end',
          sessionId: session.id,
          fileIndex: fileIdx
        }));
      }

      session.status = 'completed';
      session.progressPercent = 100;
      session.endTime = Date.now();
      callbacks.onComplete(session);
    } catch (err: any) {
      callbacks.onError(session, err?.message || 'Failed to stream files');
    }
  }
}
