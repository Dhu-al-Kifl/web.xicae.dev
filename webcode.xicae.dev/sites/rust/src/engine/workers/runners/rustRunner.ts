/**
 * Real Rust Compiler & Execution Runner (rustc stable, edition 2021).
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

export class RustRunner {
  private controller: AbortController | null = null;

  abort(): void {
    this.controller?.abort();
    this.controller = null;
  }

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    this.controller?.abort();
    const code = request.code;
    if (typeof window === 'undefined' ||
        !window.confirm('Run on Rust Playground?\n\nThis sends your source code to play.rust-lang.org. Leave out secrets and private code.')) {
      const message = 'Cancelled. No code sent.\n';
      onStream?.({ id: request.id, type: 'stderr', chunk: message });
      return { id: request.id, success: false, stdout: '', stderr: message, executionTimeMs: 0 };
    }
    const controller = new AbortController();
    this.controller = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, request.timeoutMs || 30000);
    try {
      const res = await fetch('https://play.rust-lang.org/execute', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'stable',
          mode: 'debug',
          edition: '2021',
          crateType: 'bin',
          tests: false,
          code,
          backtrace: false
        })
      });

      if (!res.ok) {
        throw new Error(`Rust compiler error: HTTP ${res.status}`);
      }

      const data = await res.json();
      const stdout = data.stdout || '';
      const stderr = data.stderr || '';

      if (stdout) onStream?.({ id: request.id, type: 'stdout', chunk: stdout });
      if (stderr) onStream?.({ id: request.id, type: 'stderr', chunk: stderr });

      return {
        id: request.id,
        success: Boolean(data.success),
        stdout,
        stderr,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    } catch (err: any) {
      const reason = timedOut ? 'Rust Playground timed out.'
        : controller.signal.aborted ? 'Execution cancelled.'
        : err instanceof TypeError ? 'Could not reach Rust Playground. Check your connection and try again.'
        : err?.message || String(err);
      const msg = `[Rust Error] ${reason}\n`;
      onStream?.({ id: request.id, type: 'stderr', chunk: msg });
      return {
        id: request.id,
        success: false,
        isTimeout: timedOut,
        stdout: '',
        stderr: msg,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    } finally {
      clearTimeout(timer);
      if (this.controller === controller) this.controller = null;
    }
  }
}

export const rustRunner = new RustRunner();
