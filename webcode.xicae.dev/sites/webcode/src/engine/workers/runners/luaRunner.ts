/**
 * Lua 5.4 WebAssembly Isolated Worker Runner.
 * Executes Lua 5.4 in browser via Wasmoon WASM engine with streaming I/O,
 * and direct fallback to local evaluation when offline.
 * Supports hard-kill abort for infinite loops.
 * Strictly < 230 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';
import { runLuaFallback } from './luaFallback';

export class LuaRunner {
  private activeWorker: Worker | null = null;
  private activeWorkerUrl: string | null = null;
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
    const timeout = request.timeoutMs || 15000;

    return new Promise((resolve) => {
      this.activeResolver = resolve;
      this.activeId = request.id;
      this.activeStartTime = startTime;
      this.activeStdout = '';

      const workerCode = `
        if (typeof caches !== 'undefined') {
          var _origFetch = self.fetch.bind(self);
          self.fetch = async function(resource, init) {
            try {
              var cache = await caches.open('webcode-wasm-v1');
              var cached = await cache.match(resource);
              if (cached) return cached;
              var res = await _origFetch(resource, init);
              if (res && res.ok) {
                try {
                  var c2 = await caches.open('webcode-wasm-v1');
                  await c2.put(resource, res.clone());
                } catch(putErr) {}
              }
              return res;
            } catch(fetchErr) {
              try {
                var c3 = await caches.open('webcode-wasm-v1');
                var m = await c3.match(resource);
                if (m) return m;
              } catch(cErr) {}
              throw fetchErr;
            }
          };
        }

        var luaEngine = null;

        async function initLua() {
          if (luaEngine) return luaEngine;
          importScripts('https://cdn.jsdelivr.net/npm/wasmoon@1.16.0/dist/index.js');
          var factory = new wasmoon.LuaFactory();
          var engine = await factory.createEngine();
          engine.global.set('print', function() {
            var args = Array.from(arguments).map(function(a) {
              if (typeof a === 'object' && a !== null) {
                try { return JSON.stringify(a); } catch(e) { return String(a); }
              }
              return String(a);
            }).join('\\t') + '\\n';
            self.postMessage({ type: 'stdout', chunk: args });
          });
          engine.global.set('__ide_write', function() {
            var str = Array.from(arguments).map(String).join('');
            self.postMessage({ type: 'stdout', chunk: str });
          });
          await engine.doString('io = io or {}; io.write = function(...) __ide_write(...) end');

          luaEngine = engine;
          return luaEngine;
        }

        self.onmessage = async function(e) {
          var code = e.data.code;
          var files = e.data.files || [];
          var engine = null;
          try {
            engine = await initLua();
          } catch(initErr) {
            self.postMessage({ type: 'fallback', reason: initErr.message || String(initErr) });
            return;
          }

          try {
            for (var f = 0; f < files.length; f++) {
              var rawName = files[f].name;
              var fn = rawName.replace(/^(\\.\\/|\\/)/, '');
              if (fn.endsWith('.lua')) {
                var mod = fn.slice(0, -4).replace(/\\//g, '.');
                var base = fn.slice(0, -4);
                try {
                  engine.global.set('__mod_src', files[f].content);
                  await engine.doString('local loaded = assert(load(__mod_src, "' + fn + '")); ' +
                    'package.preload["' + mod + '"] = loaded; ' +
                    'package.preload["' + base + '"] = loaded; ' +
                    'package.preload["./' + base + '"] = loaded; ' +
                    'package.preload["' + fn + '"] = loaded');
                } catch(mErr) {}
              }
            }

            await engine.doString(code);
            self.postMessage({ type: 'complete', success: true });
          } catch(err) {
            self.postMessage({ type: 'stderr', chunk: (err.message || String(err)) + '\\n' });
            self.postMessage({ type: 'complete', success: false });
          }
        };
      `;

      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);
      this.activeWorker = worker;
      this.activeWorkerUrl = workerUrl;

      let stdout = '';
      let stderr = '';
      let isDone = false;

      const cleanup = () => {
        if (this.activeTimer) {
          clearTimeout(this.activeTimer);
          this.activeTimer = null;
        }
        if (this.activeWorker === worker) this.activeWorker = null;
        this.activeResolver = null;
        this.activeId = null;
        try { worker.terminate(); } catch {}
        if (this.activeWorkerUrl) {
          try { URL.revokeObjectURL(this.activeWorkerUrl); } catch {}
          this.activeWorkerUrl = null;
        }
      };

      const executeFallback = () => {
        onStream?.({ id: request.id, type: 'status', chunk: 'Full runtime unavailable. Using limited offline evaluator.\n' });
        try {
          const emuOut = runLuaFallback(request.code, request.files);
          onStream?.({ id: request.id, type: 'stdout', chunk: emuOut });
          resolve({
            id: request.id,
            success: true,
            stdout: emuOut,
            stderr: '',
            executionTimeMs: Math.round(performance.now() - startTime)
          });
        } catch (fErr: any) {
          resolve({
            id: request.id,
            success: false,
            stdout: '',
            stderr: `Lua Error: ${fErr.message}\n`,
            executionTimeMs: Math.round(performance.now() - startTime)
          });
        }
      };

      this.activeTimer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          cleanup();
          resolve({ id: request.id, success: false, isTimeout: true, stdout,
            stderr: 'Runtime time limit exceeded.', executionTimeMs: Math.round(performance.now() - startTime) });
        }
      }, timeout);

      worker.onmessage = (e) => {
        const d = e.data;
        if (d.type === 'fallback') {
          if (!isDone) {
            isDone = true;
            cleanup();
            executeFallback();
          }
        } else if (d.type === 'stdout') {
          stdout += d.chunk;
          this.activeStdout = stdout;
          onStream?.({ id: request.id, type: 'stdout', chunk: d.chunk });
        } else if (d.type === 'stderr') {
          stderr += d.chunk;
          onStream?.({ id: request.id, type: 'stderr', chunk: d.chunk });
        } else if (d.type === 'complete' && !isDone) {
          isDone = true;
          cleanup();
          resolve({
            id: request.id,
            success: d.success,
            stdout,
            stderr,
            executionTimeMs: Math.round(performance.now() - startTime)
          });
        }
      };

      worker.onerror = () => {
        if (!isDone) {
          isDone = true;
          cleanup();
          executeFallback();
        }
      };

      worker.postMessage({ code: request.code, files: request.files });
    });
  }

  abort(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.activeWorkerUrl) {
      try { URL.revokeObjectURL(this.activeWorkerUrl); } catch {}
      this.activeWorkerUrl = null;
    }
    if (this.activeWorker) {
      const resolver = this.activeResolver;
      const id = this.activeId || 'aborted';
      const duration = Math.round(performance.now() - this.activeStartTime);
      try { this.activeWorker.terminate(); } catch {}
      this.activeWorker = null;
      this.activeResolver = null;
      this.activeId = null;
      resolver?.({
        id,
        success: false,
        stdout: this.activeStdout,
        stderr: '\n[WebCode] Execution terminated (Stop ■).\n',
        executionTimeMs: duration
      });
    }
  }
}

export const luaRunner = new LuaRunner();
