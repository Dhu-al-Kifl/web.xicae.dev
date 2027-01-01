/**
 * SQLite 3 WASM Runner (sql.js).
 * Persistent in-memory database execution with ASCII tabular output.
 * Adheres to < 160 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';
import { SQLITE_WORKER_SCRIPT } from '../sqliteWorkerScript';

export class SqliteRunner {
  private worker: Worker | null = null;
  private workerUrl: string | null = null;
  private isReady: boolean = false;
  private activeTimer: any = null;
  private activeResolver: ((res: ExecutionResponse) => void) | null = null;
  private activeId: string | null = null;
  private activeStartTime: number = 0;
  private activeStdout: string = '';

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    const timeout = request.timeoutMs || 20000;

    return new Promise((resolve) => {
      this.activeResolver = resolve;
      this.activeId = request.id;
      this.activeStartTime = startTime;
      this.activeStdout = '';

      const worker = this.getWorker();
      if (!worker) {
        resolve({
          id: request.id,
          success: false,
          stdout: '',
          stderr: '[WebCode] SQLite worker is unavailable in this environment.\n',
          executionTimeMs: 0
        });
        return;
      }

      let stdout = '';
      let stderr = '';
      let isDone = false;

      this.activeTimer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          this.terminate();
          resolve({
            id: request.id,
            success: false,
            stdout,
            stderr: `\n[WebCode] SQLite execution timeout exceeded (${timeout / 1000}s).`,
            executionTimeMs: Math.round(performance.now() - startTime),
            isTimeout: true
          });
        }
      }, timeout);

      const cleanup = () => {
        if (this.activeTimer) {
          clearTimeout(this.activeTimer);
          this.activeTimer = null;
        }
        worker.removeEventListener('message', msgHandler);
        worker.removeEventListener('error', errHandler);
        this.activeResolver = null;
        this.activeId = null;
      };

      const msgHandler = (e: MessageEvent) => {
        const d = e.data;
        if (d.type === 'stdout') {
          stdout += d.chunk;
          this.activeStdout = stdout;
          onStream?.({ id: request.id, type: 'stdout', chunk: d.chunk });
        } else if (d.type === 'stderr') {
          stderr += d.chunk;
          onStream?.({ id: request.id, type: 'stderr', chunk: d.chunk });
        } else if (d.type === 'ready') {
          this.isReady = true;
        } else if (d.type === 'complete' && !isDone) {
          isDone = true;
          cleanup();
          this.isReady = true;
          resolve({ id: request.id, success: d.success, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) });
        }
      };

      const errHandler = (err: ErrorEvent) => {
        if (!isDone) {
          isDone = true;
          cleanup();
          resolve({ id: request.id, success: false, stdout, stderr: `SQLite Error: ${err.message}`, executionTimeMs: Math.round(performance.now() - startTime) });
        }
      };

      worker.addEventListener('message', msgHandler);
      worker.addEventListener('error', errHandler);
      worker.postMessage({ type: 'execute', code: request.code, files: request.files, resetDb: request.resetDb });
    });
  }

  abort(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.activeResolver && this.activeId) {
      const resolver = this.activeResolver;
      const id = this.activeId;
      const duration = Math.round(performance.now() - this.activeStartTime);
      this.activeResolver = null;
      this.activeId = null;
      this.terminate();
      resolver({
        id,
        success: false,
        stdout: this.activeStdout,
        stderr: '\n[WebCode] SQLite query terminated (Stop ■).\n',
        executionTimeMs: duration
      });
      return;
    }
    this.terminate();
  }

  async resetDatabase(): Promise<void> {
    if (this.worker) this.worker.postMessage({ type: 'reset' });
  }

  warmup(): void {
    if (typeof Worker === 'undefined') return;
    if (!this.worker) {
      const w = this.getWorker();
      if (w) w.postMessage({ type: 'init' });
    }
  }

  private getWorker(): Worker | null {
    if (typeof Worker === 'undefined') return null;
    if (this.worker) return this.worker;
    const blob = new Blob([SQLITE_WORKER_SCRIPT], { type: 'application/javascript' });
    this.workerUrl = URL.createObjectURL(blob);
    this.worker = new Worker(this.workerUrl);
    return this.worker;
  }

  terminate(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.worker) {
      try { this.worker.terminate(); } catch {}
      this.worker = null;
      this.isReady = false;
    }
    if (this.workerUrl) {
      try { URL.revokeObjectURL(this.workerUrl); } catch {}
      this.workerUrl = null;
    }
  }
}

export const sqliteRunner = new SqliteRunner();
