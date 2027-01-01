/**
 * Tab and active file tracking for VFS
 * Strictly < 300 lines rule.
 */
import type { VFSFile } from './vfsTypes';
import { normalizePath, isInternalPath } from '../storage/pathUtils';

export class VFSTabState {
  public openTabIds: string[] = [];
  public activeFileId: string | null = null;
  public splitActiveFileId: string | null = null;

  public syncWithFiles(files: VFSFile[], targetFilename?: string) {
    const userFiles = files.filter(f => !isInternalPath(f.name));
    const targetExists = targetFilename ? files.some(f => f.id === targetFilename) : false;

    if (targetExists && targetFilename) {
      this.activeFileId = targetFilename;
    } else {
      this.activeFileId = userFiles[0]?.id || null;
    }
    this.openTabIds = userFiles.map(f => f.id);
  }

  public getOpenTabs(files: VFSFile[]): VFSFile[] {
    const valid = files.filter(f => !isInternalPath(f.name));
    if (this.openTabIds.length === 0 && valid.length > 0) {
      this.openTabIds = [valid[0].id];
    }
    return this.openTabIds
      .filter(id => !isInternalPath(id))
      .map(id => files.find(f => f.id === id))
      .filter((f): f is VFSFile => f !== undefined);
  }

  public closeTab(fileId: string, files: VFSFile[]): void {
    const cleanId = normalizePath(fileId);
    this.openTabIds = this.openTabIds.filter(id => id !== cleanId);
    if (this.activeFileId === cleanId) {
      const remaining = this.openTabIds.filter(id => !isInternalPath(id));
      const userFiles = files.filter(f => !isInternalPath(f.name));
      this.activeFileId = remaining.length > 0 ? remaining[remaining.length - 1] : (userFiles[0]?.id || null);
    }
  }

  public closeOtherTabs(fileId: string): void {
    const cleanId = normalizePath(fileId);
    this.openTabIds = [cleanId];
    this.activeFileId = cleanId;
  }

  public closeAllTabs(): void {
    this.openTabIds = [];
    this.activeFileId = null;
  }

  public activate(id: string, files: VFSFile[]): boolean {
    const cleanId = normalizePath(id);
    if (!files.some(f => f.id === cleanId)) return false;
    if (!isInternalPath(cleanId) && !this.openTabIds.includes(cleanId)) {
      this.openTabIds.push(cleanId);
    }
    if (this.activeFileId !== cleanId) {
      this.activeFileId = cleanId;
      return true;
    }
    return false;
  }

  public getActiveFile(files: VFSFile[]): VFSFile | null {
    if (this.activeFileId && !isInternalPath(this.activeFileId)) {
      const match = files.find(f => f.id === this.activeFileId);
      if (match) return match;
    }
    const nonInternal = files.filter(f => !isInternalPath(f.name));
    return nonInternal.length > 0 ? nonInternal[0] : null;
  }

  public onFileRenamed(cleanOld: string, cleanNew: string): void {
    this.openTabIds = this.openTabIds.map(id => (id === cleanOld ? cleanNew : id));
    if (this.activeFileId === cleanOld) this.activeFileId = cleanNew;
    if (this.splitActiveFileId === cleanOld) this.splitActiveFileId = cleanNew;
  }

  public onFileDeleted(cleanId: string, files: VFSFile[]): void {
    this.openTabIds = this.openTabIds.filter(f => f !== cleanId);
    if (this.activeFileId === cleanId) {
      const remaining = this.openTabIds.filter(fId => !isInternalPath(fId));
      const userFiles = files.filter(f => !isInternalPath(f.name));
      this.activeFileId = remaining.length > 0 ? remaining[remaining.length - 1] : (userFiles[0]?.id || null);
    }
    if (this.splitActiveFileId === cleanId) this.splitActiveFileId = null;
  }

  public setSplitActiveFile(id: string | null, files: VFSFile[]): boolean {
    if (id === null) {
      this.splitActiveFileId = null;
      return true;
    }
    const cleanId = normalizePath(id);
    if (files.some(f => f.id === cleanId)) {
      if (this.splitActiveFileId !== cleanId) {
        this.splitActiveFileId = cleanId;
        return true;
      }
    }
    return false;
  }

  public getSplitActiveFile(files: VFSFile[]): VFSFile | null {
    if (!this.splitActiveFileId) return null;
    return files.find(f => f.id === this.splitActiveFileId) || null;
  }

  public reset(): void {
    this.openTabIds = [];
    this.activeFileId = null;
    this.splitActiveFileId = null;
  }
}
