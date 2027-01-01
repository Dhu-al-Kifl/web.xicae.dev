let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedAudioCtx) {
    const AudioContextClass =
      (typeof window !== 'undefined' && (window.AudioContext || (window as any).webkitAudioContext)) ||
      (typeof globalThis !== 'undefined' && (globalThis as any).AudioContext);
    if (!AudioContextClass) {
      throw new Error('Web Audio API is not supported in this environment.');
    }
    sharedAudioCtx = new AudioContextClass();
  }
  const ctx = sharedAudioCtx!;
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

export async function suspendAudioContext(): Promise<void> {
  if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
    try {
      await sharedAudioCtx.suspend();
    } catch {
      // AudioContext might already be suspended or transitioning
    }
  }
}

export async function closeAudioContext(): Promise<void> {
  if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
    try {
      await sharedAudioCtx.close();
    } catch {
      // AudioContext might already be closing
    }
    sharedAudioCtx = null;
  }
}
