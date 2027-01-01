import { vfs } from '../state/vfs';
import { getFileIcon } from './utils';
import { openContextMenu } from './ContextMenu';
import { projectManager } from '../storage/projectManager';
import { downloadSingleFile } from './fileDialogs';
import { normalizePath } from '../storage/pathUtils';
import { workbenchStore } from '../state/workbenchStore';

const folderOpenState = new Map<string, boolean>();
let activeFolderScope: string | null = null;

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getFolderScope(): string | null {
  return activeFolderScope;
}

export function setFolderScope(folder: string | null) {
  activeFolderScope = folder ? normalizePath(folder) : null;
  if (activeFolderScope) {
    folderOpenState.set(activeFolderScope, true);
  }
  renderTabs(vfs.getFiles(), vfs.getActiveFile()?.id || null);
  renderExplorer(vfs.getFiles(), vfs.getActiveFile()?.id || null);
}

export function renderTabs(files: any[], activeId: string | null) {
  const tabContainer = document.getElementById('desktop-tabs-container');
  const bottomTabs = document.getElementById('bottom-file-tabs');
  const openTabs = vfs.getOpenTabs().filter(f => !f.name.endsWith('/.keep') && f.name !== '.keep');

  if (tabContainer) {
    tabContainer.innerHTML = '';
    openTabs.forEach(file => {
      const isActive = file.id === activeId;
      const el = document.createElement('div');
      el.setAttribute('data-tab-file-id', file.id);
      el.className = isActive
        ? 'px-3.5 py-1.5 bg-white/90 dark:bg-[#0d1117] border-t border-x border-slate-200/90 dark:border-white/10 rounded-t-lg text-xs font-mono text-slate-800 dark:text-slate-100 flex items-center gap-2 shadow-2xs -mb-px z-10 relative cursor-pointer group shrink-0'
        : 'px-3.5 py-1.5 bg-transparent hover:bg-white/50 dark:hover:bg-white/5 border-t border-x border-transparent rounded-t-lg text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors group shrink-0';
      el.innerHTML = `<span class="text-xs ${isActive ? '' : 'opacity-70'} select-none">${getFileIcon(file.name)}</span><span class="truncate max-w-[130px] tab-name-label select-none">${escapeHtml(file.name)}</span><button type="button" class="tab-close-btn w-4 h-4 rounded hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white shrink-0 ${openTabs.length <= 1 ? 'hidden' : ''}">×</button>`;
      el.onclick = (e) => {
        if ((e.target as HTMLElement).classList.contains('tab-close-btn')) { e.stopPropagation(); vfs.closeTab(file.id); }
        else { vfs.setActiveFile(file.id); }
      };
      tabContainer.appendChild(el);
    });
  }

  // Bottom Menu-Toggled Bar: Renders Workspace Root (/) and Folders (NOT every file!)
  if (bottomTabs) {
    bottomTabs.innerHTML = '';
    const userFiles = vfs.getUserFiles();
    const folders = vfs.getFolders();
    const activeProj = projectManager.getActiveProject();
    const projLabel = activeProj?.id === 'default' || activeProj?.id === 'webcode' ? 'root' : (activeProj?.name || 'root');

    // 1. Root (/) Workspace Pill
    const rootPill = document.createElement('button');
    rootPill.type = 'button';
    rootPill.setAttribute('data-folder-tab', '');
    const isRootSelected = !activeFolderScope;
    rootPill.className = isRootSelected
      ? 'h-7 px-3 rounded-full bg-white/15 text-white text-[11px] font-mono font-semibold flex items-center gap-1.5 border border-white/20 shadow-sm cursor-pointer shrink-0 transition-all hover:bg-white/20 active:scale-95'
      : 'h-7 px-2.5 rounded-full bg-[#0e1017] text-zinc-400 hover:text-white hover:bg-white/10 text-[11px] font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer shrink-0 transition-all active:scale-95';
    rootPill.title = `Workspace Root (/ · ${projLabel})`;
    rootPill.innerHTML = `<span class="text-emerald-400 font-bold">/</span><span class="truncate max-w-[90px] select-none">${escapeHtml(projLabel)}</span><span class="text-[9.5px] px-1.5 py-0.2 rounded-full bg-white/10 text-zinc-300">${userFiles.length}</span>`;
    rootPill.onclick = (e) => {
      e.stopPropagation();
      setFolderScope(null);
      workbenchStore.openTool('explorer');
    };
    bottomTabs.appendChild(rootPill);

    // 2. Folder Pills (Top-level & nested directories)
    folders.forEach((folder) => {
      const folderFiles = userFiles.filter(f => f.name.startsWith(`${folder}/`));
      const isSelected = activeFolderScope === folder;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.setAttribute('data-folder-tab', folder);
      pill.className = isSelected
        ? 'h-7 px-3 rounded-full bg-blue-500/20 text-blue-200 text-[11px] font-mono font-semibold flex items-center gap-1.5 border border-blue-400/35 shadow-sm cursor-pointer shrink-0 transition-all active:scale-95'
        : 'h-7 px-2.5 rounded-full bg-[#0e1017] text-zinc-400 hover:text-white hover:bg-white/10 text-[11px] font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer shrink-0 transition-all active:scale-95';
      pill.title = `Open folder /${folder}`;
      pill.innerHTML = `<span class="text-[11px]">📁</span><span class="truncate max-w-[110px] select-none">${escapeHtml(folder)}</span><span class="text-[9.5px] text-zinc-400">${folderFiles.length}</span>`;
      pill.onclick = (e) => {
        e.stopPropagation();
        setFolderScope(folder);
        workbenchStore.openTool('explorer');
      };
      bottomTabs.appendChild(pill);
    });

    // 3. Quick "+ Folder" Pill
    const addFolderPill = document.createElement('button');
    addFolderPill.type = 'button';
    addFolderPill.id = 'bottom-add-folder-pill';
    addFolderPill.className = 'h-7 px-2.5 rounded-full bg-[#0e1017] hover:bg-white/12 text-zinc-400 hover:text-white text-[10.5px] font-mono font-medium flex items-center gap-1 border border-white/10 cursor-pointer shrink-0 transition-all active:scale-95';
    addFolderPill.title = 'Create New Folder';
    addFolderPill.innerHTML = `<span class="text-emerald-400 font-bold">+</span><span>Folder</span>`;
    addFolderPill.onclick = (e) => {
      e.stopPropagation();
      workbenchStore.openTool('explorer');
      setTimeout(() => document.getElementById('desktop-new-folder')?.click(), 30);
    };
    bottomTabs.appendChild(addFolderPill);
  }
}

