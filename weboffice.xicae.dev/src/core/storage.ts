import type { DeckRecord, DocRecord, NoteRecord, WorkbookRecord, WorkspaceBackup } from './types';

const DB_NAME = 'xicae_weboffice_v2';
const DB_VERSION = 2;
const STORES = ['docs', 'workbooks', 'decks', 'notes', 'blobs'] as const;
type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase | null> | null = null;
const memFallback: Record<StoreName, Map<string, any>> = {
  docs: new Map(),
  workbooks: new Map(),
  decks: new Map(),
  notes: new Map(),
  blobs: new Map(),
};

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: 'id' });
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export function uid(prefix: string): string {
  const rand = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

async function listStore<T extends { updatedAt: number }>(store: StoreName): Promise<T[]> {
  const db = await openDb();
  if (!db) {
    return Array.from(memFallback[store].values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => {
        const items = (req.result || []) as T[];
        resolve(items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function getStoreItem<T>(store: StoreName, id: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return (memFallback[store].get(id) as T) || null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(id);
      req.onsuccess = () => resolve((req.result as T) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putStoreItem<T extends { id: string }>(store: StoreName, item: T): Promise<T> {
  const db = await openDb();
  memFallback[store].set(item.id, item);
  if (!db) return item;
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(item);
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
    } catch (err) {
      reject(err);
    }
  });
}

async function deleteStoreItem(store: StoreName, id: string): Promise<void> {
  memFallback[store].delete(id);
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** One-time safe migration from legacy localStorage keys (weboffice_docs_v1 / weboffice_workbook_v1). */
let migrated = false;
export async function migrateLegacyStorage(): Promise<void> {
  if (migrated || typeof localStorage === 'undefined') return;
  migrated = true;
  try {
    const flag = localStorage.getItem('weboffice_migrated_v2');
    if (flag === '1') return;

    const rawDocs = localStorage.getItem('weboffice_docs_v1');
    if (rawDocs) {
      const parsed = JSON.parse(rawDocs);
      if (Array.isArray(parsed)) {
        for (const d of parsed) {
          if (!d || typeof d !== 'object') continue;
          const doc: DocRecord = {
            id: String(d.id || uid('doc')),
            title: String(d.title || 'Untitled Document'),
            html: String(d.html || ''),
            markdown: String(d.markdown || ''),
            pageSize: d.pageSize === 'letter' ? 'letter' : 'a4',
            fontFamily: 'sans',
            preset: d.preset,
            comments: [],
            snapshots: [],
            createdAt: Number(d.updatedAt || Date.now()),
            updatedAt: Number(d.updatedAt || Date.now()),
          };
          await putStoreItem('docs', doc);
        }
      }
    }

    const rawWb = localStorage.getItem('weboffice_workbook_v1');
    if (rawWb) {
      const wb = JSON.parse(rawWb);
      if (wb && Array.isArray(wb.sheets)) {
        const sheets = wb.sheets.map((s: any, i: number) => {
          const cells: Record<string, string> = {};
          const matrix: any[][] = Array.isArray(s.matrix) ? s.matrix : [];
          matrix.forEach((row, r) => {
            if (!Array.isArray(row)) return;
            row.forEach((val, c) => {
              if (val !== '' && val !== null && val !== undefined) {
                cells[`${colLetter(c)}${r + 1}`] = String(val);
              }
            });
          });
          return {
            id: String(s.id || `sheet-${i + 1}`),
            name: String(s.name || `Sheet ${i + 1}`),
            rows: Math.max(40, matrix.length + 10),
            cols: Math.max(16, (matrix[0]?.length || 0) + 4),
            cells,
            styles: {},
            colWidths: {},
            freezeRow: true,
            freezeCol: false,
            rules: [],
          };
        });
        await putStoreItem<WorkbookRecord>('workbooks', {
          id: 'wb_legacy',
          title: String(wb.title || 'Migrated Workbook'),
          activeSheetId: String(wb.activeSheetId || sheets[0]?.id || 'sheet-1'),
          sheets,
          createdAt: Number(wb.updatedAt || Date.now()),
          updatedAt: Number(wb.updatedAt || Date.now()),
        });
      }
    }
    localStorage.setItem('weboffice_migrated_v2', '1');
  } catch {
    // Non-fatal: continue cleanly with empty or existing IndexedDB
  }
}

export function colLetter(idx: number): string {
  let n = idx + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - r) / 26);
  }
  return s;
}

export const db = {
  docs: {
    list: () => listStore<DocRecord>('docs'),
    get: (id: string) => getStoreItem<DocRecord>('docs', id),
    save: (doc: DocRecord) => putStoreItem('docs', { ...doc, updatedAt: Date.now() }),
    delete: (id: string) => deleteStoreItem('docs', id),
  },
  workbooks: {
    list: () => listStore<WorkbookRecord>('workbooks'),
    get: (id: string) => getStoreItem<WorkbookRecord>('workbooks', id),
    save: (wb: WorkbookRecord) => putStoreItem('workbooks', { ...wb, updatedAt: Date.now() }),
    delete: (id: string) => deleteStoreItem('workbooks', id),
  },
  decks: {
    list: () => listStore<DeckRecord>('decks'),
    get: (id: string) => getStoreItem<DeckRecord>('decks', id),
    save: (deck: DeckRecord) => putStoreItem('decks', { ...deck, updatedAt: Date.now() }),
    delete: (id: string) => deleteStoreItem('decks', id),
  },
  notes: {
    list: () => listStore<NoteRecord>('notes'),
    get: (id: string) => getStoreItem<NoteRecord>('notes', id),
    save: (note: NoteRecord) => putStoreItem('notes', { ...note, updatedAt: Date.now() }),
    delete: (id: string) => deleteStoreItem('notes', id),
  },
};

export async function exportWorkspaceBackup(): Promise<WorkspaceBackup> {
  const [docs, workbooks, decks, notes] = await Promise.all([
    db.docs.list(),
    db.workbooks.list(),
    db.decks.list(),
    db.notes.list(),
  ]);
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    docs,
    workbooks,
    decks,
    notes,
  };
}

// Validate before touching storage. Resolve conflicts inside the write transaction
// so a save in another tab cannot be overwritten between the check and the add.
export async function importWorkspaceBackup(backup: WorkspaceBackup, replace = false) {
  const stores = ['docs', 'workbooks', 'decks', 'notes'] as const;
  if (backup?.version !== 2) throw new Error('Unsupported backup version');
  const rows = stores.flatMap(store => {
    const items = backup[store];
    if (!Array.isArray(items)) throw new Error('Missing backup section');
    const ids = new Set<string>();
    return items.map(item => {
      if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id)
          || typeof item.title !== 'string' || !Number.isFinite(item.updatedAt)
          || (store === 'docs' && !('html' in item && typeof item.html === 'string'))
          || (store === 'notes' && !('content' in item && typeof item.content === 'string'))
          || (store === 'decks' && !('slides' in item && Array.isArray(item.slides)))
          || (store === 'workbooks' && !('sheets' in item && Array.isArray(item.sheets)
            && item.sheets.some(sheet => sheet?.id === item.activeSheetId)))) {
        throw new Error('Invalid backup record');
      }
      ids.add(item.id);
      return { store, item };
    });
  });
  const database = await openDb();
  if (!database) throw new Error('Storage unavailable');
  let copies = 0;
  let skipped = 0;
  const added: typeof rows = [];
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction([...stores], 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Restore aborted'));
    try {
      if (replace) for (const store of stores) tx.objectStore(store).clear();
      for (const { store, item } of rows) {
        const table = tx.objectStore(store);
        const read = table.get(item.id);
        read.onsuccess = () => {
          if (read.result && JSON.stringify(read.result) === JSON.stringify(item)) {
            skipped++;
            return;
          }
          const record = read.result
            ? { ...item, id: uid(store), title: item.title + ' (restored)' }
            : item;
          if (read.result) copies++;
          table.add(record);
          added.push({ store, item: record });
        };
      }
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
  if (replace) for (const store of stores) memFallback[store].clear();
  for (const { store, item } of added) memFallback[store].set(item.id, item);
  return { count: added.length, copies, skipped };
}

export async function getStorageEstimate(): Promise<{ usageBytes: number; quotaBytes: number }> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      return { usageBytes: est.usage || 0, quotaBytes: est.quota || 0 };
    } catch {}
  }
  return { usageBytes: 0, quotaBytes: 0 };
}

