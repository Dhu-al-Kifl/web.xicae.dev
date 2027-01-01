/**
 * WASM Cache Manager — Offline-First CacheStorage Engine
 * Caches Pyodide 0.26+, sql.js, Wasmoon, and Ruby WASM binaries & wheels
 * in CacheStorage ('webcode-wasm-v1') for 50ms cold-starts and complete offline execution.
 * Strictly < 190 lines rule.
 */

export const WASM_CACHE_NAME = 'webcode-wasm-v1';

export const CORE_WASM_ASSETS = [
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs',
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.asm.js',
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.asm.wasm',
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide-lock.json',
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/python_stdlib.zip',
  'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js',
  'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.wasm',
  'https://cdn.jsdelivr.net/npm/wasmoon@1.16.0/dist/index.js',
  'https://cdn.jsdelivr.net/npm/@ruby/wasm-wasi@2.6.2/dist/browser.umd.js',
  'https://cdn.jsdelivr.net/npm/@ruby/3.3-wasm-wasi@2.6.2/dist/ruby.wasm'
];

export const PYODIDE_CORE_WHEELS = [
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/micropip-0.6.0-py3-none-any.whl',
  'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/packaging-23.2-py3-none-any.whl'
];

export function assetsForLanguage(language: string): string[] {
  switch (language) {
    case 'python': return [...CORE_WASM_ASSETS.filter(url => url.includes('/pyodide/')), ...PYODIDE_CORE_WHEELS];
    case 'sqlite':
    case 'sql': return CORE_WASM_ASSETS.filter(url => url.includes('/sql.js/'));
    case 'ruby': return CORE_WASM_ASSETS.filter(url => url.includes('/@ruby/'));
    case 'lua': return CORE_WASM_ASSETS.filter(url => url.includes('/wasmoon@'));
    default: return [];
  }
}

export class WasmCacheManager {
  private cachePromise: Promise<Cache | null> | null = null;

  async getCache(): Promise<Cache | null> {
    if (typeof caches === 'undefined') return null;
    if (!this.cachePromise) {
      this.cachePromise = caches.open(WASM_CACHE_NAME).catch(() => null);
    }
    return this.cachePromise;
  }

  async isCached(url: string): Promise<boolean> {
    const cache = await this.getCache();
    if (!cache) return false;
    try {
      const match = await cache.match(url);
      return !!match;
    } catch {
      return false;
    }
  }

  async cacheAsset(url: string): Promise<boolean> {
    const cache = await this.getCache();
    if (!cache) return false;
    try {
      const already = await cache.match(url);
      if (already) return true;

      const response = await fetch(url, { mode: 'cors' });
      if (response && response.ok) {
        await cache.put(url, response.clone());
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async cacheAssets(
    urls: string[],
    concurrency = 3,
    onProgress?: (url: string, index: number, total: number) => void
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;
    const total = urls.length;
    let completed = 0;
    const queue = [...urls];

    const worker = async () => {
      while (queue.length > 0) {
        const u = queue.shift();
        if (!u) break;
        const ok = await this.cacheAsset(u);
        if (ok) success++;
        else failed++;
        completed++;
        onProgress?.(u, completed, total);
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, () => worker())
    );
    return { success, failed };
  }

  async getCachedResponse(url: string): Promise<Response | null> {
    const cache = await this.getCache();
    if (!cache) {
      try {
        const net = await fetch(url, { mode: 'cors' });
        return net.ok ? net : null;
      } catch {
        return null;
      }
    }
    try {
      const match = await cache.match(url);
      if (match) return match;

      const networkRes = await fetch(url, { mode: 'cors' });
      if (networkRes && networkRes.ok) {
        cache.put(url, networkRes.clone()).catch(() => {});
        return networkRes;
      }
      return null;
    } catch {
      try {
        const fallback = await cache.match(url);
        if (fallback) return fallback;
      } catch {}
      return null;
    }
  }

  async prewarmWasmCache(
    languageOrProgress?: string | ((url: string, index: number, total: number) => void),
    onProgress?: (url: string, index: number, total: number) => void
  ): Promise<{ success: number; failed: number }> {
    const lang = typeof languageOrProgress === 'string' ? languageOrProgress : undefined;
    const cb = typeof languageOrProgress === 'function' ? languageOrProgress : onProgress;
    const assets = lang ? assetsForLanguage(lang) : CORE_WASM_ASSETS;
    if (assets.length === 0) return { success: 0, failed: 0 };
    return this.cacheAssets(assets, 3, cb);
  }

  async prewarmWheels(
    onProgress?: (url: string, index: number, total: number) => void
  ): Promise<{ success: number; failed: number }> {
    return this.cacheAssets(PYODIDE_CORE_WHEELS, 2, onProgress);
  }

  async cachePackage(packageName: string): Promise<boolean> {
    const clean = packageName.trim().toLowerCase();
    const wheelMatch = PYODIDE_CORE_WHEELS.find((w) => w.toLowerCase().includes(clean));
    if (wheelMatch) {
      return this.cacheAsset(wheelMatch);
    }
    const pyodideBase = `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/${clean}.whl`;
    return this.cacheAsset(pyodideBase);
  }

  async getCacheStats(): Promise<{ cachedCount: number; keys: string[] }> {
    const cache = await this.getCache();
    if (!cache) return { cachedCount: 0, keys: [] };
    try {
      const requests = await cache.keys();
      const keys = requests.map((r) => r.url);
      return { cachedCount: keys.length, keys };
    } catch {
      return { cachedCount: 0, keys: [] };
    }
  }

  async clearWasmCache(): Promise<boolean> {
    if (typeof caches === 'undefined') return false;
    this.cachePromise = null;
    try {
      return await caches.delete(WASM_CACHE_NAME);
    } catch {
      return false;
    }
  }
}

export const wasmCacheManager = new WasmCacheManager();
