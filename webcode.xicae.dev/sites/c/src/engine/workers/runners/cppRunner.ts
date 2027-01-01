import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

// Keep both compilation and synchronous WASM execution off the UI thread.
export class CppRunner {
  private cancel?: () => void;

  constructor(private readonly createWorker = () =>
    new Worker(new URL('./cpp.worker.ts', import.meta.url), { type: 'module' })) {}

  abort(): void {
    this.cancel?.();
  }

  execute(request: ExecutionRequest, onStream?: (chunk: StreamChunk) => void): Promise<ExecutionResponse> {
    this.abort();
    const start = performance.now();
    return new Promise(resolve => {
      let worker: Worker | undefined;
      let settled = false;
      const timer = setTimeout(() => fail('C/C++ time limit exceeded.', true), request.timeoutMs || 30000);
      const finish = (result: ExecutionResponse) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.cancel = undefined;
        worker?.terminate();
        resolve({ ...result, executionTimeMs: Math.round(performance.now() - start) });
      };
      const fail = (stderr: string, isTimeout = false) => {
        finish({ id: request.id, success: false, stdout: '', stderr, isTimeout, executionTimeMs: 0 });
      };
      this.cancel = () => fail('C/C++ execution cancelled.');
      try {
        worker = this.createWorker();
        worker.onmessage = ({ data }) => {
          if (settled) return;
          if (data.chunk) onStream?.(data.chunk);
          else if (data.result) finish(data.result);
        };
        worker.onerror = event => fail(event.message || 'C/C++ worker failed to load.');
        worker.onmessageerror = () => fail('Could not read the C/C++ worker response.');
        worker.postMessage(request);
      } catch (error) {
        fail(String(error));
      }
    });
  }
}

export const cppRunner = new CppRunner();
