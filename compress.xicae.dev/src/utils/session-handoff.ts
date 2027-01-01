// session-handoff.ts - High-speed (< 15ms) file handoff via IndexedDB
const DB_NAME = 'compress_xicae_session_db';
const DB_VERSION = 2;
const STORE_HANDOFF = 'handoff_store';
const STORE_SESSION = 'active_session';
const SESSION_KEY = 'active_session_file';

let memoryFallback: File | null = null;
let dbPromise: Promise<IDBDatabase | null> | null = null;

function getHandoffDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_HANDOFF)) {
            db.createObjectStore(STORE_HANDOFF);
          }
          if (!db.objectStoreNames.contains(STORE_SESSION)) {
            db.createObjectStore(STORE_SESSION);
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  return dbPromise;
}

/**
 * Stores the File object into browser IndexedDB (< 15ms) for cross-route handoff.
 * Waits for transaction completion to prevent aborts during immediate route navigation.
 */
export async function saveActiveSessionFile(file: File): Promise<void> {
  memoryFallback = file;
  const db = await getHandoffDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const stores = [STORE_HANDOFF, STORE_SESSION].filter((s) => db.objectStoreNames.contains(s));
      if (stores.length === 0) {
        resolve();
        return;
      }

      const tx = db.transaction(stores, 'readwrite');
      stores.forEach((storeName) => {
        try {
          const store = tx.objectStore(storeName);
          try {
            store.put(file, SESSION_KEY);
          } catch {
            const blob = file.slice(0, file.size, file.type);
            store.put({ blob, name: file.name, type: file.type, lastModified: file.lastModified }, SESSION_KEY);
          }
        } catch {
          // ignore individual store put errors
        }
      });

      if ('oncomplete' in tx) {
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } else {
        resolve();
      }
    } catch {
      resolve();
    }
  });
}

/**
 * Retrieves the stored file without purging it from the store.
 */
export async function getActiveSessionFile(): Promise<File | null> {
  const db = await getHandoffDB();
  if (!db) return memoryFallback;

  return new Promise((resolve) => {
    try {
      const stores = [STORE_HANDOFF, STORE_SESSION].filter((s) => db.objectStoreNames.contains(s));
      if (stores.length === 0) {
        resolve(memoryFallback);
        return;
      }

      const tx = db.transaction(stores, 'readonly');
      let found: File | null = null;

      const checkNext = (idx: number) => {
        if (idx >= stores.length || found) {
          resolve(found || memoryFallback);
          return;
        }

        try {
          const store = tx.objectStore(stores[idx]);
          const req = store.get(SESSION_KEY);
          req.onsuccess = () => {
            const res = req.result;
            if (res instanceof File) {
              found = res;
              resolve(found);
            } else if (res && res.file instanceof File) {
              found = res.file;
              resolve(found);
            } else if (res && res.blob instanceof Blob) {
              found = new File([res.blob], res.name || 'media_file', {
                type: res.type || res.blob.type,
                lastModified: res.lastModified || Date.now()
              });
              resolve(found);
            } else if (res instanceof Blob) {
              found = new File([res], 'session_media', { type: res.type });
              resolve(found);
            } else {
              checkNext(idx + 1);
            }
          };
          req.onerror = () => checkNext(idx + 1);
        } catch {
          checkNext(idx + 1);
        }
      };

      checkNext(0);
    } catch {
      resolve(memoryFallback);
    }
  });
}

/**
 * Retrieves the stored handoff file. Retains in IndexedDB so destination components
 * and subsequent page reloads can reliably access the active media file.
 */
export async function consumeActiveSessionFile(): Promise<File | null> {
  const file = await getActiveSessionFile();
  if (typeof indexedDB === 'undefined') {
    memoryFallback = null;
  }
  return file;
}

/**
 * Clears the active session file from both IndexedDB and memory on explicit file reset.
 */
export async function clearActiveSessionFile(): Promise<void> {
  memoryFallback = null;
  const db = await getHandoffDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const stores = [STORE_HANDOFF, STORE_SESSION].filter((s) => db.objectStoreNames.contains(s));
      if (stores.length === 0) {
        resolve();
        return;
      }

      const tx = db.transaction(stores, 'readwrite');
      stores.forEach((storeName) => {
        try {
          const store = tx.objectStore(storeName);
          store.delete(SESSION_KEY);
        } catch {
          // ignore individual delete error
        }
      });

      if ('oncomplete' in tx) {
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } else {
        resolve();
      }
    } catch {
      resolve();
    }
  });
}

/**
 * Detects file type instantly and returns the targeted compression route.
 */
export function detectRedirectTarget(file: File, langPrefix: string = ''): string {
  const subpathBase =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/compress')
      ? '/compress'
      : '';
  const prefix = langPrefix ? `${subpathBase}/${langPrefix}` : subpathBase;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();

  // Video (.mp4, .mov, .webm, .mkv, .avi, .gif)
  if (
    name.endsWith('.mp4') ||
    name.endsWith('.mov') ||
    name.endsWith('.webm') ||
    name.endsWith('.mkv') ||
    name.endsWith('.avi') ||
    name.endsWith('.m4v') ||
    name.endsWith('.gif') ||
    type === 'image/gif' ||
    type.startsWith('video/')
  ) {
    return `${prefix}/compress/mp4`;
  }

  // Image (.jpg, .jpeg, .png, .webp, .avif, .heic, .heif, .svg)
  if (
    name.endsWith('.jpg') ||
    name.endsWith('.jpeg') ||
    name.endsWith('.png') ||
    name.endsWith('.webp') ||
    name.endsWith('.avif') ||
    name.endsWith('.heic') ||
    name.endsWith('.heif') ||
    name.endsWith('.svg') ||
    type.startsWith('image/')
  ) {
    return `${prefix}/compress/webp`;
  }

  // PDF (.pdf)
  if (name.endsWith('.pdf') || type === 'application/pdf') {
    return `${subpathBase}/compress/pdf`;
  }

  // Audio (.mp3, .wav, .m4a, .flac, .ogg, .aac)
  if (
    name.endsWith('.mp3') ||
    name.endsWith('.wav') ||
    name.endsWith('.m4a') ||
    name.endsWith('.flac') ||
    name.endsWith('.ogg') ||
    name.endsWith('.aac') ||
    type.startsWith('audio/')
  ) {
    return `${subpathBase}/studio/audio`;
  }

  // Default fallback
  return `${prefix}/compress/mp4`;
}
