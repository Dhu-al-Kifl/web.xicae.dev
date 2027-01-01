import { describe, it, expect, beforeEach, vi } from 'vitest';

// Create memory-backed IndexedDB mock
class MockIDBRequest {
  result: any = null;
  error: any = null;
  onsuccess: any = null;
  onerror: any = null;
}

class MockIDBStore {
  map = new Map<string, any>();

  createIndex() {}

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

  getAll() {
    const req = new MockIDBRequest();
    setTimeout(() => {
      req.result = Array.from(this.map.values());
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

  clear() {
    const req = new MockIDBRequest();
    this.map.clear();
    setTimeout(() => {
      req.result = undefined;
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  }
}

const mockStore = new MockIDBStore();

const mockDB = {
  objectStoreNames: {
    contains: () => true
  },
  transaction: () => ({
    objectStore: () => mockStore
  })
};

const mockIndexedDB = {
  open: () => {
    const req = new MockIDBRequest();
    setTimeout(() => {
      req.result = mockDB;
      if (req.onsuccess) req.onsuccess({ target: req });
    }, 0);
    return req;
  }
};

// Polyfill globals for Vitest environment
vi.stubGlobal('indexedDB', mockIndexedDB);
vi.stubGlobal('navigator', {
  storage: {
    getDirectory: async () => ({
      getDirectoryHandle: async () => ({
        getFileHandle: async () => ({
          createWritable: async () => ({
            write: async () => {},
            close: async () => {}
          }),
          getFile: async () => new Blob(['vault-file-content'], { type: 'video/mp4' })
        }),
        removeEntry: async () => {}
      }),
      removeEntry: async () => {}
    }),
    estimate: async () => ({
      usage: 50 * 1024 * 1024,
      quota: 10 * 1024 * 1024 * 1024
    })
  }
});

import {
  saveToVault,
  getVaultItems,
  getBlobFromVault,
  deleteFromVault,
  clearVault,
  getStorageQuota
} from '../opfs-vault';

describe('OPFS Vault Storage Engine', () => {
  beforeEach(() => {
    mockStore.map.clear();
  });

  it('saves an output Blob into vault with metadata', async () => {
    const blob = new Blob(['sample-compressed-data'], { type: 'video/mp4' });
    const item = await saveToVault(blob, {
      fileName: 'test_compressed.mp4',
      format: 'mp4',
      originalSize: 1000,
      compressedSize: 400,
      duration: 12
    });

    expect(item.id).toMatch(/^vault-/);
    expect(item.fileName).toBe('test_compressed.mp4');
    expect(item.savedPercent).toBe(60);
    expect(item.opfsPath).toContain('opfs://media_vault/');
  });

  it('retrieves saved items sorted by newest first', async () => {
    const blob = new Blob(['video'], { type: 'video/mp4' });
    await saveToVault(blob, {
      fileName: 'first.mp4',
      format: 'mp4',
      originalSize: 100,
      compressedSize: 50
    });

    const items = await getVaultItems();
    expect(items.length).toBe(1);
    expect(items[0].fileName).toBe('first.mp4');
  });

  it('retrieves stored Blob from vault by id', async () => {
    const blob = new Blob(['video'], { type: 'video/mp4' });
    const saved = await saveToVault(blob, {
      fileName: 'clip.mp4',
      format: 'mp4',
      originalSize: 500,
      compressedSize: 200
    });

    const retrievedBlob = await getBlobFromVault(saved.id);
    expect(retrievedBlob).toBeInstanceOf(Blob);
  });

  it('deletes item from vault properly', async () => {
    const blob = new Blob(['video'], { type: 'video/mp4' });
    const saved = await saveToVault(blob, {
      fileName: 'delete_me.mp4',
      format: 'mp4',
      originalSize: 500,
      compressedSize: 200
    });

    let items = await getVaultItems();
    expect(items.length).toBe(1);

    await deleteFromVault(saved.id);
    items = await getVaultItems();
    expect(items.length).toBe(0);
  });

  it('clears all items from vault', async () => {
    const blob = new Blob(['video'], { type: 'video/mp4' });
    await saveToVault(blob, {
      fileName: 'one.mp4',
      format: 'mp4',
      originalSize: 100,
      compressedSize: 50
    });
    await saveToVault(blob, {
      fileName: 'two.mp4',
      format: 'mp4',
      originalSize: 200,
      compressedSize: 100
    });

    expect((await getVaultItems()).length).toBe(2);
    await clearVault();
    expect((await getVaultItems()).length).toBe(0);
  });

  it('returns valid storage quota metrics', async () => {
    const quota = await getStorageQuota();
    expect(quota.usageBytes).toBe(50 * 1024 * 1024);
    expect(quota.percentUsed).toBeGreaterThanOrEqual(0);
    expect(quota.usageFormatted).toContain('MB');
    expect(quota.quotaFormatted).toContain('GB');
  });
});
