/**
 * Web-Native Git & Source Control Engine for WebCode IDE
 * Manages working tree status, commit history, baselines, Gist export, and zip archiving.
 * Local storage in SafeStorage + IndexedDB. Zero cloud compute.
 * Strictly < 300 lines rule.
 */
import JSZip from 'jszip';
import { get, set } from 'idb-keyval';
import { vfs } from '../state/vfs';
import { storage } from '../storage/opfs';
import { safeStorage } from '../storage/safeStorage';
import { normalizePath } from '../storage/pathUtils';
import { isBinaryPath, isDataUrl, dataUrlToUint8Array } from '../storage/binaryUtils';

export type GitStatusType = 'M' | 'U' | 'D';
export interface GitFileStatus { path: string; status: GitStatusType; }
export interface GitCommit { hash: string; message: string; timestamp: number; }
export type GitListener = (status: GitFileStatus[], commits: GitCommit[]) => void;

const STORAGE_KEY_BASELINE = 'webcode_git_baseline';
const STORAGE_KEY_COMMITS = 'webcode_git_commits';
const STORAGE_KEY_PAT = 'webcode_github_pat';

export class GitManager {
  private baseline: Map<string, string> | null = null;
  private commits: GitCommit[] = [];
  private listeners: Set<GitListener> = new Set();

  constructor() {
    this.loadFromStorage();
    if (typeof window !== 'undefined') {
      vfs.subscribe((files) => {
        const userFiles = vfs.getUserFiles();
        if (this.baseline === null && userFiles.length > 0) {
          this.initBaseline();
        } else {
          this.notify();
        }
      });
    }
  }

  private loadFromStorage(): void {
    const rawCommits = safeStorage.getItem(STORAGE_KEY_COMMITS);
    const rawBaseline = safeStorage.getItem(STORAGE_KEY_BASELINE);

    try {
      this.commits = rawCommits ? JSON.parse(rawCommits) : [];
    } catch { this.commits = []; }

    try {
      this.baseline = rawBaseline ? new Map(Object.entries(JSON.parse(rawBaseline))) : null;
    } catch { this.baseline = null; }

    // Secondary load from IndexedDB Level 2
    if (typeof indexedDB !== 'undefined') {
      Promise.all([
        get<string>(STORAGE_KEY_COMMITS),
        get<string>(STORAGE_KEY_BASELINE)
      ]).then(([idbCommits, idbBaseline]) => {
        let changed = false;
        if (idbCommits && this.commits.length === 0) {
          try {
            this.commits = JSON.parse(idbCommits);
            changed = true;
          } catch {}
        }
        if (idbBaseline && this.baseline === null) {
          try {
            this.baseline = new Map(Object.entries(JSON.parse(idbBaseline)));
            changed = true;
          } catch {}
        }
        if (changed) this.notify();
      }).catch(() => {});
    }
  }

  private saveToStorage(): void {
    const serializedCommits = JSON.stringify(this.commits);
    safeStorage.setItem(STORAGE_KEY_COMMITS, serializedCommits);
    if (typeof indexedDB !== 'undefined') {
      set(STORAGE_KEY_COMMITS, serializedCommits).catch(() => {});
    }

    if (this.baseline) {
      const obj: Record<string, string> = {};
      for (const [k, v] of this.baseline.entries()) obj[k] = v;
      const serializedBaseline = JSON.stringify(obj);
      safeStorage.setItem(STORAGE_KEY_BASELINE, serializedBaseline);
      if (typeof indexedDB !== 'undefined') {
        set(STORAGE_KEY_BASELINE, serializedBaseline).catch(() => {});
      }
    }
  }

  public initBaseline(files?: Array<{ name: string; content: string }>): void {
    this.baseline = new Map<string, string>();
    const fileList = files || vfs.getUserFiles();
    for (const f of fileList) {
      this.baseline.set(normalizePath(f.name), f.content);
    }
    this.saveToStorage();
    this.notify();
  }

  private ensureBaseline(): void {
    if (this.baseline === null) {
      const current = vfs.getUserFiles();
      if (current.length > 0) this.initBaseline(current);
    }
  }

