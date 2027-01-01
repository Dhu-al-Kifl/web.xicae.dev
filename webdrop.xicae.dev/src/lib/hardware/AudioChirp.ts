/**
 * Acoustic & Ultrasonic Pairing via Web Audio API
 * Allows physical proximity pairing via inaudible / high-pitch audio tones (18 kHz - 20 kHz)
 */

export class AudioChirp {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private isListening = false;
  private animFrameId: number | null = null;

  // Frequencies used for signaling
  private readonly BASE_FREQ = 18200; // 18.2 kHz (inaudible to most adults)
  private readonly STEP_FREQ = 120;   // 120 Hz per symbol

  static isSupported(): boolean {
    return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Play high-frequency chirp sequence representing a short token (e.g. 4-character room token)
   */
  async playChirp(token: string): Promise<void> {
    const ctx = this.getAudioContext();
    const startTime = ctx.currentTime + 0.05;
    const toneDuration = 0.08; // 80ms per character

    for (let i = 0; i < token.length; i++) {
      const charCode = token.charCodeAt(i) % 16; // 16 discrete symbol steps
      const freq = this.BASE_FREQ + (charCode * this.STEP_FREQ);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + (i * toneDuration));

      // Envelope to avoid audio clicks
      gain.gain.setValueAtTime(0, startTime + (i * toneDuration));
      gain.gain.linearRampToValueAtTime(0.08, startTime + (i * toneDuration) + 0.01);
      gain.gain.linearRampToValueAtTime(0, startTime + (i * toneDuration) + toneDuration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + (i * toneDuration));
      osc.stop(startTime + (i * toneDuration) + toneDuration);
    }
  }

  /**
   * Listen for chirp frequency peaks using microphone FFT
   */
  async startListening(onDetected: (token: string) => void): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });

      const ctx = this.getAudioContext();
      const source = ctx.createMediaStreamSource(this.micStream);
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      source.connect(this.analyser);

      this.isListening = true;
      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);
      const sampleRate = ctx.sampleRate;

      const detectLoop = () => {
        if (!this.isListening || !this.analyser) return;

        this.analyser.getFloatFrequencyData(dataArray);

        // Find peak frequency in the 17.5 kHz - 20.5 kHz band
        let maxVal = -Infinity;
        let peakFreq = 0;

        for (let i = 0; i < bufferLength; i++) {
          const freq = (i * sampleRate) / (bufferLength * 2);
          if (freq >= 17500 && freq <= 20500) {
            if (dataArray[i] > maxVal && dataArray[i] > -50) { // Threshold -50 dB
              maxVal = dataArray[i];
              peakFreq = freq;
            }
          }
        }

        if (peakFreq > 0) {
          // Detected proximity acoustic signal
          const symbol = Math.round((peakFreq - this.BASE_FREQ) / this.STEP_FREQ);
          if (symbol >= 0 && symbol <= 15) {
            onDetected(symbol.toString(16));
          }
        }

        this.animFrameId = requestAnimationFrame(detectLoop);
      };

      detectLoop();
      return true;
    } catch (err) {
      console.warn('[AudioChirp] Microphone access failed or denied:', err);
      this.stop();
      return false;
    }
  }

  stop() {
    this.isListening = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}
