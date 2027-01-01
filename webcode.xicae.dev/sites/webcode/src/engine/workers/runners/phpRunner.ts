/**
 * PHP 8.x WebAssembly Execution Runner.
 * Uses php-wasm from jsDelivr CDN.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

export class PhpRunner {
  private phpInstance: any = null;
  private loadPromise: Promise<any> | null = null;
  private aborted = false;

  abort(): void {
    this.aborted = true;
  }

  private async ensurePhp(): Promise<any> {
    if (this.phpInstance) return this.phpInstance;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      const moduleURL = 'https://cdn.jsdelivr.net/npm/php-wasm@0.2.0/PhpWeb.mjs';
      const mod = await import(/* @vite-ignore */ moduleURL);
      const PhpWeb = mod.PhpWeb || mod.default;
      const php = new PhpWeb({ version: '8.3' });
      this.phpInstance = php;
      return php;
    })().catch((err) => {
      this.loadPromise = null;
      throw err;
    });

    return this.loadPromise;
  }

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    let stdout = '';
    let stderr = '';

    try {
      const php = await this.ensurePhp();
      const outChunks: string[] = [];
      const errChunks: string[] = [];

      const onOut = (e: any) => {
        const chunk = (e?.detail || []).join('');
        if (chunk) {
          outChunks.push(chunk);
          onStream?.({ id: request.id, type: 'stdout', chunk });
        }
      };
      const onErr = (e: any) => {
        const chunk = (e?.detail || []).join('');
        if (chunk) {
          errChunks.push(chunk);
          onStream?.({ id: request.id, type: 'stderr', chunk });
        }
      };

      php.addEventListener?.('output', onOut);
      php.addEventListener?.('error', onErr);

      try {
        const code = request.code.trim().startsWith('<?') ? request.code : `<?php\n${request.code}`;
        const exitCode = await php.run(code);
        stdout = outChunks.join('');
        stderr = errChunks.join('');
        return {
          id: request.id,
          success: exitCode === 0,
          stdout,
          stderr,
          executionTimeMs: Math.round(performance.now() - startTime)
        };
      } finally {
        php.removeEventListener?.('output', onOut);
        php.removeEventListener?.('error', onErr);
      }
    } catch (err: any) {
      const msg = `[PHP Error] ${err?.message || String(err)}\n`;
      onStream?.({ id: request.id, type: 'stderr', chunk: msg });
      return {
        id: request.id,
        success: false,
        stdout,
        stderr: msg,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    }
  }
}

export const phpRunner = new PhpRunner();