export async function listOpfsEntries(): Promise<Array<{ name: string; size: number }>> {
  if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return [];
  try {
    const root = await navigator.storage.getDirectory();
    const out: Array<{ name: string; size: number }> = [];
    for await (const [name, handle] of root as unknown as AsyncIterable<[string, FileSystemHandle]>) {
      if (handle.kind === 'file') {
        const f = await (handle as FileSystemFileHandle).getFile();
        out.push({ name, size: f.size });
      }
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

export async function readOpfsFile(name: string): Promise<File | null> {
  if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) return null;
  try {
    const root = await navigator.storage.getDirectory();
    const fh = await root.getFileHandle(name);
    return await fh.getFile();
  } catch {
    return null;
  }
}

export async function deleteOpfsFile(name: string): Promise<boolean> {
  if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) return false;
  try {
    const root = await navigator.storage.getDirectory();
    await root.removeEntry(name);
    return true;
  } catch {
    return false;
  }
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 2000);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

export function formatRelTime(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const sec = Math.floor(diff / 1000);
  if (sec < 10) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function safeFilename(title: string, ext: string): string {
  const clean = (title || 'untitled')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'untitled';
  return ext.startsWith('.') ? `${clean}${ext}` : `${clean}.${ext}`;
}

export async function savePendingPdf(file: File): Promise<void> {
  const bytes = await file.arrayBuffer();
  await putStoreItem('blobs', {
    id: 'pending_pdf',
    name: file.name,
    type: file.type || 'application/pdf',
    bytes,
    ts: Date.now(),
  } as any);
}

export async function consumePendingPdf(): Promise<File | null> {
  try {
    const rec = await getStoreItem<{ id: string; name: string; type: string; bytes: ArrayBuffer; ts: number }>('blobs', 'pending_pdf');
    await deleteStoreItem('blobs', 'pending_pdf');
    if (!rec || !rec.bytes || Date.now() - (rec.ts || 0) > 300000) return null;
    return new File([rec.bytes], rec.name || 'document.pdf', { type: rec.type || 'application/pdf' });
  } catch {
    return null;
  }
}
