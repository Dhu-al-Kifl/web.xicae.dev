/**
 * Local File System & Storage Engine
 * Origin Private File System (Level 1) + IndexedDB (Level 2) + SafeStorage cache (Level 3).
 * Strictly < 200 lines modularity rule.
 */
import { get, set, del, keys } from 'idb-keyval';
import { safeStorage } from './safeStorage';
import { errorStore } from '../state/errorStore';
import { FILE_KEY_PREFIX, REGISTRY_KEY, type WorkspaceSession } from '../../contracts/storage';
import { sessionManager } from './sessionManager';
import { normalizePath } from './pathUtils';
import { isBinaryPath, isDataUrl, dataUrlToUint8Array, uint8ArrayToDataUrl, getMimeTypeForPath } from './binaryUtils';
import { getDeepFileHandle, removeDeepFile, collectOpfsFiles } from './opfsUtils';

export type { WorkspaceSession };
export { normalizePath, isBinaryPath };

export class StorageEngine {
  private hasOPFS = false;
  private opfsRoot: FileSystemDirectoryHandle | null = null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.ensureInit();
  }

  public async ensureInit(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = (async () => {
        if (typeof document !== 'undefined') {
          document.cookie = 'webcode_file_index=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
        }
        if (typeof window !== 'undefined' && 'storage' in navigator && 'getDirectory' in navigator.storage) {
          try {
            this.opfsRoot = await navigator.storage.getDirectory();
            this.hasOPFS = true;
          } catch (e) {
            console.warn('[WebCode Storage] OPFS unavailable, using IndexedDB fallback.', e);
            this.hasOPFS = false;
          }
        }
      })();
    }
    return this.initPromise;
  }

  async saveFile(path: string, content: string | Uint8Array): Promise<void> {
    await this.ensureInit();
    const clean = normalizePath(path);
    if (!clean) return;

    const storageStr = content instanceof Uint8Array
      ? uint8ArrayToDataUrl(content, getMimeTypeForPath(clean))
      : content;

    // 1. SafeStorage cache
    safeStorage.setItem(`${FILE_KEY_PREFIX}${clean}`, storageStr);

    // 2. OPFS Level 1
    if (this.hasOPFS && this.opfsRoot) {
      try {
        const fileHandle = await getDeepFileHandle(this.opfsRoot, clean, true);
        if (fileHandle) {
          const writable = await fileHandle.createWritable();
          if (content instanceof Uint8Array) await writable.write(content.buffer instanceof ArrayBuffer ? new Uint8Array(content.buffer, content.byteOffset, content.byteLength) : content.slice());
          else if (isDataUrl(content)) await writable.write(dataUrlToUint8Array(content).slice());
          else await writable.write(content);
          await writable.close();
        }
      } catch (e) {
        errorStore.recordError('opfs:save', e);
      }
    }

    // 3. IndexedDB Level 2
    if (typeof indexedDB !== 'undefined') {
      try {
        await set(`${FILE_KEY_PREFIX}${clean}`, content instanceof Uint8Array ? content : storageStr);
        const reg = (await get<string[]>(REGISTRY_KEY)) || [];
        if (!reg.includes(clean)) {
          reg.push(clean);
          await set(REGISTRY_KEY, reg);
        }
      } catch (e) {
        errorStore.recordError('indexeddb:save', e);
      }
    }
  }

  async readFile(path: string): Promise<string | null> {
    await this.ensureInit();
    const clean = normalizePath(path);
    if (!clean) return null;

    const cached = safeStorage.getItem(`${FILE_KEY_PREFIX}${clean}`);
    if (cached !== null) return cached;

    if (this.hasOPFS && this.opfsRoot) {
      try {
        const handle = await getDeepFileHandle(this.opfsRoot, clean, false);
        if (handle) {
          const file = await handle.getFile();
          const result = isBinaryPath(clean)
            ? uint8ArrayToDataUrl(new Uint8Array(await file.arrayBuffer()), getMimeTypeForPath(clean))
            : await file.text();
          safeStorage.setItem(`${FILE_KEY_PREFIX}${clean}`, result);
          return result;
        }
      } catch (e) {
        errorStore.recordError('opfs:read', e);
      }
    }

    if (typeof indexedDB !== 'undefined') {
      try {
        const val = await get<any>(`${FILE_KEY_PREFIX}${clean}`);
        if (val !== undefined && val !== null) {
          const result = val instanceof Uint8Array
            ? uint8ArrayToDataUrl(val, getMimeTypeForPath(clean))
            : String(val);
          safeStorage.setItem(`${FILE_KEY_PREFIX}${clean}`, result);
          return result;
        }
      } catch (e) {
        errorStore.recordError('indexeddb:read', e);
      }
    }

    return null;
  }

  async readBinaryFile(path: string): Promise<Uint8Array | null> {
    await this.ensureInit();
    const clean = normalizePath(path);
    if (!clean) return null;

    if (this.hasOPFS && this.opfsRoot) {
      try {
        const handle = await getDeepFileHandle(this.opfsRoot, clean, false);
        if (handle) return new Uint8Array(await (await handle.getFile()).arrayBuffer());
      } catch (e) {
        errorStore.recordError('opfs:readBinary', e);
      }
    }

    if (typeof indexedDB !== 'undefined') {
      try {
        const val = await get<any>(`${FILE_KEY_PREFIX}${clean}`);
        if (val instanceof Uint8Array) return val;
        if (typeof val === 'string' && isDataUrl(val)) return dataUrlToUint8Array(val);
      } catch (e) {
        errorStore.recordError('indexeddb:readBinary', e);
      }
    }

    const str = await this.readFile(clean);
    if (str && isDataUrl(str)) return dataUrlToUint8Array(str);
    return str !== null ? new TextEncoder().encode(str) : null;
  }

  async deleteFile(path: string): Promise<void> {
    await this.ensureInit();
    const clean = normalizePath(path);
    if (!clean) return;

    safeStorage.removeItem(`${FILE_KEY_PREFIX}${clean}`);

    if (this.hasOPFS && this.opfsRoot) {
      try {
        await removeDeepFile(this.opfsRoot, clean);
      } catch (e) {
        errorStore.recordError('opfs:delete', e);
      }
    }

    if (typeof indexedDB !== 'undefined') {
      try {
        await del(`${FILE_KEY_PREFIX}${clean}`);
        const reg = (await get<string[]>(REGISTRY_KEY)) || [];
        await set(REGISTRY_KEY, reg.filter(p => normalizePath(p) !== clean));
      } catch (e) {
        errorStore.recordError('indexeddb:delete', e);
      }
    }
  }

  async listFiles(): Promise<string[]> {
    await this.ensureInit();
    const result = new Set<string>();

    if (this.hasOPFS && this.opfsRoot) {
      try {
        await collectOpfsFiles(this.opfsRoot, '', result);
      } catch (e) {
        errorStore.recordError('opfs:list', e);
      }
    }

    if (typeof indexedDB !== 'undefined') {
      try {
        const reg = await get<string[]>(REGISTRY_KEY);
        if (Array.isArray(reg)) reg.forEach(f => {
          const norm = normalizePath(f);
          if (norm && norm !== 'registry') result.add(norm);
        });
        const allKeys = await keys();
        for (const k of allKeys) {
          if (typeof k === 'string' && k !== REGISTRY_KEY && k !== 'webcode_file_registry' && k.startsWith(FILE_KEY_PREFIX)) {
            const clean = normalizePath(k.replace(FILE_KEY_PREFIX, ''));
            if (clean && clean !== 'registry') result.add(clean);
          }
        }
      } catch (e) {
        errorStore.recordError('storage:registry', e);
      }
    }

    for (let i = 0; i < safeStorage.length; i++) {
      const k = safeStorage.key(i);
      if (k && k !== REGISTRY_KEY && k !== 'webcode_file_registry' && k.startsWith(FILE_KEY_PREFIX)) {
        const clean = normalizePath(k.replace(FILE_KEY_PREFIX, ''));
        if (clean && clean !== 'registry') result.add(clean);
      }
    }

    return Array.from(result);
  }

  async saveSession(session: WorkspaceSession): Promise<void> {
    return sessionManager.saveSession(session);
  }

  async loadSession(): Promise<WorkspaceSession | null> {
    return sessionManager.loadSession();
  }
}

export const storage = new StorageEngine();
