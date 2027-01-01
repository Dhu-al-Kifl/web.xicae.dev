import { vfs } from '../state/vfs';
import { SoundManager } from './SoundManager';
import { normalizePath } from '../storage/pathUtils';
import { isBinaryPath, isBinaryBuffer, uint8ArrayToDataUrl, getMimeTypeForPath } from '../storage/binaryUtils';

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.nuxt',
  'dist',
  'build',
  '.turbo',
  '.cache',
  '__pycache__',
  '.vscode',
  '.idea',
  '.DS_Store'
]);

export class FileSystemAccessManager {
  private static linkedDirHandle: any = null;
  private static linkedDirWritable = false;

  public static getLinkedFolderName(): string | null {
    return this.linkedDirHandle?.name || null;
  }

  public static hasWritableAccess(): boolean {
    return Boolean(this.linkedDirHandle && this.linkedDirWritable);
  }

  public static async writeFileToLinkedFolder(relPath: string, content: string): Promise<void> {
    if (!this.linkedDirHandle || !this.linkedDirWritable) return;
    const clean = normalizePath(relPath);
    if (!clean || clean.startsWith('.webcode/') || clean.endsWith('/.keep') || clean === '.keep') return;
    try {
      const parts = clean.split('/').filter(Boolean);
      if (parts.length === 0) return;
      let dir = this.linkedDirHandle;
      for (let i = 0; i < parts.length - 1; i++) {
        dir = await dir.getDirectoryHandle(parts[i], { create: true });
      }
      const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
      const writable = await fh.createWritable();
      await writable.write(content);
      await writable.close();
    } catch {}
  }

  public static async deleteFromLinkedFolder(relPath: string): Promise<void> {
    if (!this.linkedDirHandle || !this.linkedDirWritable) return;
    const clean = normalizePath(relPath);
    if (!clean || clean.startsWith('.webcode/')) return;
    try {
      const parts = clean.split('/').filter(Boolean);
      if (parts.length === 0) return;
      let dir = this.linkedDirHandle;
      for (let i = 0; i < parts.length - 1; i++) {
        dir = await dir.getDirectoryHandle(parts[i], { create: false });
      }
      await dir.removeEntry(parts[parts.length - 1], { recursive: true });
    } catch {}
  }

  public static async syncToLinkedFolder(): Promise<number> {
    if (!this.linkedDirHandle || !this.linkedDirWritable) {
      this.showToast('No writable local folder linked. Open Folder to grant access.', 'warning');
      return 0;
    }
    try {
      await vfs.flush();
      const files = vfs.getUserFiles();
      let written = 0;
      for (const file of files) {
        const parts = normalizePath(file.name).split('/').filter(Boolean);
        if (parts.length === 0) continue;
        let dir = this.linkedDirHandle;
        for (let i = 0; i < parts.length - 1; i++) {
          dir = await dir.getDirectoryHandle(parts[i], { create: true });
        }
        const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
        const writable = await fh.createWritable();
        await writable.write(file.content);
        await writable.close();
        written++;
      }
      window.dispatchEvent(new CustomEvent('webcode:fs-status-changed', {
        detail: { folder: this.linkedDirHandle.name, writable: true }
      }));
      SoundManager.playSuccess();
      this.showToast(`Synced ${written} file(s) to "${this.linkedDirHandle.name}"`, 'success');
      return written;
    } catch (err) {
      console.warn('Sync to local folder failed:', err);
      this.showToast('Could not write to local folder (permission denied or revoked).', 'warning');
      return 0;
    }
  }

