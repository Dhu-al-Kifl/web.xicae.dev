/**
 * Virtual File System (VFS) State Manager
 * Synchronizes in-memory files with OPFS and UI components
 * Strictly < 300 lines rule.
 */
import { storage } from '../storage/opfs';
import { inferLanguage } from './languageInference';
import { normalizePath, isInternalPath } from '../storage/pathUtils';
import { isBinaryPath } from '../storage/binaryUtils';
import type { VFSFile, VirtualFile, VFSListener } from './vfsTypes';
import { VFSTabState } from './vfsTabState';

export type { VFSFile, VirtualFile, VFSListener };
export { inferLanguage, normalizePath, isInternalPath };

const ROOT_PROJECT_IDS = new Set([
  'default', 'webcode', 'bash', 'c', 'cpp', 'go', 'html', 'javascript',
  'lua', 'markdown', 'php', 'python', 'ruby', 'rust', 'sqlite', 'typescript'
]);

class VFSManager {
  public storage = storage;
  private files: VFSFile[] = [];
  private tabs = new VFSTabState();
  private listeners: Set<VFSListener> = new Set();
  private currentProjectId = 'default';
  private saveDebounceTimers: Map<string, any> = new Map();

  public isInternal(path: string): boolean { return isInternalPath(path); }
  public getProjectId(): string { return this.currentProjectId; }
  public setProjectId(id: string) { this.currentProjectId = id || 'default'; }

  public getStorageKey(localName: string): string {
    const clean = normalizePath(localName);
    if (!clean) return '';
    return ROOT_PROJECT_IDS.has(this.currentProjectId)
      ? clean
      : `projects/${this.currentProjectId}/${clean}`;
  }

  public getUserFiles(): VFSFile[] {
    return this.files.filter(f => !this.isInternal(f.name) && !f.name.endsWith('/.keep') && f.name !== '.keep');
  }

  public getUserFileCount(): number {
    return this.getUserFiles().length;
  }

  public getFolders(): string[] {
    const folders = new Set<string>();
    for (const f of this.files) {
      if (this.isInternal(f.name)) continue;
      const parts = f.name.split('/');
      if (parts.length > 1) {
        let acc = '';
        for (let i = 0; i < parts.length - 1; i++) {
          acc = acc ? `${acc}/${parts[i]}` : parts[i];
          folders.add(acc);
        }
      }
    }
    return Array.from(folders).sort((a, b) => a.localeCompare(b));
  }

  public async createFolder(folderPath: string): Promise<boolean> {
    const clean = normalizePath(folderPath);
    if (!clean) return false;
    const markerPath = `${clean}/.keep`;
    if (this.files.some(f => f.id === markerPath || f.id.startsWith(`${clean}/`))) {
      this.notify();
      return true;
    }
    await this.createFile(markerPath, 'plaintext', '', false);
    return true;
  }

  public async refresh(defaultLangId = 'javascript', defaultExt = '.js', defaultCode = '') {
    await this.flush();
    await this.loadProjectFiles(defaultLangId, defaultExt, defaultCode, this.currentProjectId);
  }

