/**
 * StdinBridge — Synchronous Standard Input Bridge for Web Workers
 * Employs SharedArrayBuffer & Atomics for interactive CLI input() in WASM runtimes.
 * Falls back to queued line buffers when SharedArrayBuffer is unavailable.
 * Strictly < 170 lines.
 */

export const STDIN_STATE = {
  IDLE: 0,
  WAITING: 1,
  READY: 2,
  ABORT_OR_EOF: 3
} as const;

export class StdinBridge {
  private sharedBuffer: SharedArrayBuffer | null = null;
  private control: Int32Array | null = null;
  private data: Uint8Array | null = null;
  private waitingListeners = new Set<(promptText?: string) => void>();
  private inputQueue: string[] = [];
  private isWaiting: boolean = false;

  constructor() {
    this.initBuffer();
  }

  private initBuffer(): void {
    try {
      if (typeof SharedArrayBuffer !== 'undefined') {
        // 64KB SharedArrayBuffer: 16 bytes header + 65520 bytes payload
        this.sharedBuffer = new SharedArrayBuffer(65536);
        this.control = new Int32Array(this.sharedBuffer, 0, 4);
        this.data = new Uint8Array(this.sharedBuffer, 16, 65520);
        Atomics.store(this.control, 0, STDIN_STATE.IDLE);
      }
    } catch {
      this.sharedBuffer = null;
      this.control = null;
      this.data = null;
    }
  }

  isSupported(): boolean {
    return this.sharedBuffer !== null && typeof Atomics !== 'undefined';
  }

  isCrossoriginIsolated(): boolean {
    return typeof crossOriginIsolated !== 'undefined' ? crossOriginIsolated : false;
  }

  getSharedBuffer(): SharedArrayBuffer | null {
    if (!this.sharedBuffer) {
      this.initBuffer();
    }
    return this.sharedBuffer;
  }

  private drainNextQueuedLine(): boolean {
    if (this.inputQueue.length === 0 || !this.control || !this.data) return false;
    const nextLine = this.inputQueue.shift()!;
    const line = nextLine.endsWith('\n') ? nextLine : nextLine + '\n';
    const encoded = new TextEncoder().encode(line);
    const copyLen = Math.min(encoded.length, this.data.length);
    this.data.set(encoded.subarray(0, copyLen));
    Atomics.store(this.control, 1, copyLen);
    Atomics.store(this.control, 0, STDIN_STATE.READY);
    Atomics.notify(this.control, 0, 1);
    this.isWaiting = false;
    return true;
  }

  notifyWaiting(promptText?: string): void {
    if (this.drainNextQueuedLine()) {
      return;
    }
    this.isWaiting = true;
    this.waitingListeners.forEach((fn) => fn(promptText));
  }

  onWaiting(listener: (promptText?: string) => void): () => void {
    this.waitingListeners.add(listener);
    return () => this.waitingListeners.delete(listener);
  }

  clearListeners(): void {
    this.waitingListeners.clear();
  }

  getIsWaiting(): boolean {
    if (this.control) {
      const state = Atomics.load(this.control, 0);
      return state === STDIN_STATE.WAITING || this.isWaiting;
    }
    return this.isWaiting;
  }

  getControlState(): number | null {
    if (this.control) {
      return Atomics.load(this.control, 0);
    }
    return null;
  }

  sendInput(text: string): boolean {
    const raw = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = raw.endsWith('\n') ? raw.slice(0, -1).split('\n') : raw.split('\n');
    if (lines.length === 0) lines.push('');

    for (let i = 0; i < lines.length; i++) {
      this.inputQueue.push(lines[i] + '\n');
    }

    if (this.control && this.data) {
      const state = Atomics.load(this.control, 0);
      if (state !== STDIN_STATE.READY) {
        this.drainNextQueuedLine();
      }
    }
    return true;
  }

  sendEof(): void {
    this.isWaiting = false;
    if (this.control) {
      Atomics.store(this.control, 0, STDIN_STATE.ABORT_OR_EOF);
      Atomics.notify(this.control, 0, 1);
    }
  }

  abort(): void {
    this.isWaiting = false;
    if (this.control) {
      Atomics.store(this.control, 0, STDIN_STATE.ABORT_OR_EOF);
      Atomics.notify(this.control, 0, 1);
    }
    this.inputQueue = [];
  }

  reset(): void {
    this.isWaiting = false;
    if (this.control) {
      Atomics.store(this.control, 0, STDIN_STATE.IDLE);
    }
    this.inputQueue = [];
  }

  queueInput(text: string): void {
    const raw = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const trimmed = raw.endsWith('\n') ? raw.slice(0, -1) : raw;
    if (trimmed.length > 0) {
      trimmed.split('\n').forEach((l) => this.inputQueue.push(l + '\n'));
    }
    if (this.isWaiting && this.control && this.data) {
      const state = Atomics.load(this.control, 0);
      if (state === STDIN_STATE.WAITING) {
        this.drainNextQueuedLine();
      }
    }
  }

  popQueuedLine(): string | null {
    return this.inputQueue.shift() || null;
  }

  getQueueLength(): number {
    return this.inputQueue.length;
  }

  getQueuedLines(): string[] {
    return [...this.inputQueue];
  }
}

export const stdinBridge = new StdinBridge();
