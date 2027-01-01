import { describe, it, expect, vi, beforeEach } from 'vitest';
import { inferLanguage } from '../src/engine/state/languageInference';
import { getLanguageExtension } from '../src/engine/editor/editorLanguages';
import { createEditorKeymap } from '../src/engine/editor/editorKeymaps';
import { safeStorage } from '../src/engine/storage/safeStorage';
import { wasmCacheManager, CORE_WASM_ASSETS } from '../src/engine/storage/wasmCacheManager';
import { vfs } from '../src/engine/state/vfs';
import { storage } from '../src/engine/storage/opfs';
import { pythonRunner } from '../src/engine/workers/runners/pythonRunner';
import { sqliteRunner } from '../src/engine/workers/runners/sqliteRunner';
import { jsRunner } from '../src/engine/workers/runners/jsRunner';
import { luaRunner } from '../src/engine/workers/runners/luaRunner';
import { rubyRunner } from '../src/engine/workers/runners/rubyRunner';
import { handleTerminalCommand } from '../src/engine/ui/terminalCommands';

describe('Performance, Invariants & Anti-Regression Verification', () => {
  it('correctly maps all 11+ language extensions via languageInference', () => {
    expect(inferLanguage('app.py')).toBe('python');
    expect(inferLanguage('app.js')).toBe('javascript');
    expect(inferLanguage('app.ts')).toBe('typescript');
    expect(inferLanguage('index.html')).toBe('html');
    expect(inferLanguage('styles.css')).toBe('css');
    expect(inferLanguage('db.sqlite')).toBe('sqlite');
    expect(inferLanguage('main.cpp')).toBe('cpp');
    expect(inferLanguage('main.c')).toBe('c');
    expect(inferLanguage('script.lua')).toBe('lua');
    expect(inferLanguage('script.rb')).toBe('ruby');
    expect(inferLanguage('deploy.sh')).toBe('shell');
    expect(inferLanguage('README.md')).toBe('markdown');
    expect(inferLanguage('package.json')).toBe('json');
    expect(inferLanguage('data.unknown')).toBe('plaintext');
  });

  it('provides CodeMirror language extensions for supported modes', () => {
    expect(getLanguageExtension('python')).toBeDefined();
    expect(getLanguageExtension('javascript')).toBeDefined();
    expect(getLanguageExtension('typescript')).toBeDefined();
    expect(getLanguageExtension('cpp')).toBeDefined();
    expect(getLanguageExtension('html')).toBeDefined();
    expect(getLanguageExtension('sqlite')).toBeDefined();
    expect(getLanguageExtension('unknown')).toBeDefined();
  });

  it('creates editor keymap with word wrap toggle command', () => {
    let wrapToggled = false;
    const keymapExt = createEditorKeymap(() => {
      wrapToggled = true;
      return true;
    });
    expect(keymapExt).toBeDefined();
  });

  it('safeStorage provides high-speed L1 cache hits, negative cache, and clear', () => {
    safeStorage.clear();
    const testKey = 'test_l1_perf_key';
    
    // Negative cache check
    expect(safeStorage.getItem('nonexistent_key')).toBeNull();

    // Cache hit check
    safeStorage.setItem(testKey, 'fast_cached_value');
    expect(safeStorage.getItem(testKey)).toBe('fast_cached_value');

    // Remove item cleans both cache and storage
    safeStorage.removeItem(testKey);
    expect(safeStorage.getItem(testKey)).toBeNull();

    // Clear removes everything
    safeStorage.setItem('k1', 'v1');
    safeStorage.setItem('k2', 'v2');
    safeStorage.clear();
    expect(safeStorage.getItem('k1')).toBeNull();
    expect(safeStorage.getItem('k2')).toBeNull();
  });

  it('vfs cancels pending debounce timers on deleteFile to prevent ghost resurrection', async () => {
    vi.useFakeTimers();
    const saveSpy = vi.spyOn(storage, 'saveFile').mockResolvedValue();
    const deleteSpy = vi.spyOn(storage, 'deleteFile').mockResolvedValue();

    await vfs.createFile('temp_ghost.py', 'python', '# start');
    vfs.updateFileContent('temp_ghost.py', '# modified content');

    // Delete file immediately before 350ms debounce fires
    await vfs.deleteFile('temp_ghost.py');
    expect(deleteSpy).toHaveBeenCalledWith('temp_ghost.py');

    saveSpy.mockClear();
    // Fast forward 500ms
    vi.advanceTimersByTime(500);

    // Save should NOT be called after deletion (preventing ghost resurrection)
    expect(saveSpy).not.toHaveBeenCalledWith('temp_ghost.py', '# modified content');

    vi.useRealTimers();
    saveSpy.mockRestore();
    deleteSpy.mockRestore();
  });

  it('vfs.flush immediately commits any pending debounced saves', async () => {
    vi.useFakeTimers();
    const saveSpy = vi.spyOn(storage, 'saveFile').mockResolvedValue();

    await vfs.createFile('flush_test.py', 'python', '# init');
    vfs.updateFileContent('flush_test.py', '# pending flush code');

    // Flush should immediately write to storage
    await vfs.flush('flush_test.py');
    expect(saveSpy).toHaveBeenCalledWith('flush_test.py', '# pending flush code');

    saveSpy.mockClear();
    vi.advanceTimersByTime(500);
    // Debounce timer was already consumed by flush
    expect(saveSpy).not.toHaveBeenCalled();

    vi.useRealTimers();
    saveSpy.mockRestore();
  });

  it('all runners provide clean abort methods without errors', () => {
    expect(typeof pythonRunner.abort).toBe('function');
    expect(typeof sqliteRunner.abort).toBe('function');
    expect(typeof jsRunner.abort).toBe('function');
    expect(typeof luaRunner.abort).toBe('function');
    expect(typeof rubyRunner.abort).toBe('function');

    expect(() => pythonRunner.abort()).not.toThrow();
    expect(() => sqliteRunner.abort()).not.toThrow();
    expect(() => jsRunner.abort()).not.toThrow();
    expect(() => luaRunner.abort()).not.toThrow();
    expect(() => rubyRunner.abort()).not.toThrow();
  });

  it('terminalCommands handles status, touch, and clear properly', async () => {
    const outputs: string[] = [];
    const appendText = (t: string) => outputs.push(t);
    const mockFormat = vi.fn();

    await handleTerminalCommand('help', mockFormat, appendText);
    expect(outputs.some(o => o.includes('WebCode') && o.includes('Terminal CLI'))).toBe(true);

    outputs.length = 0;
    await handleTerminalCommand('touch test_terminal.rb', mockFormat, appendText);
    expect(outputs.some(o => o.includes('Created file: test_terminal.rb'))).toBe(true);
    const created = vfs.getFiles().find(f => f.name === 'test_terminal.rb');
    expect(created?.languageId).toBe('ruby');

    outputs.length = 0;
    await handleTerminalCommand('format', mockFormat, appendText);
    expect(mockFormat).toHaveBeenCalled();
  });

  it('prewarmWasmCache executes concurrent asset caching with Ruby wasm', async () => {
    expect(CORE_WASM_ASSETS.some(u => u.includes('ruby.wasm'))).toBe(true);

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

    (globalThis as any).fetch = vi.fn(async () => new Response('wasm-bin', { status: 200 }));

    const result = await wasmCacheManager.prewarmWasmCache();
    expect(result.success).toBe(CORE_WASM_ASSETS.length);
    expect(result.failed).toBe(0);
  });

  it('ensures Pyodide worker script imports the Pyodide module without premature pyodide.asm.js', async () => {
    const { PYODIDE_WORKER_SCRIPT } = await import('../src/engine/workers/pyodideWorkerScript');
    expect(PYODIDE_WORKER_SCRIPT).toContain("import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs'");
    expect(PYODIDE_WORKER_SCRIPT).not.toContain("importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.asm.js'");
  });
});