  public getStatus(): Array<{ path: string; status: 'M' | 'U' | 'D' }> {
    this.ensureBaseline();
    const currentFiles = vfs.getUserFiles();
    const currentMap = new Map(currentFiles.map(f => [normalizePath(f.name), f.content]));
    const results: GitFileStatus[] = [];
    if (!this.baseline) return results;

    // Check baseline for Modified or Deleted files
    for (const [path, baseContent] of this.baseline.entries()) {
      if (vfs.isInternal(path)) continue;
      if (!currentMap.has(path)) {
        results.push({ path, status: 'D' });
      } else if (currentMap.get(path) !== baseContent) {
        results.push({ path, status: 'M' });
      }
    }

    // Check current files for Untracked files
    for (const [path] of currentMap.entries()) {
      if (!this.baseline.has(path)) {
        results.push({ path, status: 'U' });
      }
    }

    return results.sort((a, b) => a.path.localeCompare(b.path));
  }

  public commit(message: string): { hash: string; message: string; timestamp: number } {
    this.ensureBaseline();
    const cleanMsg = message?.trim() || `Commit on ${new Date().toLocaleDateString()}`;
    const hash = Math.random().toString(16).substring(2, 9);
    const newCommit: GitCommit = { hash, message: cleanMsg, timestamp: Date.now() };

    this.baseline = new Map<string, string>();
    const currentFiles = vfs.getUserFiles();
    for (const f of currentFiles) {
      this.baseline.set(normalizePath(f.name), f.content);
    }

    this.commits.unshift(newCommit);
    this.saveToStorage();
    this.notify();
    return newCommit;
  }

  public getCommits(): Array<{ hash: string; message: string; timestamp: number }> {
    return [...this.commits];
  }

  public async discardChange(path: string): Promise<void> {
    this.ensureBaseline();
    if (!this.baseline) return;

    const cleanPath = normalizePath(path);
    const currentFiles = vfs.getUserFiles();
    const currentFile = currentFiles.find(f => f.name === cleanPath || f.id === cleanPath);
    const inBaseline = this.baseline.has(cleanPath);
    const baselineContent = this.baseline.get(cleanPath);

    if (inBaseline && currentFile) {
      if (baselineContent !== undefined) {
        vfs.updateFileContent(currentFile.id, baselineContent);
        await storage.saveFile(currentFile.id, baselineContent);
      }
    } else if (!inBaseline && currentFile) {
      await vfs.deleteFile(currentFile.id);
    } else if (inBaseline && !currentFile) {
      await vfs.createFile(cleanPath, undefined, baselineContent || '');
    }
    this.notify();
  }

  public async exportGist(description: string, isPublic: boolean, pat?: string): Promise<{ url: string; id: string }> {
    const files = vfs.getUserFiles();
    if (files.length === 0) throw new Error('No files in workspace to export.');

    const token = pat?.trim() || safeStorage.getItem(STORAGE_KEY_PAT)?.trim() || null;
    if (pat) {
      safeStorage.setItem(STORAGE_KEY_PAT, pat.trim());
    }

    const gistFiles: Record<string, { content: string }> = {};
    for (const f of files) {
      const sanitizedName = normalizePath(f.name).replace(/\//g, '_') || 'snippet.txt';
      gistFiles[sanitizedName] = { content: f.content && f.content.trim().length > 0 ? f.content : ' ' };
    }

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        description: description?.trim() || 'WebCode IDE Workspace Export',
        public: isPublic,
        files: gistFiles
      })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to create Gist (HTTP ${res.status})`);
    }

    const data = await res.json();
    return { url: data.html_url, id: data.id };
  }

  public async exportZip(): Promise<Blob> {
    const zip = new JSZip();
    const files = vfs.getUserFiles();
    if (files.length === 0) {
      zip.file('README.txt', 'WebCode Workspace (empty)');
    } else {
      for (const f of files) {
        const cleanPath = normalizePath(f.name);
        if (isBinaryPath(cleanPath) && isDataUrl(f.content)) {
          zip.file(cleanPath, dataUrlToUint8Array(f.content), { binary: true });
        } else {
          zip.file(cleanPath, f.content);
        }
      }
    }
    return await zip.generateAsync({ type: 'blob' });
  }

  public async downloadZip(filename = 'workspace.zip'): Promise<void> {
    const blob = await this.exportZip();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  public subscribe(listener: GitListener): () => void {
    this.listeners.add(listener);
    listener(this.getStatus(), this.getCommits());
    return () => this.listeners.delete(listener);
  }

  public notify(): void {
    const status = this.getStatus();
    const commits = this.getCommits();
    for (const listener of this.listeners) {
      try { listener(status, commits); } catch (err) { console.error('GitManager error:', err); }
    }
  }

  public getBaselineContent(path: string): string | undefined {
    return this.baseline?.get(normalizePath(path));
  }
}

export const gitManager = new GitManager();