export function syncProjectSelector() {
  const select = document.getElementById('explorer-project-select') as HTMLSelectElement | null;
  if (!select) return;
  const projects = projectManager.getProjects();
  const activeId = vfs.getProjectId() || projectManager.getActiveProjectId();
  select.innerHTML = '';
  projects.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.id === 'default' ? 'default (/)' : p.name;
    if (p.id === activeId || (activeId === 'webcode' && p.id === 'default')) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

export function renderExplorer(files: any[], activeId: string | null) {
  syncProjectSelector();

  const scopeBar = document.getElementById('explorer-scope-bar');
  const scopeLabel = document.getElementById('explorer-scope-label');
  if (scopeBar && scopeLabel) {
    if (activeFolderScope) {
      scopeLabel.textContent = `/${activeFolderScope}`;
      scopeBar.classList.remove('hidden');
    } else {
      scopeBar.classList.add('hidden');
    }
  }

  const listContainer = document.getElementById('desktop-file-list');
  if (!listContainer) return;
  listContainer.innerHTML = '';

  const nonInternal = files.filter(f => !vfs.isInternal(f.name));
  const scopedFiles = activeFolderScope
    ? nonInternal.filter(f => f.name.startsWith(`${activeFolderScope}/`))
    : nonInternal;

  // Build hierarchical tree (preserve folders even if leaf is .keep, hide .keep item itself)
  const tree: any = {};
  scopedFiles.forEach(file => {
    const parts = file.name.split('/');
    let current = tree;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) current[parts[i]] = { _isFolder: true, children: {}, name: parts[i] };
      current = current[parts[i]].children;
    }
    const leaf = parts[parts.length - 1];
    if (leaf !== '.keep') {
      current[leaf] = file;
    }
  });

  // Root (/) Info Header inside file list
  const rootHeader = document.createElement('div');
  rootHeader.className = 'flex items-center justify-between px-2 py-1 mb-1 rounded-lg bg-white/[0.025] border border-white/[0.06] text-[10.5px] font-mono text-zinc-400 select-none';
  const visibleCount = scopedFiles.filter(f => !f.name.endsWith('/.keep') && f.name !== '.keep').length;
  rootHeader.innerHTML = `
    <span class="flex items-center gap-1.5 truncate">
      <span class="text-emerald-400 font-bold">/</span>
      <span class="truncate text-zinc-300">${activeFolderScope ? escapeHtml(activeFolderScope) : 'workspace root'}</span>
    </span>
    <span class="text-zinc-500 shrink-0">${visibleCount} ${visibleCount === 1 ? 'file' : 'files'}</span>
  `;
  listContainer.appendChild(rootHeader);

  if (Object.keys(tree).length === 0) {
    const empty = document.createElement('div');
    empty.className = 'py-6 text-center text-[11px] font-mono text-zinc-500';
    empty.textContent = 'Empty workspace at / — click + or 📁 to create';
    listContainer.appendChild(empty);
    return;
  }

  function createNode(name: string, node: any, depth: number, path: string): HTMLElement {
    const el = document.createElement('div');
    const isFolder = node._isFolder;

    if (isFolder) {
      const isOpen = folderOpenState.get(path) !== false;
      el.className = 'select-none';

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-1 px-2 py-1 rounded-lg text-zinc-300 hover:bg-white/[0.06] cursor-pointer transition-all duration-150 group mb-0.5';
      header.style.paddingLeft = `${depth * 12 + 8}px`;

      const left = document.createElement('div');
      left.className = 'flex items-center gap-1.5 min-w-0';
      left.innerHTML = `
        <span class="w-3.5 h-3.5 flex items-center justify-center transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </span>
        <span class="w-4 h-4 text-blue-400 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
        </span>
        <span class="font-mono text-[11.5px] truncate select-none">${escapeHtml(name)}</span>
      `;

      const actions = document.createElement('div');
      actions.className = 'hidden group-hover:flex items-center gap-0.5 shrink-0';
      const addInFolderBtn = document.createElement('button');
      addInFolderBtn.type = 'button';
      addInFolderBtn.className = 'w-4 h-4 flex items-center justify-center rounded text-zinc-400 hover:text-emerald-300 hover:bg-white/10 text-xs cursor-pointer';
      addInFolderBtn.title = `New file in /${path}`;
      addInFolderBtn.textContent = '+';
      addInFolderBtn.onclick = (e) => {
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent('webcode:prompt-new-file', { detail: { prefix: `${path}/` } }));
      };
      const delFolderBtn = document.createElement('button');
      delFolderBtn.type = 'button';
      delFolderBtn.className = 'w-4 h-4 flex items-center justify-center rounded text-zinc-500 hover:text-rose-400 hover:bg-white/10 text-xs cursor-pointer';
      delFolderBtn.title = `Delete folder /${path}`;
      delFolderBtn.textContent = '×';
      delFolderBtn.onclick = async (e) => {
        e.stopPropagation();
        if (confirm(`Delete folder "/${path}" and its contents?`)) {
          if (activeFolderScope === path || activeFolderScope?.startsWith(`${path}/`)) {
            activeFolderScope = null;
          }
          await vfs.deleteFolder(path);
        }
      };
      actions.appendChild(addInFolderBtn);
      actions.appendChild(delFolderBtn);

      header.appendChild(left);
      header.appendChild(actions);

      const childrenContainer = document.createElement('div');
      childrenContainer.className = isOpen ? 'block' : 'hidden';

      Object.keys(node.children).sort((a, b) => {
        const aIsFolder = node.children[a]._isFolder;
        const bIsFolder = node.children[b]._isFolder;
        if (aIsFolder && !bIsFolder) return -1;
        if (!aIsFolder && bIsFolder) return 1;
        return a.localeCompare(b);
      }).forEach(childName => {
        childrenContainer.appendChild(createNode(childName, node.children[childName], depth + 1, path + '/' + childName));
      });

      header.onclick = (e) => {
        e.stopPropagation();
        const willOpen = childrenContainer.classList.contains('hidden');
        folderOpenState.set(path, willOpen);
        childrenContainer.classList.toggle('hidden');
        const chevWrap = left.querySelector('span');
        if (chevWrap) {
          chevWrap.classList.toggle('rotate-90', willOpen);
        }
      };

      el.appendChild(header);
      el.appendChild(childrenContainer);
    } else {
      const file = node;
      const isActive = file.id === activeId;
      el.setAttribute('data-file-id', file.id);
      el.className = isActive
        ? 'file-item py-1 rounded-lg bg-blue-500/20 text-blue-200 font-medium flex items-center justify-between cursor-pointer border border-blue-400/30 shadow-2xs mb-0.5 group transition-all duration-150'
        : 'file-item py-1 rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 font-medium flex items-center justify-between cursor-pointer transition-all duration-150 border border-transparent mb-0.5 group';

      el.style.paddingLeft = `${depth * 12 + 22}px`;
      el.style.paddingRight = '8px';

      const icon = getFileIcon(name);
      const safeName = escapeHtml(name);

      const leftPart = document.createElement('div');
      leftPart.className = 'flex items-center gap-1.5 truncate flex-1 min-w-0 mr-1';
      leftPart.innerHTML = `
        <span class="text-xs shrink-0 select-none flex items-center">${icon}</span>
        <span class="font-mono text-[11.5px] truncate file-name-label select-none" title="Double click to rename">${safeName}</span>
      `;

      const rightPart = document.createElement('div');
      rightPart.className = 'flex items-center gap-1 shrink-0';
      rightPart.innerHTML = `
        ${isActive ? '<span class="active-dot w-1.5 h-1.5 rounded-full bg-emerald-400 mr-0.5 group-hover:hidden"></span>' : ''}
        <div class="file-hover-actions hidden group-hover:flex items-center gap-0.5">
          <button type="button" class="download-file-btn w-4 h-4 flex items-center justify-center rounded text-zinc-400 hover:text-emerald-300 hover:bg-white/10 text-[10px] transition-colors cursor-pointer" title="Download">⬇️</button>
          <button type="button" class="rename-file-btn w-4 h-4 flex items-center justify-center rounded text-zinc-400 hover:text-blue-300 hover:bg-white/10 text-[10px] transition-colors cursor-pointer" title="Rename (F2)">✏️</button>
          <button type="button" class="duplicate-file-btn w-4 h-4 flex items-center justify-center rounded text-zinc-400 hover:text-blue-300 hover:bg-white/10 text-[10px] transition-colors cursor-pointer" title="Duplicate">📋</button>
          <button type="button" class="delete-file-btn w-4 h-4 flex items-center justify-center rounded text-zinc-400 hover:text-rose-400 hover:bg-white/10 text-xs transition-colors cursor-pointer" title="Delete">×</button>
        </div>
      `;

      el.appendChild(leftPart);
      el.appendChild(rightPart);

      leftPart.ondblclick = (e) => {
        e.stopPropagation();
        const label = leftPart.querySelector('.file-name-label') as HTMLElement;
        if (label) triggerInlineRename(file, label);
      };

      el.oncontextmenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openContextMenu(e.clientX, e.clientY, file);
      };

      el.onclick = (e) => {
        const target = e.target as HTMLElement;
        const btn = target.closest('button');
        if (btn) {
          e.stopPropagation();
          if (btn.classList.contains('download-file-btn')) {
            downloadSingleFile(file);
          } else if (btn.classList.contains('rename-file-btn')) {
            const label = leftPart.querySelector('.file-name-label') as HTMLElement;
            if (label) triggerInlineRename(file, label);
          } else if (btn.classList.contains('duplicate-file-btn')) {
            vfs.duplicateFile(file.id);
          } else if (btn.classList.contains('delete-file-btn')) {
            if (vfs.getUserFiles().length <= 1) {
              alert('Cannot delete the only open file.');
              return;
            }
            if (confirm(`Delete file "${file.name}"?`)) {
              vfs.deleteFile(file.id);
            }
          }
        } else {
          vfs.setActiveFile(file.id);
          window.dispatchEvent(new CustomEvent('webcode:tab-switch', { detail: { fileId: file.id, filename: file.name } }));
        }
      };
    }
    return el;
  }

  Object.keys(tree).sort((a, b) => {
    const aIsFolder = tree[a]._isFolder;
    const bIsFolder = tree[b]._isFolder;
    if (aIsFolder && !bIsFolder) return -1;
    if (!aIsFolder && bIsFolder) return 1;
    return a.localeCompare(b);
  }).forEach(rootName => {
    listContainer.appendChild(createNode(rootName, tree[rootName], 0, rootName));
  });
}

export function triggerInlineRename(file: any, labelSpan: HTMLElement) {
  if (!labelSpan || labelSpan.tagName === 'INPUT') return;
  const originalName = file.name;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = originalName;
  input.className = 'w-full text-xs font-mono bg-[#0d111a] border border-blue-400 rounded px-1.5 py-0.5 text-white outline-none shadow-xs z-30';

  labelSpan.replaceWith(input);
  input.focus();

  const lastDot = originalName.lastIndexOf('.');
  if (lastDot > 0) {
    input.setSelectionRange(0, lastDot);
  } else {
    input.select();
  }

  let isDone = false;
  const commit = async () => {
    if (isDone) return;
    isDone = true;
    const newName = input.value.trim();
    if (newName && newName !== originalName) {
      await vfs.renameFile(file.id, newName);
    } else {
      input.replaceWith(labelSpan);
    }
  };

  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      isDone = true;
      input.replaceWith(labelSpan);
    }
  });

  input.addEventListener('blur', () => {
    commit();
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('webcode:tab-create', (e: any) => {
    const name = e.detail?.filename;
    if (name) vfs.createFile(name);
  });
}
