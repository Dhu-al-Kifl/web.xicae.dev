/**
 * Web NFC Engine for Instant Tap-to-Pair
 * Supported on Chrome for Android with NDEFReader / NDEFWriter
 */

export interface NfcPayload {
  protocol: 'xicae-webdrop-v1';
  peerId: string;
  peerName: string;
  os: string;
  signalData?: any;
}

export class NfcEngine {
  private isScanning = false;
  private abortController: AbortController | null = null;

  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'NDEFReader' in window;
  }

  async startListening(onPayloadReceived: (payload: NfcPayload) => void, onError?: (err: any) => void): Promise<boolean> {
    if (!NfcEngine.isSupported()) {
      onError?.(new Error('Web NFC is not supported in this browser.'));
      return false;
    }

    try {
      this.abortController = new AbortController();
      const ndef = new (window as any).NDEFReader();
      await ndef.scan({ signal: this.abortController.signal });
      this.isScanning = true;

      ndef.addEventListener('reading', ({ message }: any) => {
        for (const record of message.records) {
          if (record.recordType === 'text' || record.recordType === 'json') {
            const textDecoder = new TextDecoder(record.encoding || 'utf-8');
            try {
              const data = JSON.parse(textDecoder.decode(record.data));
              if (data && data.protocol === 'xicae-webdrop-v1') {
                onPayloadReceived(data as NfcPayload);
              }
            } catch (e) {
              console.warn('[NFC] Non-JSON or foreign record ignored');
            }
          }
        }
      });

      ndef.addEventListener('readingerror', () => {
        console.warn('[NFC] Error reading NFC tag / device.');
      });

      return true;
    } catch (err: any) {
      this.isScanning = false;
      onError?.(err);
      return false;
    }
  }

  async broadcastProfile(payload: NfcPayload): Promise<boolean> {
    if (!NfcEngine.isSupported()) return false;

    try {
      const ndef = new (window as any).NDEFReader();
      await ndef.write({
        records: [
          {
            recordType: 'text',
            data: JSON.stringify(payload)
          }
        ]
      });
      return true;
    } catch (err) {
      console.warn('[NFC] Broadcast write failed or tap cancelled:', err);
      return false;
    }
  }

  stop() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isScanning = false;
  }
}
