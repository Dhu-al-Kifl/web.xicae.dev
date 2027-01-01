/**
 * Transition Audio & Haptics Engine — WebCode IDE
 * Calming 528Hz Solfeggio harmonic pulse + 8ms haptic micro-pulse.
 * Zero external audio assets (100% browser synthesis).
 * Strictly < 70 lines.
 */

let sharedAudioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const CtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (CtxClass) {
      sharedAudioCtx = new CtxClass();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTransitionFeedback(): void {
  // 1. Pure Web Audio transient 528Hz calming harmonic click
  try {
    const ctx = getContext();
    if (ctx) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(792, now + 0.05);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  } catch {
    // Pure graceful degradation if AudioContext is blocked
  }

  // 2. Hardware-grade 8ms haptic micro-pulse
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(8);
    }
  } catch {
    // Graceful fallback for non-vibrating devices
  }
}
