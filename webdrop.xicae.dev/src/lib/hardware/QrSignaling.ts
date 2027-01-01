/**
 * Air-gapped QR Code Signaling Engine
 * Exchanges WebRTC SDP offers/answers using visual camera-to-screen QR transmission.
 * 100% zero-network required.
 */

export interface QrSignalPacket {
  v: 1;
  id: string;
  seq: number;
  total: number;
  type: 'offer' | 'answer';
  sdp: string;
}

export class QrSignaling {
  private videoElem: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private isScanning = false;
  private animId: number | null = null;

  static isBarcodeDetectorAvailable(): boolean {
    return typeof window !== 'undefined' && 'BarcodeDetector' in window;
  }

  /**
   * Start camera video feed and scan for QR codes using BarcodeDetector
   */
  async startCamera(videoElement: HTMLVideoElement, onCodeDetected: (data: string) => void): Promise<boolean> {
    if (!navigator.mediaDevices?.getUserMedia) {
      return false;
    }

    try {
      this.videoElem = videoElement;
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });

      this.videoElem.srcObject = this.stream;
      await this.videoElem.play();
      this.isScanning = true;

      if (QrSignaling.isBarcodeDetectorAvailable()) {
        const barcodeDetector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });

        const scanFrame = async () => {
          if (!this.isScanning || !this.videoElem) return;
          try {
            const barcodes = await barcodeDetector.detect(this.videoElem);
            if (barcodes && barcodes.length > 0) {
              const rawVal = barcodes[0].rawValue;
              if (rawVal) {
                onCodeDetected(rawVal);
              }
            }
          } catch (e) {
            // Frame dropped or empty
          }
          this.animId = requestAnimationFrame(scanFrame);
        };

        scanFrame();
      }

      return true;
    } catch (err) {
      console.warn('[QrSignaling] Camera access error:', err);
      this.stop();
      return false;
    }
  }

  stop() {
    this.isScanning = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.videoElem) {
      this.videoElem.srcObject = null;
    }
  }

  /**
   * Split large SDP strings into chunks for animated QR sequence
   */
  static chunkSdp(sdp: string, chunkSize: number = 300): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < sdp.length; i += chunkSize) {
      chunks.push(sdp.substring(i, i + chunkSize));
    }
    return chunks;
  }
}
