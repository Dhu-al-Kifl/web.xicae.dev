/**
 * C / C++ WebAssembly Compiler & WASI Runner (@yowasp/clang).
 * Compiles real C/C++ to WASM in-browser and executes via WASI preview1.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';

// Bind the loader inside this dedicated worker only. Native module imports use
// the original bundle URL, so its relative WASM and resource URLs stay valid.
async function loadCompiler() {
  const version = '22.0.0-git20695-13';
  const base = new URL('/compiler/' + version + '/', self.location.href);
  const fetchAsset = self.fetch.bind(self);
  const manifest = await fetchAsset(new URL('assets.json', base));
  if (!manifest.ok || !manifest.headers.get('content-type')?.includes('json')) {
    // Astro dev servers do not run the post-build packager.
    const cdn = 'https://cdn.jsdelivr.net/npm/@yowasp/clang@' + version + '/gen/bundle.js';
    return import(/* @vite-ignore */ cdn);
  }
  const assets: Record<string, { count: number; size: number }> = await manifest.json();
  self.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), base);
    const name = url.href.slice(base.href.length);
    if (!url.href.startsWith(base.href) || !Object.hasOwn(assets, name)) return fetchAsset(input, init);
    const { count, size } = assets[name];
    const parts = await Promise.all(Array.from({ length: count }, async (_, i) => {
      const part = await fetchAsset(new URL(name + '.' + i + '.bin', base));
      if (!part.ok) throw new Error('Compiler asset unavailable: ' + name);
      return part.blob();
    }));
    const body = new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(body, { headers: {
      'Content-Length': String(size),
      'Content-Type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream'
    } });
  };
  const bundle = new URL('bundle.js', base).href;
  return import(/* @vite-ignore */ bundle);
}

