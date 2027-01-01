/**
 * File Dialogs — New file/folder, project creator, uploads, and drag-and-drop import
 * Client-side ZIP extraction and lossless binary file imports.
 * Strictly < 300 lines rule.
 */
import { vfs, type VirtualFile } from '../state/vfs';
import { showToast } from './toastManager';
import JSZip from 'jszip';
import { normalizePath } from '../storage/pathUtils';
import { projectManager } from '../storage/projectManager';
import { FileSystemAccessManager } from './FileSystemAccess';
import { setFolderScope, getFolderScope } from './ExplorerController';
import {
  isBinaryPath,
  isBinaryBuffer,
  sanitizeZipPath,
  isDataUrl,
  dataUrlToUint8Array,
  uint8ArrayToDataUrl,
  getMimeTypeForPath
} from '../storage/binaryUtils';

function getWorkbenchDefaults() {
  const wb = document.getElementById('desktop-workbench');
  return {
    project: wb?.dataset.project || 'webcode',
    lang: wb?.dataset.lang || 'javascript',
    ext: wb?.dataset.ext || '.js',
    code: decodeURIComponent(wb?.dataset.code || '')
  };
}

export function setupFileDialogs() {
  const newFileBtn = document.getElementById('desktop-new-file');
  const newFolderBtn = document.getElementById('desktop-new-folder');
  const newTabBtn = document.getElementById('desktop-new-tab-btn');
  const menuNewFile = document.getElementById('menu-new-file');
  const inlineBox = document.getElementById('new-file-inline-box');
  const inlineIcon = document.getElementById('new-file-inline-icon');
  const inlineInput = document.getElementById('new-file-inline-input') as HTMLInputElement | null;
  const inlineConfirm = document.getElementById('new-file-confirm-btn');

  const projBox = document.getElementById('new-project-inline-box');
  const projInput = document.getElementById('new-project-inline-input') as HTMLInputElement | null;
  const projTemplate = document.getElementById('new-project-template') as HTMLSelectElement | null;
  const projConfirm = document.getElementById('new-project-confirm-btn');
  const projCancel = document.getElementById('new-project-cancel-btn');
  const projSelect = document.getElementById('explorer-project-select') as HTMLSelectElement | null;
  const newProjBtn = document.getElementById('explorer-new-project-btn');
  const fsSyncBtn = document.getElementById('explorer-fs-sync-btn');

  // Specialize New Project templates per IDE
  if (projTemplate) {
    const defs = getWorkbenchDefaults();
    const isUniversal = !defs.project || defs.project === 'default' || defs.project === 'webcode';
    const options = isUniversal
      ? [
          { value: 'blank', label: 'Root (/)' },
          { value: 'javascript', label: 'JavaScript' },
          { value: 'typescript', label: 'TypeScript' },
          { value: 'python', label: 'Python' },
          { value: 'web', label: 'Web App' },
          { value: 'cpp', label: 'C++' },
          { value: 'go', label: 'Go' },
          { value: 'rust', label: 'Rust' },
          { value: 'sqlite', label: 'SQLite' }
        ]
      : [
          { value: defs.lang, label: `${defs.lang.toUpperCase()} Starter` },
          { value: 'blank', label: 'Blank (/)' }
        ];
    projTemplate.innerHTML = options
      .map(o => `<option value="${o.value}">${o.label}</option>`)
      .join('');
  }

  const openExplorer = () => {
    if (typeof (window as any).openBottomPanel === 'function') {
      (window as any).openBottomPanel('explorer');
    } else {
      document.getElementById('activity-btn-explorer')?.click();
    }
  };

  const showInlineCreator = (mode: 'file' | 'folder', prefix = '') => {
    openExplorer();
    projBox?.classList.add('hidden');
    if (!inlineBox || !inlineInput) return;
    inlineBox.dataset.mode = mode;
    inlineBox.classList.remove('hidden');
    if (inlineIcon) inlineIcon.textContent = mode === 'folder' ? '📁' : '📄';
    const defs = getWorkbenchDefaults();
    const isUniversal = !defs.project || defs.project === 'default' || defs.project === 'webcode';
    const sampleFile = defs.ext === '.html' ? 'index.html, style.css' : defs.ext === '.md' ? 'notes.md, docs/guide.md' : `main${defs.ext}, src/utils${defs.ext}`;
    inlineInput.placeholder = mode === 'folder'
      ? 'Folder path (e.g. src/components)'
      : (isUniversal ? 'File path (e.g. app.js, main.py, index.html)' : `File path (e.g. ${sampleFile})`);
    const scope = getFolderScope();
    inlineInput.value = prefix || (scope ? `${scope}/` : '');
    setTimeout(() => {
      inlineInput.focus();
      inlineInput.setSelectionRange(inlineInput.value.length, inlineInput.value.length);
    }, 50);
  };

  const commitInlineCreator = async () => {
    if (!inlineBox || !inlineInput) return;
    const mode = inlineBox.dataset.mode === 'folder' ? 'folder' : 'file';
    const val = normalizePath(inlineInput.value);
    if (!val) return;
    if (mode === 'folder') {
      await vfs.createFolder(val);
      setFolderScope(val);
      showToast(`Created folder /${val}`, '📁');
    } else {
      await vfs.createFile(val, undefined, '');
      showToast(`Created /${val}`, '✓');
    }
    inlineInput.value = '';
    inlineBox.classList.add('hidden');
  };

  newFileBtn?.addEventListener('click', () => showInlineCreator('file'));
  newTabBtn?.addEventListener('click', () => showInlineCreator('file'));
  menuNewFile?.addEventListener('click', () => showInlineCreator('file'));
  newFolderBtn?.addEventListener('click', () => showInlineCreator('folder'));
  inlineConfirm?.addEventListener('click', () => { commitInlineCreator(); });

  window.addEventListener('webcode:prompt-new-file', (e: any) => {
    showInlineCreator('file', e.detail?.prefix || '');
  });
  window.addEventListener('webcode:prompt-new-folder', () => {
    showInlineCreator('folder');
  });

  inlineInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitInlineCreator();
    } else if (e.key === 'Escape') {
      inlineBox?.classList.add('hidden');
    }
  });

  // Inline Create Project from root (/)
  const showNewProjectBox = () => {
    openExplorer();
    inlineBox?.classList.add('hidden');
    projBox?.classList.remove('hidden');
    setTimeout(() => projInput?.focus(), 50);
  };

  const commitNewProject = async () => {
    const rawName = projInput?.value.trim() || '';
    if (!rawName) return;
    const template = (projTemplate?.value as any) || 'blank';
    const proj = await projectManager.createProject(rawName, template);
    const defs = getWorkbenchDefaults();
    setFolderScope(null);
    await vfs.switchProject(proj.id, defs.lang, defs.ext, defs.code);
    if (projInput) projInput.value = '';
    projBox?.classList.add('hidden');
    showToast(`Created project "${proj.name}" at /`, '🚀');
  };

  newProjBtn?.addEventListener('click', showNewProjectBox);
  window.addEventListener('webcode:prompt-new-project', showNewProjectBox);
  projConfirm?.addEventListener('click', () => { commitNewProject(); });
  projCancel?.addEventListener('click', () => { projBox?.classList.add('hidden'); });
  projInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitNewProject();
    } else if (e.key === 'Escape') {
      projBox?.classList.add('hidden');
    }
  });

  // Project switcher
  projSelect?.addEventListener('change', async () => {
    const targetId = projSelect.value || 'default';
    projectManager.setActiveProjectId(targetId);
    const defs = getWorkbenchDefaults();
    setFolderScope(null);
    await vfs.switchProject(targetId, defs.lang, defs.ext, defs.code);
    const activeProj = projectManager.getActiveProject();
    showToast(`Switched root (/) to ${activeProj?.name || targetId}`, '📁');
  });

  // Scope reset
  document.getElementById('explorer-scope-reset')?.addEventListener('click', () => {
    setFolderScope(null);
  });

  // Linked local folder sync
  fsSyncBtn?.addEventListener('click', () => {
    FileSystemAccessManager.syncToLinkedFolder();
  });
  window.addEventListener('webcode:fs-status-changed', (e: any) => {
    const writable = Boolean(e.detail?.writable);
    if (fsSyncBtn) {
      fsSyncBtn.classList.toggle('hidden', !writable);
      fsSyncBtn.classList.toggle('flex', writable);
    }
  });

  // Refresh files button (preserves active VFS listeners!)
  document.getElementById('desktop-refresh-files')?.addEventListener('click', async () => {
    const defs = getWorkbenchDefaults();
    await vfs.refresh(defs.lang, defs.ext, defs.code);
    showToast('Refreshed workspace', '🔄');
  });

  async function importSingleFile(file: File, targetPath?: string) {
    const rawPath = targetPath || file.name;
    const cleanPath = normalizePath(rawPath);
    if (!cleanPath) return;

    if (cleanPath.endsWith('.zip')) {
      const buf = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(buf);
      for (const [relPath, zipEntry] of Object.entries(zip.files)) {
        if (zipEntry.dir) continue;
        const sanitized = sanitizeZipPath(relPath);
        if (!sanitized) continue;

        const entryPath = normalizePath(sanitized);
        if (!entryPath) continue;

        const bytes = await zipEntry.async('uint8array');
        if (isBinaryPath(entryPath) || isBinaryBuffer(bytes)) {
          const dataUrl = uint8ArrayToDataUrl(bytes, getMimeTypeForPath(entryPath));
          await vfs.createFile(entryPath, undefined, dataUrl);
        } else {
          const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
          await vfs.createFile(entryPath, undefined, text);
        }
      }
      return;
    }

    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    if (isBinaryPath(cleanPath) || isBinaryBuffer(bytes)) {
      const dataUrl = uint8ArrayToDataUrl(bytes, getMimeTypeForPath(cleanPath));
      await vfs.createFile(cleanPath, undefined, dataUrl);
    } else {
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      await vfs.createFile(cleanPath, undefined, text);
    }
  }

  // File upload input
  const fileUploadInput = document.getElementById('desktop-file-upload-input') as HTMLInputElement;
  document.getElementById('desktop-upload-btn')?.addEventListener('click', () => fileUploadInput?.click());
  document.getElementById('menu-upload-file')?.addEventListener('click', () => fileUploadInput?.click());

  fileUploadInput?.addEventListener('change', async () => {
    if (fileUploadInput.files) {
      const scope = getFolderScope();
      for (let i = 0; i < fileUploadInput.files.length; i++) {
        const f = fileUploadInput.files[i];
        const target = scope ? `${scope}/${f.name}` : f.name;
        await importSingleFile(f, target);
      }
      showToast(`Imported ${fileUploadInput.files.length} file(s)`, '📥');
    }
    fileUploadInput.value = '';
  });

  // Drag-and-drop into #panel-explorer (fixed selector!)
  const dropZone = document.getElementById('panel-explorer');
  const dropOverlay = document.getElementById('explorer-drop-zone');
  if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropOverlay?.classList.remove('hidden');
    });
    dropZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dropOverlay?.classList.add('hidden');
    });
    dropZone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropOverlay?.classList.add('hidden');
      if (!e.dataTransfer?.items) return;

      const readEntryPromise = async (entry: any, path = ''): Promise<void> => {
        if (entry.isFile) {
          return new Promise<void>((resolve) => {
            entry.file(async (f: File) => {
              await importSingleFile(f, path ? `${path}/${f.name}` : f.name);
              resolve();
            }, () => resolve());
          });
        }
        if (entry.isDirectory) {
          const dirReader = entry.createReader();
          const readAllBatches = async (): Promise<any[]> => {
            return new Promise((resolve) => {
              const allEntries: any[] = [];
              const readBatch = () => {
                dirReader.readEntries((entries: any[]) => {
                  if (!entries || entries.length === 0) {
                    resolve(allEntries);
                  } else {
                    allEntries.push(...entries);
                    readBatch();
                  }
                }, () => resolve(allEntries));
              };
              readBatch();
            });
          };

          const entries = await readAllBatches();
          for (const item of entries) {
            await readEntryPromise(item, path ? `${path}/${entry.name}` : entry.name);
          }
        }
      };

      const tasks: Promise<void>[] = [];
      for (let i = 0; i < e.dataTransfer.items.length; i++) {
        const item = e.dataTransfer.items[i];
        if (item.kind === 'file') {
          const entry = (item as any).webkitGetAsEntry ? (item as any).webkitGetAsEntry() : null;
          if (entry) tasks.push(readEntryPromise(entry));
        }
      }
      await Promise.all(tasks);
      showToast('Imported dropped files', '📦');
    });
  }
}

export function downloadSingleFile(file: VirtualFile) {
  let blob: Blob;
  if (file.isBinary || isDataUrl(file.content)) {
    const bytes = dataUrlToUint8Array(file.content);
    blob = new Blob([bytes as any], { type: getMimeTypeForPath(file.name) });
  } else {
    blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name.split('/').pop() || file.name;
  a.click();
  URL.revokeObjectURL(url);
}
