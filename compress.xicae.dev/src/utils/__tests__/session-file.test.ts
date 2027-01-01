import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveActiveSessionFile, getActiveSessionFile, clearActiveSessionFile } from '../session-file';

class MockIDBRequest {
  result: any = null;
  error: any = null;
  onsuccess: any = null;
  onerror: any = null;
}

class MockIDBStore {
  map = new Map<string, any>();

  put(item: any) {
    const req = new MockIDBRequest();
    this.map.set(item.id, item);
    setTimeout(() => {
      req.result = item.id;
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  }

  get(id: string) {
    const req = new MockIDBRequest();
    setTimeout(() => {
      req.result = this.map.get(id);
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  }

  delete(id: string) {
    const req = new MockIDBRequest();
    this.map.delete(id);
    setTimeout(() => {
      req.result = undefined;
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  }
}

class MockIDBDatabase {
  objectStoreNames = {
    contains: (name: string) => name in this.stores
  };
  stores: Record<string, MockIDBStore> = {};

  createObjectStore(name: string) {
    const store = new MockIDBStore();
    this.stores[name] = store;
    return store;
  }

  transaction(name: string) {
    if (!this.stores[name]) {
      this.stores[name] = new MockIDBStore();
    }
    return {
      objectStore: () => this.stores[name]
    };
  }
}

describe('session-file', () => {
  let mockDB: MockIDBDatabase;

  beforeEach(() => {
    mockDB = new MockIDBDatabase();
    const mockIndexedDB = {
      open: () => {
        const req = new MockIDBRequest();
        setTimeout(() => {
          req.result = mockDB;
          if ((req as any).onupgradeneeded) (req as any).onupgradeneeded({ target: req });
          if (req.onsuccess) req.onsuccess({ target: req });
        }, 0);
        return req;
      }
    };
    vi.stubGlobal('indexedDB', mockIndexedDB);
  });

  it('saves, retrieves, and clears active session file', async () => {
    const file = new File(['test video content'], 'clip.mp4', { type: 'video/mp4' });

    await saveActiveSessionFile(file);

    const retrieved = await getActiveSessionFile();
    expect(retrieved).toBeDefined();
    expect(retrieved?.name).toBe('clip.mp4');
    expect(retrieved?.type).toBe('video/mp4');

    await clearActiveSessionFile();
    const afterClear = await getActiveSessionFile();
    expect(afterClear).toBeNull();
  });
});
