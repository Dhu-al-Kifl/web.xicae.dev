/**
 * JavaScript / TypeScript Isolated Web Worker Runner.
 * Executes code in clean worker scopes with custom console capture,
 * local VFS multi-file imports via Blob URLs, dynamic ESM npm imports via esm.sh,
 * offline-first Sucrase transpilation, and hard-kill execution cancellation for infinite loops.
 * Strictly < 260 lines rule.
 */
import { transform } from 'sucrase';
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

function transpileSource(code: string, language: string): string {
  try {
    if (language === 'typescript' || language === 'ts') {
      return transform(code, { transforms: ['typescript', 'imports'] }).code;
    }
    if (/\bimport\s+[^;]+from|\bexport\s+/g.test(code)) {
      return transform(code, { transforms: ['imports'] }).code;
    }
  } catch {
    return code;
  }
  return code;
}

export class JsRunner {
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
    const timeout = request.timeoutMs || 10000;
    const transpiledMainCode = transpileSource(request.code, request.language);

    const preparedFiles = (request.files || []).map((f) => {
      const isTs = f.name.endsWith('.ts') || f.languageId === 'typescript';
      return {
        ...f,
        content: isTs || /\bimport\s+[^;]+from|\bexport\s+/g.test(f.content)
          ? transpileSource(f.content, isTs ? 'typescript' : 'javascript')
          : f.content
      };
    });

