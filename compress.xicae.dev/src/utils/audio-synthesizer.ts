/**
 * Pure Web Audio API tone synthesis and hardware haptics engine for compress.xicae.dev.
 * Synthesizes acoustic waveforms in real time with zero external audio assets.
 */

export type HapticType = 'light' | 'success' | 'warning' | 'error';

export class SoundSynthesizer {
  private static ctx: AudioContext | null = null;

  /**
   * Lazily initializes and unlocks the shared AudioContext.
   */
  private static getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  /**
   * Gentle pop sound for button presses and capsule clicks.
   */
  static playPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Crystalline ascending harmonic chime upon compression job completion.
   */
  static playSuccess(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // C5, E5, G5, C6 crystalline chord progression
      const frequencies = [523.25, 659.25, 783.99, 1046.50];

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.value = freq;

        const startTime = now + idx * 0.07;
        const duration = 0.28;

        gain.gain.setValueAtTime(0.08, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
      });
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Subtle dual-tone blip when selecting compression presets.
   */
  static playPresetSelect(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [640, 960].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.05, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.055);
      });
    } catch {
      // Fallback
    }
  }

  /**
   * Low alert tone when an unsupported file or error occurs.
   */
  static playError(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.105);
    } catch {
      // Fallback
    }
  }

  /**
   * Triggers rhythmic mobile tactile haptic pulses via the navigator.vibrate API.
   */
  static triggerHaptic(type: HapticType = 'light'): void {
    if (typeof window === 'undefined' || !navigator.vibrate) return;
    if (typeof navigator.userActivation !== 'undefined' && !navigator.userActivation.hasBeenActive) return;

    try {
      switch (type) {
        case 'light':
          navigator.vibrate(8);
          break;
        case 'success':
          navigator.vibrate([10, 30, 20]);
          break;
        case 'warning':
          navigator.vibrate([20, 40, 20]);
          break;
        case 'error':
          navigator.vibrate([40, 60, 40]);
          break;
      }
    } catch {
      // Vibration not permitted or supported
    }
  }
}
