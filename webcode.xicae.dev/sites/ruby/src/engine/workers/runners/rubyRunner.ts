/**
 * Ruby 3.3 WebAssembly Isolated Worker Runner.
 * Executes Ruby in browser using @ruby/wasm-wasi WebAssembly engine with CacheStorage caching,
 * and fallback to local evaluation.
 * Strictly < 240 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';
import { runRubyFallback } from './rubyFallback';

export class RubyRunner {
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

        var rubyVM = null;

        async function initRuby() {
          if (rubyVM) return rubyVM;
          importScripts('https://cdn.jsdelivr.net/npm/@ruby/wasm-wasi@2.6.2/dist/browser.umd.js');
          var rw = self['ruby-wasm-wasi'] || self.rubyWasm || self.rubyWasmModule || (typeof rubyWasm !== 'undefined' ? rubyWasm : null);
          if (!rw) throw new Error('Ruby WASM runtime global not found');
          var fetchPromise = fetch('https://cdn.jsdelivr.net/npm/@ruby/3.3-wasm-wasi@2.6.2/dist/ruby.wasm');
          var timeoutPromise = new Promise(function(_, reject) {
            setTimeout(function() { reject(new Error('WASM fetch timeout')); }, 30000);
          });
          var response = await Promise.race([fetchPromise, timeoutPromise]);
          if (!response.ok) throw new Error('Failed to fetch ruby.wasm binary (' + response.status + ')');
          var buffer = await response.arrayBuffer();
          var module = await WebAssembly.compile(buffer);
          rubyVM = (await rw.DefaultRubyVM(module)).vm;
          return rubyVM;
        }

        self.onmessage = async function(e) {
          var code = e.data.code;
          var files = e.data.files || [];
          var vm = null;
          try {
            vm = await initRuby();
          } catch(initErr) {
            self.postMessage({ type: 'fallback', reason: initErr.message || String(initErr) });
            return;
          }

          try {
            vm.eval("require 'stringio'; $stdout = StringIO.new; $stderr = StringIO.new");
            for (var f = 0; f < files.length; f++) {
              var fn = files[f].name.replace(/^(\\.\\/|\\/)/, '');
              if (fn.endsWith('.rb')) {
                try {
                  vm.eval("File.write('" + fn + "', " + JSON.stringify(files[f].content) + ") rescue nil");
                } catch(fErr) {}
              }
            }
            try {
              vm.eval(code);
            } catch(execErr) {
              vm.eval("$stderr.puts " + JSON.stringify(execErr.message || String(execErr)));
            }

            var stdoutStr = vm.eval("$stdout.string").toString();
            var stderrStr = vm.eval("$stderr.string").toString();

            if (stdoutStr) self.postMessage({ type: 'stdout', chunk: stdoutStr });
            if (stderrStr) self.postMessage({ type: 'stderr', chunk: stderrStr });
            self.postMessage({ type: 'complete', success: !stderrStr });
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
          const emuOut = runRubyFallback(request.code, request.files);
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
            stderr: `Ruby Error: ${fErr.message}\n`,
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

export const rubyRunner = new RubyRunner();