    return new Promise((resolve) => {
      this.activeResolver = resolve;
      this.activeId = request.id;
      this.activeStartTime = startTime;
      this.activeStdout = '';

      const workerCode = `
        self.onmessage = async function(e) {
          var files = e.data.files || [];
          var codeToRun = e.data.code;

          function formatArg(a) {
            if (typeof a === 'object' && a !== null) {
              try { return JSON.stringify(a, null, 2); } catch(err) { return String(a); }
            }
            return String(a);
          }

          var customConsole = {
            log: function() { self.postMessage({ type: 'stdout', chunk: Array.from(arguments).map(formatArg).join(' ') + '\\n' }); },
            info: function() { self.postMessage({ type: 'stdout', chunk: Array.from(arguments).map(formatArg).join(' ') + '\\n' }); },
            warn: function() { self.postMessage({ type: 'stdout', chunk: '[WARN] ' + Array.from(arguments).map(formatArg).join(' ') + '\\n' }); },
            error: function() { self.postMessage({ type: 'stderr', chunk: Array.from(arguments).map(formatArg).join(' ') + '\\n' }); },
            table: function(data) {
              try { self.postMessage({ type: 'stdout', chunk: JSON.stringify(data, null, 2) + '\\n' }); }
              catch(err) { self.postMessage({ type: 'stdout', chunk: String(data) + '\\n' }); }
            }
          };

          function stripSlash(p) {
            if (!p || typeof p !== 'string') return '';
            var s = p;
            if (s.indexOf('./') === 0) s = s.substring(2);
            if (s.indexOf('/') === 0) s = s.substring(1);
            return s;
          }

          var moduleCache = Object.create(null);
          var entry = e.data.filename || 'main.js';
          var byPath = new Map(files.map(function(file) {return [stripSlash(file.name),file];}));
          function resolvePath(path, importer) {
            var parts = path.startsWith('.') ? stripSlash(importer).split('/').slice(0,-1) : [];
            for (var segment of path.split('/')) {
              if (!segment || segment === '.') continue;
              if (segment === '..') {
                if (!parts.length) throw new Error('Import outside project: ' + path);
                parts.pop();
              } else parts.push(segment);
            }
            return parts.join('/');
          }
          var syncRequire = function(pkgOrPath, importer) {
            var cleanPath = resolvePath(pkgOrPath, importer || entry);
            var localFile;
            for (var suffix of ['', '.js', '.ts', '.json', '/index.js', '/index.ts', '/index.json']) {
              localFile = byPath.get(cleanPath + suffix);
              if (localFile) break;
            }
            if (localFile) {
              if (localFile.name.endsWith('.json')) {
                try { return JSON.parse(localFile.content); } catch(e) { return {}; }
              }
              if (moduleCache[localFile.name]) {
                return moduleCache[localFile.name].exports;
              }
              var mod = { exports: {} };
              moduleCache[localFile.name] = mod;
              try {
                var modFn = new Function('exports', 'require', 'module', '__filename', '__dirname', 'console', localFile.content);
                var childRequire = function(path) { return syncRequire(path, localFile.name); };
                modFn(mod.exports, childRequire, mod, localFile.name, '/' + stripSlash(localFile.name).split('/').slice(0,-1).join('/'), customConsole);
                return mod.exports;
               } catch(evalErr) {
                delete moduleCache[localFile.name];
                throw evalErr;
              }
            }

            if (moduleCache[pkgOrPath]) {
              return moduleCache[pkgOrPath].exports;
            }

            throw new Error("Cannot find module '" + pkgOrPath + "'. If this is an npm package, check network connectivity.");
          };

          try {
            var reqRegex = /require\\(['"]([^'"]+)['"]\\)/g;
            var m;
            var pkgsToLoad = [];
            while ((m = reqRegex.exec(codeToRun)) !== null) {
              var pkgName = m[1];
              if (!pkgName.startsWith('.') && !pkgName.startsWith('/') && !moduleCache[pkgName]) {
                pkgsToLoad.push(pkgName);
              }
            }

            for (var pi = 0; pi < pkgsToLoad.length; pi++) {
              var pName = pkgsToLoad[pi];
              try {
                var extMod = await import('https://esm.sh/' + pName);
                moduleCache[pName] = { exports: extMod.default !== undefined ? extMod : { default: extMod, ...extMod } };
              } catch(loadErr) {}
            }

            var userExports = {};
            var userModule = { exports: userExports };
            var userProcess = {
              env: { NODE_ENV: 'development' },
              stdout: { write: function(s) { self.postMessage({ type: 'stdout', chunk: String(s) }); } },
              stderr: { write: function(s) { self.postMessage({ type: 'stderr', chunk: String(s) }); } }
            };

            var customPrompt = function(msg) {
              if (msg) self.postMessage({ type: 'stdout', chunk: String(msg) + ' ' });
              return '';
            };
            var fn = new Function('console', 'require', 'exports', 'module', 'process', 'prompt', 'requireModule', 'importModule', 'return (async () => {' + codeToRun + '})()');
            var result = await fn(customConsole, syncRequire, userExports, userModule, userProcess, customPrompt, syncRequire, syncRequire);
            if (result !== undefined) {
              self.postMessage({ type: 'stdout', chunk: '=> ' + formatArg(result) + '\\n' });
            } else if (userModule.exports && Object.keys(userModule.exports).length > 0) {
              var expVal = userModule.exports.default !== undefined ? userModule.exports.default : userModule.exports;
              if (typeof expVal !== 'function' || Object.keys(userModule.exports).length > 1) {
                self.postMessage({ type: 'stdout', chunk: '=> ' + formatArg(expVal) + '\\n' });
              }
            }
            self.postMessage({ type: 'complete', success: true });
          } catch(err) {
            var errMsg = (err.stack || err.message || String(err));
            if (errMsg.indexOf('document is not defined') !== -1 || errMsg.indexOf('window is not defined') !== -1) {
              errMsg += '\\n[WebCode Tip]: DOM APIs (document, window) are available in HTML live preview mode. JavaScript files run in an isolated Web Worker.';
            }
            self.postMessage({ type: 'stderr', chunk: errMsg + '\\n' });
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
        if (this.activeWorker === worker) {
          this.activeWorker = null;
        }
        this.activeResolver = null;
        this.activeId = null;
        try { worker.terminate(); } catch {}
        if (this.activeWorkerUrl) {
          try { URL.revokeObjectURL(this.activeWorkerUrl); } catch {}
          this.activeWorkerUrl = null;
        }
      };

      this.activeTimer = setTimeout(() => {
        if (!isDone) {
          isDone = true;
          cleanup();
          resolve({
            id: request.id,
            success: false,
            stdout,
            stderr: `\n[WebCode] Execution timeout exceeded (${timeout / 1000}s).`,
            executionTimeMs: Math.round(performance.now() - startTime),
            isTimeout: true
          });
        }
      }, timeout);

      worker.onmessage = (e) => {
        const d = e.data;
        if (d.type === 'stdout') {
          stdout += d.chunk;
          this.activeStdout = stdout;
          onStream?.({ id: request.id, type: 'stdout', chunk: d.chunk });
        } else if (d.type === 'stderr') {
          stderr += d.chunk;
          onStream?.({ id: request.id, type: 'stderr', chunk: d.chunk });
        } else if (d.type === 'complete') {
          if (!isDone) {
            isDone = true;
            cleanup();
            resolve({ id: request.id, success: d.success, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) });
          }
        }
      };

      worker.onerror = (err) => {
        if (!isDone) {
          isDone = true;
          cleanup();
          let cleanErr = `Error: ${err.message}`;
          if (cleanErr.includes('document is not defined') || cleanErr.includes('window is not defined')) {
            cleanErr += '\n[WebCode Tip]: DOM APIs (document, window) are available in HTML live preview mode. JavaScript files run in an isolated Web Worker.';
          }
          resolve({ id: request.id, success: false, stdout, stderr: cleanErr, executionTimeMs: Math.round(performance.now() - startTime) });
        }
      };

      worker.postMessage({ filename: request.filename, code: transpiledMainCode, files: preparedFiles, language: request.language });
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
    if (this.activeResolver) {
      const resolver = this.activeResolver;
      const id = this.activeId || 'aborted';
      const duration = Math.round(performance.now() - this.activeStartTime);
      if (this.activeWorker) {
        try { this.activeWorker.terminate(); } catch {}
        this.activeWorker = null;
      }
      this.activeResolver = null;
      this.activeId = null;
      resolver({
        id,
        success: false,
        stdout: this.activeStdout,
        stderr: '\n[WebCode] Execution terminated (Stop ■).\n',
        executionTimeMs: duration
      });
      return;
    }
    if (this.activeWorker) {
      try { this.activeWorker.terminate(); } catch {}
      this.activeWorker = null;
    }
  }
}

export const jsRunner = new JsRunner();