  /**
   * Open a local directory using the Native File System Access API (showDirectoryPicker)
   * with graceful fallback to webkitdirectory file input for full browser compatibility.
   */
  public static async openLocalFolder(): Promise<number> {
    if ('showDirectoryPicker' in window) {
      try {
        let dirHandle: any;
        let isWritable = false;
        try {
          dirHandle = await (window as any).showDirectoryPicker({
            id: 'webcode-open-dir',
            mode: 'readwrite'
          });
          isWritable = true;
        } catch (permErr: any) {
          if (permErr?.name === 'AbortError') return 0;
          dirHandle = await (window as any).showDirectoryPicker({
            id: 'webcode-open-dir',
            mode: 'read'
          });
        }

        this.linkedDirHandle = dirHandle;
        this.linkedDirWritable = isWritable;

        const filesLoaded: { path: string; content: string }[] = [];
        await this.readDirectoryRecursively(dirHandle, '', filesLoaded);

        if (filesLoaded.length === 0) {
          this.showToast('No readable code or project files found in selected folder.', 'warning');
          return 0;
        }

        const shouldReplace = confirm(
          `Found ${filesLoaded.length} files in "${dirHandle.name}".\n\nReplace current project root (/)? (Cancel to merge alongside existing files)`
        );

        if (shouldReplace) {
          await vfs.clearWorkspace();
        }

        let firstFileId: string | null = null;
        let priorityFileId: string | null = null;

        for (let i = 0; i < filesLoaded.length; i++) {
          const item = filesLoaded[i];
          const created = await vfs.createFile(item.path, undefined, item.content);
          if (created) {
            if (!firstFileId) firstFileId = created.id;
            const lower = created.name.toLowerCase();
            if (
              lower.endsWith('index.html') ||
              lower.endsWith('main.py') ||
              lower.endsWith('app.js') ||
              lower.endsWith('main.js') ||
              lower.endsWith('readme.md') ||
              lower.endsWith('package.json')
            ) {
              priorityFileId = created.id;
            }
          }
          if (i % 25 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        if (priorityFileId) {
          vfs.setActiveFile(priorityFileId);
        } else if (firstFileId) {
          vfs.setActiveFile(firstFileId);
        }

        window.dispatchEvent(new CustomEvent('webcode:fs-status-changed', {
          detail: { folder: dirHandle.name, writable: isWritable }
        }));
        SoundManager.playSuccess();
        this.showToast(`Mounted "${dirHandle.name}" at / (${filesLoaded.length} files)`, 'success');
        return filesLoaded.length;
      } catch (err: any) {
        if (err.name === 'AbortError') return 0;
        console.warn('showDirectoryPicker failed, falling back to input:', err);
        return this.openWithFallbackInput();
      }
    } else {
      return this.openWithFallbackInput();
    }
  }

  private static async readDirectoryRecursively(
    dirHandle: any,
    currentPath: string,
    results: { path: string; content: string }[],
    maxFiles = 300
  ) {
    for await (const entry of dirHandle.values()) {
      if (results.length >= maxFiles) break;

      if (entry.kind === 'directory') {
        if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
        const nextPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;
        await this.readDirectoryRecursively(entry, nextPath, results, maxFiles);
      } else if (entry.kind === 'file') {
        if (entry.name.startsWith('.')) continue;
        try {
          const file = await entry.getFile();
          if (file.size > 5 * 1024 * 1024) continue; // Skip files > 5MB
          const filePath = normalizePath(currentPath ? `${currentPath}/${entry.name}` : entry.name);

          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          if (isBinaryPath(entry.name) || isBinaryBuffer(bytes)) {
            const dataUrl = uint8ArrayToDataUrl(bytes, getMimeTypeForPath(entry.name));
            results.push({ path: filePath, content: dataUrl });
          } else {
            const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
            results.push({ path: filePath, content: text });
          }

          if (results.length % 20 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        } catch (e) {
          console.warn(`Failed to read file ${entry.name}:`, e);
        }
      }
    }
  }

  private static openWithFallbackInput(): Promise<number> {
    return new Promise((resolve) => {
      let input = document.getElementById('webcode-fallback-folder-input') as HTMLInputElement;
      if (!input) {
        input = document.createElement('input');
        input.id = 'webcode-fallback-folder-input';
        input.type = 'file';
        input.setAttribute('webkitdirectory', '');
        input.setAttribute('directory', '');
        input.setAttribute('multiple', '');
        input.style.display = 'none';
        document.body.appendChild(input);
      }

      input.onchange = async () => {
        if (!input.files || input.files.length === 0) {
          resolve(0);
          return;
        }

        const files = Array.from(input.files);
        const readableFiles = files.filter(f => {
          const name = f.name;
          if (name.startsWith('.')) return false;
          const path = (f as any).webkitRelativePath || name;
          return !path.split('/').some((seg: string) => IGNORED_DIRS.has(seg));
        });

        if (readableFiles.length === 0) {
          this.showToast('No readable code files found in selected directory.', 'warning');
          resolve(0);
          return;
        }

        const shouldReplace = confirm(
          `Found ${readableFiles.length} files.\n\nDo you want to replace current workspace? (Cancel to add alongside existing files)`
        );

        if (shouldReplace) {
          await vfs.clearWorkspace();
        }

        let firstFileId: string | null = null;
        for (let i = 0; i < readableFiles.length; i++) {
          const file = readableFiles[i];
          const relPath = (file as any).webkitRelativePath || file.name;
          const cleanPath = normalizePath(relPath.replace(/^[^/]+\//, '') || file.name);

          let content = '';
          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          if (isBinaryPath(file.name) || isBinaryBuffer(bytes)) {
            content = uint8ArrayToDataUrl(bytes, getMimeTypeForPath(file.name));
          } else {
            content = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
          }

          const created = await vfs.createFile(cleanPath, undefined, content);
          if (created && !firstFileId) firstFileId = created.id;

          if (i % 25 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        if (firstFileId) vfs.setActiveFile(firstFileId);
        SoundManager.playSuccess();
        this.showToast(`Imported ${readableFiles.length} files from folder`, 'success');
        input.value = '';
        resolve(readableFiles.length);
      };

      input.click();
    });
  }

  private static showToast(message: string, type: 'success' | 'warning' | 'info' = 'info') {
    const toast = document.createElement('div');
    const bg = type === 'success' ? 'bg-emerald-600' : type === 'warning' ? 'bg-amber-600' : 'bg-blue-600';
    toast.className = `fixed bottom-12 right-6 ${bg} text-white px-4 py-2.5 rounded-xl shadow-2xl z-50 text-xs font-medium flex items-center gap-2 transform transition-all duration-300 translate-y-4 opacity-0`;
    const iconSpan = document.createElement('span');
    iconSpan.textContent = type === 'success' ? '✓' : type === 'warning' ? '⚠️' : 'ℹ️';
    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    toast.appendChild(iconSpan);
    toast.appendChild(msgSpan);
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('translate-y-4', 'opacity-0');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }
}
