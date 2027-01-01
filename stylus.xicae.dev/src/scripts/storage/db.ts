import type { Page, WorkspaceSettings, PageCommit } from '../../types/workspace';
import { getDefaultPages } from './defaultData';

const DB_NAME = 'stylus_workspace_db';
const DB_VERSION = 2;
const PAGES_STORE = 'pages';
const SETTINGS_STORE = 'settings';
const COMMITS_STORE = 'commits';

export class WorkspaceDB {
  private db: IDBDatabase | null = null;
  private memoryPages: Map<string, Page> = new Map();
  private memoryCommits: Map<string, PageCommit> = new Map();
  private memorySettings: WorkspaceSettings = {
    activePageId: 'page_welcome',
    sidebarOpen: true,
    fullWidth: false,
    theme: 'dark',
  };

  public async init(): Promise<void> {
    if (typeof window === 'undefined' || !window.indexedDB) {
      this.populateMemoryDefaults();
      return;
    }

    return new Promise((resolve) => {
      let settled = false;
      const fallbackTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.populateMemoryDefaults();
          resolve();
        }
      }, 3000);

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(PAGES_STORE)) {
          db.createObjectStore(PAGES_STORE, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
          db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(COMMITS_STORE)) {
          const store = db.createObjectStore(COMMITS_STORE, { keyPath: 'id' });
          store.createIndex('by_page', 'pageId', { unique: false });
        }
      };

      request.onsuccess = async (event) => {
        if (settled) return;
        this.db = (event.target as IDBOpenDBRequest).result;
        const existingPages = await this.getAllPages();
        if (existingPages.length === 0) {
          const defaults = getDefaultPages();
          for (const page of defaults) {
            await this.savePage(page);
          }
        }
        clearTimeout(fallbackTimer);
        settled = true;
        resolve();
      };

      request.onerror = () => {
        if (settled) return;
        clearTimeout(fallbackTimer);
        settled = true;
        this.populateMemoryDefaults();
        resolve();
      };

      request.onblocked = () => {
        if (settled) return;
        clearTimeout(fallbackTimer);
        settled = true;
        this.populateMemoryDefaults();
        resolve();
      };
    });
  }

  private populateMemoryDefaults(): void {
    const defaults = getDefaultPages();
    for (const page of defaults) {
      this.memoryPages.set(page.id, page);
    }
  }

  public async getAllPages(): Promise<Page[]> {
    if (!this.db) {
      return Array.from(this.memoryPages.values());
    }

    return new Promise((resolve) => {
      const tx = this.db!.transaction(PAGES_STORE, 'readonly');
      const store = tx.objectStore(PAGES_STORE);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve(Array.from(this.memoryPages.values()));
    });
  }

  public async getPage(id: string): Promise<Page | null> {
    if (!this.db) return this.memoryPages.get(id) || null;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(PAGES_STORE, 'readonly');
      const store = tx.objectStore(PAGES_STORE);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(this.memoryPages.get(id) || null);
    });
  }

  public async savePage(page: Page): Promise<void> {
    page.updatedAt = Date.now();
    this.memoryPages.set(page.id, page);

    if (!this.db) return;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(PAGES_STORE, 'readwrite');
      const store = tx.objectStore(PAGES_STORE);
      store.put(page);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  public async deletePage(id: string): Promise<void> {
    this.memoryPages.delete(id);
    if (!this.db) return;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(PAGES_STORE, 'readwrite');
      const store = tx.objectStore(PAGES_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  public async getCommits(pageId: string): Promise<PageCommit[]> {
    const sortDesc = (items: PageCommit[]) =>
      items.filter((c) => c.pageId === pageId).sort((a, b) => b.createdAt - a.createdAt);

    if (!this.db || !this.db.objectStoreNames.contains(COMMITS_STORE)) {
      return sortDesc(Array.from(this.memoryCommits.values()));
    }

    return new Promise((resolve) => {
      const tx = this.db!.transaction(COMMITS_STORE, 'readonly');
      const store = tx.objectStore(COMMITS_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve(sortDesc(req.result || []));
      req.onerror = () => resolve(sortDesc(Array.from(this.memoryCommits.values())));
    });
  }

  public async saveCommit(commit: PageCommit): Promise<void> {
    this.memoryCommits.set(commit.id, commit);
    if (!this.db || !this.db.objectStoreNames.contains(COMMITS_STORE)) return;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(COMMITS_STORE, 'readwrite');
      tx.objectStore(COMMITS_STORE).put(commit);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  public async deleteCommit(commitId: string): Promise<void> {
    this.memoryCommits.delete(commitId);
    if (!this.db || !this.db.objectStoreNames.contains(COMMITS_STORE)) return;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(COMMITS_STORE, 'readwrite');
      tx.objectStore(COMMITS_STORE).delete(commitId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  public async getSettings(): Promise<WorkspaceSettings> {
    if (!this.db) return this.memorySettings;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(SETTINGS_STORE, 'readonly');
      const store = tx.objectStore(SETTINGS_STORE);
      const request = store.get('workspace_config');

      request.onsuccess = () => {
        if (request.result && request.result.value) {
          resolve(request.result.value);
        } else {
          resolve(this.memorySettings);
        }
      };
      request.onerror = () => resolve(this.memorySettings);
    });
  }

  public async saveSettings(settings: WorkspaceSettings): Promise<void> {
    this.memorySettings = settings;
    if (!this.db) return;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(SETTINGS_STORE, 'readwrite');
      const store = tx.objectStore(SETTINGS_STORE);
      store.put({ key: 'workspace_config', value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  public async exportAllAsJson(): Promise<string> {
    const pages = await this.getAllPages();
    const settings = await this.getSettings();
    return JSON.stringify({ version: '1.0', exportedAt: Date.now(), settings, pages }, null, 2);
  }

  public async importFromJson(jsonStr: string): Promise<boolean> {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object' || !parsed.pages || !Array.isArray(parsed.pages)) return false;
      for (const page of parsed.pages) {
        if (page && page.id && typeof page.title === 'string' && Array.isArray(page.blocks)) {
          await this.savePage(page);
        }
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        const existing = await this.getSettings();
        await this.saveSettings({ ...existing, ...parsed.settings });
      }
      return true;
    } catch {
      return false;
    }
  }
}

export const workspaceDb = new WorkspaceDB();
