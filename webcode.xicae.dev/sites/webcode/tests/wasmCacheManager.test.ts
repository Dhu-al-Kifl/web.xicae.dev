import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  WasmCacheManager,
  WASM_CACHE_NAME,
  CORE_WASM_ASSETS,
  PYODIDE_CORE_WHEELS
} from '../src/engine/storage/wasmCacheManager';

describe('WasmCacheManager', () => {
  let manager: WasmCacheManager;

  beforeEach(() => {
    manager = new WasmCacheManager();
  });

  it('defines the webcode-wasm-v1 cache name and core runtime assets', () => {
    expect(WASM_CACHE_NAME).toBe('webcode-wasm-v1');
    expect(CORE_WASM_ASSETS.length).toBeGreaterThanOrEqual(6);
    expect(CORE_WASM_ASSETS.some((u) => u.includes('pyodide'))).toBe(true);
    expect(CORE_WASM_ASSETS.some((u) => u.includes('sql-wasm'))).toBe(true);
    expect(CORE_WASM_ASSETS.some((u) => u.includes('wasmoon'))).toBe(true);
    expect(CORE_WASM_ASSETS.some((u) => u.includes('@ruby/wasm'))).toBe(true);
    expect(PYODIDE_CORE_WHEELS.some((u) => u.includes('micropip'))).toBe(true);
  });

  it('handles environment without caches API gracefully', async () => {
    const cache = await manager.getCache();
    if (typeof caches === 'undefined') {
      expect(cache).toBeNull();
      const isCached = await manager.isCached('https://example.com/asset.wasm');
      expect(isCached).toBe(false);
      const stats = await manager.getCacheStats();
      expect(stats.cachedCount).toBe(0);
    }
  });

  it('interacts with mock CacheStorage and supports prewarming and offline retrieval', async () => {
    const mockStorage = new Map<string, Response>();
    const mockCache = {
      match: vi.fn(async (url: string) => mockStorage.get(url) || null),
      put: vi.fn(async (url: string, res: Response) => {
        mockStorage.set(url, res);
      }),
      keys: vi.fn(async () => Array.from(mockStorage.keys()).map((k) => new Request(k))),
      delete: vi.fn(async (url: string) => mockStorage.delete(url))
    };

    (globalThis as any).caches = {
      open: vi.fn(async () => mockCache),
      delete: vi.fn(async () => true)
    };

    const isInitiallyCached = await manager.isCached('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    expect(isInitiallyCached).toBe(false);

    // Simulate fetch and prewarm
    (globalThis as any).fetch = vi.fn(async () => new Response('wasm-bytes', { status: 200 }));
    const ok = await manager.cacheAsset('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    expect(ok).toBe(true);

    const isNowCached = await manager.isCached('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    expect(isNowCached).toBe(true);

    // Test getCachedResponse cache hit (0ms offline retrieval)
    const cachedRes = await manager.getCachedResponse('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    expect(cachedRes).not.toBeNull();

    // Test offline fallback when network throws
    (globalThis as any).fetch = vi.fn(async () => {
      throw new Error('Network offline');
    });
    const offlineRes = await manager.getCachedResponse('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    expect(offlineRes).not.toBeNull();

    // Test prewarming wheels
    (globalThis as any).fetch = vi.fn(async () => new Response('wheel-bin', { status: 200 }));
    const wheelResult = await manager.prewarmWheels();
    expect(wheelResult.success).toBe(PYODIDE_CORE_WHEELS.length);
    expect(wheelResult.failed).toBe(0);

    // Test caching named package
    const pkgOk = await manager.cachePackage('micropip');
    expect(pkgOk).toBe(true);

    const stats = await manager.getCacheStats();
    expect(stats.cachedCount).toBeGreaterThanOrEqual(2);

    const cleared = await manager.clearWasmCache();
    expect(cleared).toBe(true);
  });
});

it('preloads only the active language runtime', async () => {
  const { assetsForLanguage } = await import('../src/engine/storage/wasmCacheManager');
  expect(assetsForLanguage('javascript')).toEqual([]);
  expect(assetsForLanguage('python').some(url => url.endsWith('/pyodide.mjs'))).toBe(true);
  expect(assetsForLanguage('python').some(url => url.includes('ruby'))).toBe(false);
  expect(assetsForLanguage('python').some(url => url.includes('packaging-23.2-'))).toBe(true);
  expect(assetsForLanguage('ruby').some(url => url.endsWith('ruby.wasm'))).toBe(true);
  expect(assetsForLanguage('sqlite')).toHaveLength(2);
});
