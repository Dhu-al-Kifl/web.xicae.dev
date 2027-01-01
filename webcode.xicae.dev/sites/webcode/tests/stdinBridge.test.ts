import { describe, it, expect, beforeEach } from 'vitest';
import { StdinBridge, STDIN_STATE } from '../src/engine/workers/stdinBridge';

describe('StdinBridge', () => {
  let bridge: StdinBridge;

  beforeEach(() => {
    bridge = new StdinBridge();
  });

  it('initializes in IDLE state', () => {
    expect(bridge.getIsWaiting()).toBe(false);
    expect(bridge.getControlState()).toBe(STDIN_STATE.IDLE);
  });

  it('notifies waiting listeners when input is requested', () => {
    let notified = false;
    let promptMsg: string | undefined;

    const unsubscribe = bridge.onWaiting((prompt) => {
      notified = true;
      promptMsg = prompt;
    });

    bridge.notifyWaiting('Enter name: ');
    expect(notified).toBe(true);
    expect(promptMsg).toBe('Enter name: ');
    expect(bridge.getIsWaiting()).toBe(true);

    unsubscribe();
    bridge.notifyWaiting('Second: ');
  });

  it('enqueues and pops input lines correctly without trailing empty artifacts', () => {
    bridge.queueInput('Alice\nBob\nCharlie\n');
    expect(bridge.popQueuedLine()).toBe('Alice\n');
    expect(bridge.popQueuedLine()).toBe('Bob\n');
    expect(bridge.popQueuedLine()).toBe('Charlie\n');
    expect(bridge.popQueuedLine()).toBeNull();
  });

  it('handles sendInput with SharedArrayBuffer and writes to control and data buffers', () => {
    const sab = bridge.getSharedBuffer();
    if (sab && typeof Atomics !== 'undefined') {
      const control = new Int32Array(sab, 0, 4);
      const data = new Uint8Array(sab, 16, 65520);

      bridge.sendInput('Hello 🚀\n');

      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
      const len = Atomics.load(control, 1);
      expect(len).toBeGreaterThan(0);
      const text = new TextDecoder().decode(data.subarray(0, len));
      expect(text).toBe('Hello 🚀\n');
    }
  });

  it('handles multi-line input in sendInput: first line direct, subsequent lines queued', () => {
    const sab = bridge.getSharedBuffer();
    if (sab && typeof Atomics !== 'undefined') {
      const control = new Int32Array(sab, 0, 4);
      const data = new Uint8Array(sab, 16, 65520);

      bridge.sendInput('First\nSecond\nThird\n');

      // First line should be in buffer
      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
      const len1 = Atomics.load(control, 1);
      const text1 = new TextDecoder().decode(data.subarray(0, len1));
      expect(text1).toBe('First\n');

      // Worker simulates reading first line and resetting to IDLE
      Atomics.store(control, 0, STDIN_STATE.IDLE);

      // Now notifyWaiting is called for next input prompt: should automatically drain 'Second\n'
      bridge.notifyWaiting('Next prompt: ');
      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
      const len2 = Atomics.load(control, 1);
      const text2 = new TextDecoder().decode(data.subarray(0, len2));
      expect(text2).toBe('Second\n');

      // Worker simulates reading second line
      Atomics.store(control, 0, STDIN_STATE.IDLE);

      // notifyWaiting called for third prompt: should automatically drain 'Third\n'
      bridge.notifyWaiting('Third prompt: ');
      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
      const len3 = Atomics.load(control, 1);
      const text3 = new TextDecoder().decode(data.subarray(0, len3));
      expect(text3).toBe('Third\n');
    }
  });

  it('handles continuous prompt loops (while True: x = input(...)) with Atomics seamlessly', () => {
    const sab = bridge.getSharedBuffer();
    if (sab && typeof Atomics !== 'undefined') {
      const control = new Int32Array(sab, 0, 4);
      const data = new Uint8Array(sab, 16, 65520);

      // Simulate 5 continuous prompt loop cycles
      for (let i = 1; i <= 5; i++) {
        // Worker indicates it is waiting
        Atomics.store(control, 0, STDIN_STATE.WAITING);
        bridge.notifyWaiting(`Prompt ${i}: `);

        // Main thread inputs line
        bridge.sendInput(`val_${i}\n`);

        // Worker reads data
        expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
        const len = Atomics.load(control, 1);
        const text = new TextDecoder().decode(data.subarray(0, len));
        expect(text).toBe(`val_${i}\n`);

        // Worker resets to IDLE before next loop turn
        Atomics.store(control, 0, STDIN_STATE.IDLE);
      }
    }
  });

  it('gracefully falls back when SharedArrayBuffer is unavailable (non-isolated environments)', () => {
    // Instantiate a bridge and simulate environment without SharedArrayBuffer
    const fallbackBridge = new StdinBridge();
    (fallbackBridge as any).control = null;
    (fallbackBridge as any).data = null;
    (fallbackBridge as any).sharedBuffer = null;

    expect(fallbackBridge.isSupported()).toBe(false);

    // Queue lines in fallback mode
    fallbackBridge.queueInput('fallback_1\nfallback_2\n');
    expect(fallbackBridge.getQueueLength()).toBe(2);

    expect(fallbackBridge.popQueuedLine()).toBe('fallback_1\n');
    expect(fallbackBridge.popQueuedLine()).toBe('fallback_2\n');
    expect(fallbackBridge.popQueuedLine()).toBeNull(); // Clean EOF signal
  });

  it('queueInput automatically drains when worker is in WAITING state', () => {
    const sab = bridge.getSharedBuffer();
    if (sab && typeof Atomics !== 'undefined') {
      const control = new Int32Array(sab, 0, 4);
      const data = new Uint8Array(sab, 16, 65520);

      Atomics.store(control, 0, STDIN_STATE.WAITING);
      (bridge as any).isWaiting = true;

      bridge.queueInput('DirectLine\n');

      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.READY);
      const len = Atomics.load(control, 1);
      const text = new TextDecoder().decode(data.subarray(0, len));
      expect(text).toBe('DirectLine\n');
    }
  });

  it('handles sendEof and sets control buffer to ABORT_OR_EOF', () => {
    const sab = bridge.getSharedBuffer();
    if (sab && typeof Atomics !== 'undefined') {
      const control = new Int32Array(sab, 0, 4);
      bridge.sendEof();
      expect(Atomics.load(control, 0)).toBe(STDIN_STATE.ABORT_OR_EOF);
    }
  });

  it('clears input queue on abort and reset', () => {
    bridge.queueInput('Line1\nLine2');
    bridge.abort();
    expect(bridge.popQueuedLine()).toBeNull();
    expect(bridge.getIsWaiting()).toBe(false);

    bridge.queueInput('Line3');
    bridge.reset();
    expect(bridge.popQueuedLine()).toBeNull();
  });
});
