import type { VaultMetadata, StorageQuotaInfo } from '../types/vault';
import { formatBytes } from '../utils/media-detection';

const DB_NAME = 'compress_xicae_vault_db';
const DB_VERSION = 1;
const STORE_NAME = 'vault_meta';
const OPFS_VAULT_DIR = 'media_vault';

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not supported in this environment.'));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function getVaultDirectory(): Promise<FileSystemDirectoryHandle | null> {
  if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.getDirectory) {
    return null;
  }
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle(OPFS_VAULT_DIR, { create: true });
  } catch (err) {
    console.warn('OPFS not accessible, falling back to IDB', err);
    return null;
  }
}

/**
 * Saves a compressed output Blob into OPFS disk storage with IndexedDB metadata.
 */
export async function saveToVault(
  blob: Blob,
  meta: Omit<VaultMetadata, 'id' | 'timestamp' | 'opfsPath' | 'savedPercent'>
): Promise<VaultMetadata> {
  const id = `vault-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const cleanFileName = meta.fileName.replace(/[/\\?%*:|"<>]/g, '_');
  const opfsFileName = `${id}_${cleanFileName}`;
  let opfsPath = `opfs://${OPFS_VAULT_DIR}/${opfsFileName}`;

  const vaultDir = await getVaultDirectory();
  if (vaultDir) {
    try {
      const fileHandle = await vaultDir.getFileHandle(opfsFileName, { create: true });
      if ('createWritable' in fileHandle) {
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
      }
    } catch (fsErr: any) {
      if (fsErr?.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded: Unable to save to device vault. Please clear old items.');
      }
      throw new Error(`Failed to write to OPFS vault: ${fsErr?.message || 'Storage error'}`);
    }
  }

  const savedPercent =
    meta.originalSize > 0 && meta.compressedSize < meta.originalSize
      ? Math.max(0, Math.round((1 - meta.compressedSize / meta.originalSize) * 100))
      : 0;

  const item: VaultMetadata = {
    ...meta,
    id,
    timestamp: Date.now(),
    opfsPath,
    savedPercent
  };

  const db = await getDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    // If OPFS is unsupported, store blob directly in IDB item
    const record = vaultDir ? item : { ...item, fallbackBlob: blob };
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  notifyVaultUpdate();
  return item;
}

/**
 * Returns all saved metadata records ordered by newest first.
 */
export async function getVaultItems(): Promise<VaultMetadata[]> {
  try {
    const db = await getDB();
    return await new Promise<VaultMetadata[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as VaultMetadata[]) || [];
        items.sort((a, b) => b.timestamp - a.timestamp);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    return [];
  }
}

/**
 * Retrieves the stored Blob from OPFS (or IDB fallback) by ID.
 */
export async function getBlobFromVault(id: string): Promise<Blob | null> {
  const db = await getDB();
  const meta = await new Promise<any>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (!meta) return null;
  if (meta.fallbackBlob instanceof Blob) {
    return meta.fallbackBlob;
  }

  const vaultDir = await getVaultDirectory();
  if (vaultDir) {
    try {
      const cleanFileName = meta.fileName.replace(/[/\\?%*:|"<>]/g, '_');
      const opfsFileName = `${meta.id}_${cleanFileName}`;
      const fileHandle = await vaultDir.getFileHandle(opfsFileName, { create: false });
      return await fileHandle.getFile();
    } catch (err) {
      console.warn('Failed to read from OPFS handle', err);
    }
  }
  return null;
}

/**
 * Deletes a file entry from OPFS and removes its IndexedDB metadata.
 */
export async function deleteFromVault(id: string): Promise<void> {
  const db = await getDB();
  const meta = await new Promise<any>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  if (meta) {
    const vaultDir = await getVaultDirectory();
    if (vaultDir) {
      try {
        const cleanFileName = meta.fileName.replace(/[/\\?%*:|"<>]/g, '_');
        const opfsFileName = `${meta.id}_${cleanFileName}`;
        await vaultDir.removeEntry(opfsFileName);
      } catch (err) {
        // Entry might already be gone
      }
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    notifyVaultUpdate();
  }
}

/**
 * Permanently clears all files from OPFS and purges metadata.
 */
export async function clearVault(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.getDirectory) {
    try {
      const root = await navigator.storage.getDirectory();
      await root.removeEntry(OPFS_VAULT_DIR, { recursive: true });
    } catch (err) {
      // Directory may not exist yet
    }
  }

  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Error clearing IDB vault store', err);
  }

  notifyVaultUpdate();
}

/**
 * Queries current device sandbox quota and returns formatted consumption.
 */
export async function getStorageQuota(): Promise<StorageQuotaInfo> {
  let usage = 0;
  let quota = 10 * 1024 * 1024 * 1024; // 10 GB standard fallback

  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      usage = estimate.usage || 0;
      quota = estimate.quota || quota;
    } catch (err) {
      // Fallback
    }
  }

  const percentUsed = quota > 0 ? Math.min(100, Math.round((usage / quota) * 100)) : 0;

  return {
    usageBytes: usage,
    quotaBytes: quota,
    percentUsed,
    usageFormatted: formatBytes(usage),
    quotaFormatted: formatBytes(quota)
  };
}

function notifyVaultUpdate(): void {
  if (typeof window !== 'undefined') {
    getVaultItems().then((items) => {
      window.dispatchEvent(
        new CustomEvent('compress:vault-updated', {
          detail: { items, count: items.length }
        })
      );
    });
  }
}

// Auto-listen to global compression completions
if (typeof window !== 'undefined') {
  window.addEventListener('compress:job-complete', (async (e: Event) => {
    const data = (e as CustomEvent).detail;
    if (!data || !data.blob) return;

    try {
      await saveToVault(data.blob, {
        fileName: data.fileName || 'compressed_output',
        format: data.format || 'bin',
        originalSize: data.originalSize || data.blob.size,
        compressedSize: data.compressedSize || data.blob.size,
        duration: data.duration
      });
    } catch (err) {
      console.warn('Auto-vault persist failed', err);
    }
  }) as EventListener);
}
