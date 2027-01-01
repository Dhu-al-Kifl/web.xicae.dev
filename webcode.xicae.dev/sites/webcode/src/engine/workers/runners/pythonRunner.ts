/**
 * Python Runner for Pyodide WebAssembly (Python 3.12).
 * Handles isolated Web Worker execution, code streaming, micropip commands,
 * interactive stdin via StdinBridge, and instant hard-kill cancellation.
 * Strictly < 250 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';
import { PYODIDE_WORKER_SCRIPT } from '../pyodideWorkerScript';
import { stdinBridge } from '../stdinBridge';
import { vfs } from '../../state/vfs';

export class PythonRunner {
  private worker: Worker | null = null;
  private workerUrl: string | null = null;
  private isReady: boolean = false;
  private activeResolver: ((res: ExecutionResponse) => void) | null = null;
  private activeId: string | null = null;
  private activeStartTime: number = 0;
  private activeStdout: string = '';
  private activeTimer: any = null;

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    const timeout = this.isReady ? (request.timeoutMs || 25000) : 60000;

    stdinBridge.reset();
    if (request.stdin) {
      stdinBridge.queueInput(request.stdin);
    }

    return this.runWorkerTask(
      {
        type: 'run',
        code: request.code,
        files: request.files,
        stdin: request.stdin,
        sharedBuffer: stdinBridge.getSharedBuffer()
      },
      request.id,
      timeout,
      startTime,
      onStream
    );
  }

  async executePip(
    command: string,
    packages: string[],
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    const cmd = (command || 'help').toLowerCase();

    if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
      const help = '\nUsage:\n  pip install <packages...>\n  pip list\n\nExamples:\n  pip install pandas numpy scipy matplotlib sympy\n  pip list\n';
      onStream?.({ id: 'pip', type: 'stdout', chunk: help });
      return { id: 'pip', success: true, stdout: help, stderr: '', executionTimeMs: Math.round(performance.now() - startTime) };
    }

    if (cmd === 'install' && (!packages || packages.length === 0)) {
      const err = 'ERROR: You must give at least one requirement to install (e.g. pip install pandas)\n';
      onStream?.({ id: 'pip', type: 'stderr', chunk: err });
      return { id: 'pip', success: false, stdout: '', stderr: err, executionTimeMs: Math.round(performance.now() - startTime) };
    }

    return this.runWorkerTask(
      { type: 'pip', command: cmd, packages },
      'pip',
      60000,
      startTime,
      onStream
    );
  }

  private runWorkerTask(
    payload: any,
    id: string,
    timeout: number,
    startTime: number,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    return new Promise((resolve) => {
      this.activeResolver = resolve;
      this.activeId = id;
      this.activeStartTime = startTime;
      this.activeStdout = '';

      const worker = this.getWorker();
      if (!worker) {
        resolve({
          id,
          success: false,
          stdout: '',
          stderr: '[WebCode] Worker execution is unavailable in this environment.\n',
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
          this.activeResolver = null;
          resolve({
            id,
            success: false,
            stdout,
            stderr: `\n[WebCode] Execution timeout exceeded (${timeout / 1000}s).`,
            executionTimeMs: Math.round(performance.now() - startTime),
            isTimeout: true
          });
          setTimeout(() => this.warmup(), 30);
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
        if (!d) return;
        if (d.type === 'stdout') {
          stdout += d.chunk;
          this.activeStdout = stdout;
          onStream?.({ id, type: 'stdout', chunk: d.chunk });
        } else if (d.type === 'stderr') {
          stderr += d.chunk;
          onStream?.({ id, type: 'stderr', chunk: d.chunk });
        } else if (d.type === 'stdin-waiting') {
          stdinBridge.notifyWaiting(d.prompt);
          onStream?.({ id, type: 'status', chunk: '[stdin-waiting]' });
        } else if (d.type === 'ready') {
          this.isReady = true;
        } else if (d.type === 'complete') {
          if (d.updatedFiles && Array.isArray(d.updatedFiles)) {
            for (const uf of d.updatedFiles) {
              try {
                const existing = vfs.getFiles().find(f => f.name === uf.name || f.id === uf.name);
                if (existing) {
                  vfs.updateFileContent(existing.id, uf.content);
                } else {
                  vfs.createFile(uf.name, undefined, uf.content, false);
                }
              } catch {}
            }
          }
          if (!isDone) {
            isDone = true;
            cleanup();
            this.isReady = true;
            resolve({ id, success: d.success, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) });
          }
        }
      };

      const errHandler = (err: ErrorEvent) => {
        if (!isDone) {
          isDone = true;
          cleanup();
          let cleanErr = err.message || 'Worker execution failed';
          if (cleanErr.includes('pyodide') || cleanErr.includes('importScripts') || cleanErr.includes('failed to load')) {
            cleanErr = `[Python Error] Could not initialize isolated Python 3.12 sandbox (connection interrupted).`;
          }
          resolve({ id, success: false, stdout, stderr: cleanErr, executionTimeMs: Math.round(performance.now() - startTime) });
          setTimeout(() => this.warmup(), 30);
        }
      };

      worker.addEventListener('message', msgHandler);
      worker.addEventListener('error', errHandler);
      worker.postMessage(payload);
    });
  }

  private getWorker(): Worker | null {
    if (typeof Worker === 'undefined') return null;
    if (this.worker) return this.worker;
    const blob = new Blob([PYODIDE_WORKER_SCRIPT], { type: 'application/javascript' });
    this.workerUrl = URL.createObjectURL(blob);
    this.worker = new Worker(this.workerUrl, { type: 'module' });

    this.worker.addEventListener('message', (e) => {
      if (e.data?.type === 'ready') {
        this.isReady = true;
      }
    });

    return this.worker;
  }

  warmup(): void {
    if (typeof Worker === 'undefined') return;
    if (!this.worker) {
      const w = this.getWorker();
      if (w) {
        w.postMessage({
          type: 'warmup',
          sharedBuffer: stdinBridge.getSharedBuffer()
        });
      }
    }
  }

  abort(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    stdinBridge.abort();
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
        stderr: '\n[WebCode] Execution terminated (Stop ■).\n',
        executionTimeMs: duration
      });
      setTimeout(() => this.warmup(), 30);
      return;
    }
    this.terminate();
    setTimeout(() => this.warmup(), 30);
  }

  terminate(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    stdinBridge.abort();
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

export const pythonRunner = new PythonRunner();