  public async switchProject(projectId: string, defaultLangId = 'javascript', defaultExt = '.js', defaultCode = '') {
    await this.flush();
    this.currentProjectId = projectId || 'default';
    await this.loadProjectFiles(defaultLangId, defaultExt, defaultCode, this.currentProjectId);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('webcode:project-changed', {
        detail: { projectId: this.currentProjectId, files: this.files }
      }));
    }
  }

  public async init(defaultLangId = 'javascript', defaultExt = '.js', defaultCode = '', projectId?: string) {
    this.listeners.clear();
    if (projectId) this.currentProjectId = projectId;
    await this.loadProjectFiles(defaultLangId, defaultExt, defaultCode, this.currentProjectId);
  }

  private async loadProjectFiles(defaultLangId = 'javascript', defaultExt = '.js', defaultCode = '', projectId?: string) {
    this.files = [];
    if (projectId) this.currentProjectId = projectId;

    const keys = await storage.listFiles();
    const targetFilename = defaultExt === '.html' ? 'index.html' : defaultExt === '.md' ? 'README.md' : `main${defaultExt}`;
    let targetExists = false;
    const isRootProject = ROOT_PROJECT_IDS.has(this.currentProjectId);
    const projectPrefix = isRootProject ? '' : `projects/${this.currentProjectId}/`;

    for (const rawKey of keys) {
      const key = normalizePath(rawKey);
      if (!key) continue;

      if (projectPrefix) {
        if (!key.startsWith(projectPrefix)) continue;
        const localName = key.slice(projectPrefix.length);
        if (!localName) continue;
        const content = await storage.readFile(key);
        if (content !== null) {
          const langId = inferLanguage(localName);
          const binary = isBinaryPath(localName);
          this.files.push({ id: localName, name: localName, content, languageId: langId, isBinary: binary });
          if (localName === targetFilename) targetExists = true;
        }
      } else {
        if (key.startsWith('projects/')) continue;
        const content = await storage.readFile(key);
        if (content !== null) {
          const langId = inferLanguage(key);
          const binary = isBinaryPath(key);
          this.files.push({ id: key, name: key, content, languageId: binary ? 'plaintext' : langId, isBinary: binary });
          if (key === targetFilename) targetExists = true;
        }
      }
    }

    const cleanDefaultCode = (defaultCode.includes('%20') || defaultCode.includes('%23')) ? decodeURIComponent(defaultCode) : defaultCode;
    if (this.getUserFileCount() === 0 && !targetExists) {
      await this.createFile(targetFilename, defaultLangId, cleanDefaultCode);
    } else {
      const preferred = targetExists ? targetFilename : (this.getUserFiles()[0]?.id || undefined);
      this.tabs.syncWithFiles(this.files, preferred);
    }

    this.notify();
  }

  public getOpenTabs(): VFSFile[] {
    return this.tabs.getOpenTabs(this.files);
  }

  public closeTab(fileId: string) {
    this.tabs.closeTab(fileId, this.files);
    this.notify();
  }

  public closeOtherTabs(fileId: string) {
    this.tabs.closeOtherTabs(fileId);
    this.notify();
  }

  public closeAllTabs() {
    this.tabs.closeAllTabs();
    this.notify();
  }

  public async clearWorkspace() {
    for (const timer of this.saveDebounceTimers.values()) clearTimeout(timer);
    this.saveDebounceTimers.clear();

    for (const f of [...this.files]) {
      await storage.deleteFile(this.getStorageKey(f.id));
    }
    this.files = [];
    this.tabs.reset();
    this.notify();
  }

  public subscribe(listener: VFSListener) {
    this.listeners.add(listener);
    listener(this.files, this.tabs.activeFileId, this.tabs.splitActiveFileId);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.files, this.tabs.activeFileId, this.tabs.splitActiveFileId);
    }
  }

  public async createFile(name: string, languageId?: string, content: string = '', shouldActivate: boolean = true) {
    const cleanName = normalizePath(name);
    if (!cleanName) return null;

    const isInternal = this.isInternal(cleanName);
    const willActivate = shouldActivate && !isInternal;

    const existing = this.files.find(f => f.id === cleanName);
    if (existing) {
      if (willActivate) {
        this.tabs.activate(existing.id, this.files);
      }
      this.notify();
      return existing;
    }

    const lang = languageId || inferLanguage(cleanName);
    const binary = isBinaryPath(cleanName);
    const newFile: VFSFile = { id: cleanName, name: cleanName, content, languageId: lang, isBinary: binary };
    this.files.push(newFile);

    if (willActivate) {
      this.tabs.activate(newFile.id, this.files);
    }
    await storage.saveFile(this.getStorageKey(cleanName), content);
    this.syncExternalWrite(cleanName, content);
    this.notify();
    return newFile;
  }

  private syncExternalWrite(path: string, content: string) {
    if (typeof window !== 'undefined' && (window as any).__webcodeFsSyncWrite) {
      (window as any).__webcodeFsSyncWrite(path, content);
    }
  }

  private syncExternalDelete(path: string) {
    if (typeof window !== 'undefined' && (window as any).__webcodeFsSyncDelete) {
      (window as any).__webcodeFsSyncDelete(path);
    }
  }

  public async renameFile(oldId: string, newName: string): Promise<boolean> {
    const cleanOld = normalizePath(oldId);
    const cleanNew = normalizePath(newName);
    if (!cleanNew || cleanOld === cleanNew) return false;

    const file = this.files.find(f => f.id === cleanOld);
    if (!file) return false;

    if (this.files.some(f => f.id === cleanNew)) {
      console.warn(`[VFS] A file named "${cleanNew}" already exists.`);
      return false;
    }

    if (this.saveDebounceTimers.has(cleanOld)) {
      clearTimeout(this.saveDebounceTimers.get(cleanOld));
      this.saveDebounceTimers.delete(cleanOld);
    }

    const content = file.content;
    const newLang = inferLanguage(cleanNew);

    const from = this.getStorageKey(cleanOld);
    const to = this.getStorageKey(cleanNew);
    await storage.saveFile(to, content);
    if (!this.files.includes(file) || file.content !== content || await storage.readFile(to) !== content) return false;
    await storage.deleteFile(from);
    if (!this.files.includes(file)) return false;
    this.syncExternalDelete(cleanOld);
    this.syncExternalWrite(cleanNew, content);

    file.id = cleanNew;
    file.name = cleanNew;
    file.languageId = newLang;
    file.isBinary = isBinaryPath(cleanNew);

    this.tabs.onFileRenamed(cleanOld, cleanNew);
    this.notify();
    return true;
  }

  public async renameFolder(oldFolder: string, newFolder: string): Promise<number> {
    const cleanOld = normalizePath(oldFolder);
    const cleanNew = normalizePath(newFolder);
    if (!cleanOld || !cleanNew || cleanOld === cleanNew) return 0;
    const targets = this.files.filter(f => f.id === cleanOld || f.id.startsWith(`${cleanOld}/`));
    let moved = 0;
    for (const f of targets) {
      const nextPath = f.id === cleanOld ? cleanNew : `${cleanNew}/${f.id.slice(cleanOld.length + 1)}`;
      if (await this.renameFile(f.id, nextPath)) moved++;
    }
    return moved;
  }

  public async deleteFolder(folderPath: string): Promise<number> {
    const clean = normalizePath(folderPath);
    if (!clean) return 0;
    const targets = this.files.filter(f => f.id.startsWith(`${clean}/`));
    const remainingUser = this.getUserFiles().filter(f => !f.id.startsWith(`${clean}/`));
    if (remainingUser.length === 0 && this.getUserFiles().length > 0) return 0;
    let deleted = 0;
    for (const f of targets) {
      await this.deleteFile(f.id);
      deleted++;
    }
    this.syncExternalDelete(clean);
    return deleted;
  }

  public async duplicateFile(id: string): Promise<VFSFile | null> {
    const cleanId = normalizePath(id);
    const file = this.files.find(f => f.id === cleanId);
    if (!file) return null;

    const parts = file.name.split('.');
    const ext = parts.length > 1 ? `.${parts.pop()}` : '';
    const baseName = parts.join('.');
    const copyName = `${baseName}_copy${ext}`;

    return this.createFile(copyName, file.languageId, file.content);
  }

  public updateFileContent(id: string, content: string) {
    const cleanId = normalizePath(id);
    const file = this.files.find(f => f.id === cleanId);
    if (file) {
      if (file.content === content) return;
      file.content = content;
      if (this.saveDebounceTimers.has(cleanId)) {
        clearTimeout(this.saveDebounceTimers.get(cleanId));
      }
      const timer = setTimeout(() => {
        storage.saveFile(this.getStorageKey(cleanId), content);
        this.syncExternalWrite(cleanId, content);
        this.saveDebounceTimers.delete(cleanId);
      }, 350);
      this.saveDebounceTimers.set(cleanId, timer);
    }
  }

  public updateActiveFile(content: string) {
    const active = this.tabs.activeFileId;
    if (active) this.updateFileContent(active, content);
  }

  public setActiveFile(id: string) {
    this.tabs.activate(id, this.files);
    this.notify();
  }

  public async flush(id?: string): Promise<void> {
    if (id) {
      const cleanId = normalizePath(id);
      const timer = this.saveDebounceTimers.get(cleanId);
      if (timer) {
        clearTimeout(timer);
        this.saveDebounceTimers.delete(cleanId);
        const file = this.files.find(f => f.id === cleanId);
        if (file) {
          await storage.saveFile(this.getStorageKey(cleanId), file.content);
          this.syncExternalWrite(cleanId, file.content);
        }
      }
    } else {
      const entries = Array.from(this.saveDebounceTimers.entries());
      this.saveDebounceTimers.clear();
      for (const [fileId, timer] of entries) {
        clearTimeout(timer);
        const file = this.files.find(f => f.id === fileId);
        if (file) {
          await storage.saveFile(this.getStorageKey(fileId), file.content);
          this.syncExternalWrite(fileId, file.content);
        }
      }
    }
  }

  public async deleteFile(id: string) {
    const cleanId = normalizePath(id);
    if (this.saveDebounceTimers.has(cleanId)) {
      clearTimeout(this.saveDebounceTimers.get(cleanId));
      this.saveDebounceTimers.delete(cleanId);
    }
    this.files = this.files.filter(f => f.id !== cleanId);
    this.tabs.onFileDeleted(cleanId, this.files);
    await storage.deleteFile(this.getStorageKey(cleanId));
    this.syncExternalDelete(cleanId);
    this.notify();
  }

  public getActiveFile(): VFSFile | null {
    return this.tabs.getActiveFile(this.files);
  }

  public setSplitActiveFile(id: string | null) {
    if (this.tabs.setSplitActiveFile(id, this.files)) {
      this.notify();
    }
  }

  public getSplitActiveFile(): VFSFile | null {
    return this.tabs.getSplitActiveFile(this.files);
  }

  public getFiles() {
    return this.files;
  }
}

export const vfs = new VFSManager();
