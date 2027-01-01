/**
 * Go WebAssembly Execution Runner.
 * Executes Go programs in-browser using real Yaegi Go WebAssembly engine.
 * Supports goroutines, channels, generics, structs, standard library, and streaming stdout.
 * Uses immutable Cloudflare jsDelivr CDN streaming (bypasses Cloudflare Pages 25MB limit).
 * Strictly < 150 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

export class GoRunner {
  private isLoaded: boolean = false;
  private loadPromise: Promise<void> | null = null;

  private async ensureEngine(onStream?: (chunk: StreamChunk) => void, id?: string): Promise<void> {
    if (this.isLoaded && typeof window !== 'undefined' && (window as any).yaegi) return;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      if (typeof (window as any).Go === 'undefined') {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://cdn.jsdelivr.net/npm/yaegi-wasm@1.0.2/src/wasm_exec.js';
          s.onload = () => resolve(true);
          s.onerror = () => {
            // Local fallback
            const s2 = document.createElement('script');
            s2.src = '/yaegi/wasm_exec.js';
            s2.onload = () => resolve(true);
            s2.onerror = reject;
            document.head.appendChild(s2);
          };
          document.head.appendChild(s);
        });
      }

      const go = new (window as any).Go();
      let resp: Response;
      try {
        resp = await fetch('https://cdn.jsdelivr.net/npm/yaegi-wasm@1.0.2/src/yaegi-browser.wasm');
      } catch {
        resp = await fetch('/yaegi/yaegi-browser.wasm');
      }

      if (!resp.ok) {
        throw new Error(`Failed to load yaegi-browser.wasm: HTTP ${resp.status}`);
      }

      const result = await WebAssembly.instantiateStreaming(resp, go.importObject);
      go.run(result.instance);
      this.isLoaded = true;
    })().catch((err) => { this.loadPromise = null; throw err; });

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
      if (typeof window === 'undefined') {
        return {
          id: request.id,
          success: false,
          stdout: '',
          stderr: 'Go WASM runtime requires browser environment.\n',
          executionTimeMs: 0
        };
      }

      await this.ensureEngine(onStream, request.id);

      const yaegi = (window as any).yaegi;
      if (!yaegi || typeof yaegi.eval !== 'function') {
        throw new Error('Yaegi WASM module not initialized');
      }

      yaegi.reset();

      // Hook into wasm_exec fs.writeSync to capture streaming stdout
      const fs = (window as any).fs;
      const originalWrite = fs?.writeSync;
      const decoder = new TextDecoder();
      let res;
      try {
        if (fs) {
          fs.writeSync = (fd: number, buf: Uint8Array) => {
            const text = decoder.decode(buf);
            if (fd === 2) stderr += text;
            else stdout += text;
            onStream?.({ id: request.id, type: fd === 2 ? 'stderr' : 'stdout', chunk: text });
            return buf.length;
          };
        }
        res = yaegi.eval(request.code);
      } finally {
        if (fs) fs.writeSync = originalWrite;
      }

      if (res && res.error) {
        stderr = res.error + '\n';
        onStream?.({ id: request.id, type: 'stderr', chunk: stderr });
        return {
          id: request.id,
          success: false,
          stdout,
          stderr,
          executionTimeMs: Math.round(performance.now() - startTime)
        };
      }

      if (!stdout && !stderr) {
        onStream?.({ id: request.id, type: 'status', chunk: 'Process exited with code 0.\n' });
      }
      return {
        id: request.id,
        success: true,
        stdout,
        stderr,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    } catch (err: any) {
      stderr = `Go WASM Error: ${err.message || String(err)}\n`;
      onStream?.({ id: request.id, type: 'stderr', chunk: stderr });
      return {
        id: request.id,
        success: false,
        stdout,
        stderr,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    }
  }

  abort(): void {
    if (typeof window !== 'undefined' && (window as any).yaegi) {
      try {
        (window as any).yaegi.reset();
      } catch {}
    }
  }
}

export const goRunner = new GoRunner();