async function run(request: ExecutionRequest, onStream: (chunk: StreamChunk) => void): Promise<ExecutionResponse> {
    const startTime = performance.now();
    let stdout = '';
    let stderr = '';

    try {
      const { commands } = await loadCompiler();
      const isCpp = request.language === 'cpp' || (request.filename || '').endsWith('.cpp') || (request.filename || '').endsWith('.cc');
      const entryName = request.filename || (isCpp ? 'main.cpp' : 'main.c');
      const compileCmd = isCpp ? commands['clang++'] : commands['clang'];

      const vfsMap: Record<string, string | Uint8Array> = {};
      for (const f of request.files || []) {
        if (typeof f.content === 'string') {
          vfsMap[f.name] = f.content;
        }
      }
      vfsMap[entryName] = request.code;

      const compDecoder = new TextDecoder();
      let compileErr = '';
      let outFiles: Record<string, any> | undefined;
      try {
        outFiles = await compileCmd([entryName, ...(isCpp ? ['-fno-exceptions'] : []), '-O0', '-o', 'a.wasm'], vfsMap, {
          stdout: (bytes: Uint8Array | null) => {
            if (bytes && bytes.length) {
              const t = compDecoder.decode(bytes);
              stdout += t;
              onStream?.({ id: request.id, type: 'stdout', chunk: t });
            }
          },
          stderr: (bytes: Uint8Array | null) => {
            if (bytes && bytes.length) {
              const t = compDecoder.decode(bytes);
              compileErr += t;
              onStream?.({ id: request.id, type: 'stderr', chunk: t });
            }
          }
        });
      } catch (ce: any) {
        const msg = compileErr || ce?.message || 'Compilation failed';
        stderr += msg.endsWith('\n') ? msg : msg + '\n';
        if (!compileErr) onStream?.({ id: request.id, type: 'stderr', chunk: stderr });
        return { id: request.id, success: false, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) };
      }
      const wasmBytes = outFiles?.['a.wasm'];
      if (!wasmBytes) {
        stderr = 'Compilation failed: no WebAssembly binary produced.\n';
        onStream?.({ id: request.id, type: 'stderr', chunk: stderr });
        return { id: request.id, success: false, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) };
      }

      const input = new TextEncoder().encode(request.stdin ?? '');
      let offset = 0;
      const decoder = new TextDecoder();
      let exitCode = 0;
      let memory!: WebAssembly.Memory;

      const wasi = {
        wasi_snapshot_preview1: {
          fd_write: (fd: number, iovsPtr: number, iovsLen: number, nwrittenPtr: number) => {
            const view = new DataView(memory.buffer);
            const u8 = new Uint8Array(memory.buffer);
            let total = 0;
            for (let i = 0; i < iovsLen; i++) {
              const ptr = view.getUint32(iovsPtr + i * 8, true);
              const len = view.getUint32(iovsPtr + i * 8 + 4, true);
              const text = decoder.decode(u8.subarray(ptr, ptr + len));
              total += len;
              if (fd === 1) {
                stdout += text;
                onStream?.({ id: request.id, type: 'stdout', chunk: text });
              } else {
                stderr += text;
                onStream?.({ id: request.id, type: 'stderr', chunk: text });
              }
            }
            view.setUint32(nwrittenPtr, total, true);
            return 0;
          },
          // No preopened directories. WASI libc enumerates them until EBADF.
          fd_prestat_get: () => 8,
          fd_prestat_dir_name: () => 8,
          fd_read: (fd: number, vectors: number, count: number, nread: number) => {
            if (fd !== 0) return 8;
            const view = new DataView(memory.buffer);
            const dest = new Uint8Array(memory.buffer);
            const start = offset;
            for (let i = 0; i < count && offset < input.length; i++) {
              const ptr = view.getUint32(vectors + 8 * i, true);
              const len = view.getUint32(vectors + 8 * i + 4, true);
              const part = input.subarray(offset, offset + len);
              dest.set(part, ptr);
              offset += part.length;
            }
            view.setUint32(nread, offset - start, true);
            return 0;
          },
          fd_close: () => 0,
          fd_seek: () => 70, // ESPIPE on stdin/stdout/stderr
          fd_fdstat_get: () => 0,
          environ_sizes_get: (cntPtr: number, bufPtr: number) => {
            const view = new DataView(memory.buffer);
            view.setUint32(cntPtr, 0, true);
            view.setUint32(bufPtr, 0, true);
            return 0;
          },
          environ_get: () => 0,
          args_sizes_get: (argcPtr: number, argvBufPtr: number) => {
            const view = new DataView(memory.buffer);
            view.setUint32(argcPtr, 0, true);
            view.setUint32(argvBufPtr, 0, true);
            return 0;
          },
          args_get: () => 0,
          clock_time_get: (_id: number, _prec: bigint, outPtr: number) => {
            const view = new DataView(memory.buffer);
            view.setBigUint64(outPtr, BigInt(Math.round(performance.now() * 1e6)), true);
            return 0;
          },
          random_get: (bufPtr: number, bufLen: number) => {
            const u8 = new Uint8Array(memory.buffer, bufPtr, bufLen);
            crypto.getRandomValues(u8);
            return 0;
          },
          proc_exit: (code: number) => {
            exitCode = code;
            throw new Error(`__WASI_EXIT_${code}`);
          }
        }
      };

      const compiled = await WebAssembly.compile(wasmBytes);
      const instance = await WebAssembly.instantiate(compiled, wasi);
      memory = instance.exports.memory as WebAssembly.Memory;

      try {
        (instance.exports._start as () => void)?.();
      } catch (runErr: any) {
        if (!String(runErr?.message || '').startsWith('__WASI_EXIT_')) {
          throw runErr;
        }
      }

      return {
        id: request.id,
        success: exitCode === 0,
        stdout,
        stderr,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    } catch (err: any) {
      const msg = err?.message || String(err);
      stderr += `${msg}\n`;
      onStream?.({ id: request.id, type: 'stderr', chunk: `${msg}\n` });
      return {
        id: request.id,
        success: false,
        stdout,
        stderr,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    }
}

self.onmessage = async ({ data }: MessageEvent<ExecutionRequest>) => {
  const result = await run(data, chunk => self.postMessage({ chunk }));
  self.postMessage({ result });
};
