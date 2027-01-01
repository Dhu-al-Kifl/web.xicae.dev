import { vfs } from '../state/vfs';
import { triggerInlineRename } from './ExplorerController';
import { HistoryManager } from './HistoryManager';
import { SoundManager } from './SoundManager';

let contextTargetFile: any = null;
let isContextOpen = false;

export function openContextMenu(x: number, y: number, file: any) {
  const contextMenu = document.getElementById('desktop-context-menu');
  if (!contextMenu) return;
  contextTargetFile = file;
  contextMenu.style.left = `${Math.min(x, window.innerWidth - 220)}px`;
  contextMenu.style.top = `${Math.min(y, window.innerHeight - 300)}px`;
  
  if (!isContextOpen) {
    contextMenu.classList.remove('hidden');
    contextMenu.animate(
      [
        { opacity: 0, transform: 'translateY(5px) scale(0.95)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: 150, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
    );
    isContextOpen = true;
  }
}

export function closeContextMenu() {
  const contextMenu = document.getElementById('desktop-context-menu');
  if (contextMenu && isContextOpen) {
    contextMenu.animate(
      [
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(5px) scale(0.95)' },
      ],
      { duration: 100, easing: 'ease-in', fill: 'forwards' }
    ).finished.then(() => {
      contextMenu.classList.add('hidden');
      isContextOpen = false;
    });
  }
  contextTargetFile = null;
}

export function setupContextMenuActions() {
  const contextMenu = document.getElementById('desktop-context-menu');
  if (!contextMenu) return;

  document.addEventListener('click', (e) => {
    if (contextMenu && !contextMenu.contains(e.target as Node)) {
      closeContextMenu();
    }
  });

  // Close Tab
  document.getElementById('ctx-close-tab')?.addEventListener('click', () => {
    if (contextTargetFile) {
      vfs.closeTab(contextTargetFile.id);
    }
    closeContextMenu();
  });

  // Close Others
  document.getElementById('ctx-close-others')?.addEventListener('click', () => {
    if (contextTargetFile) {
      vfs.closeOtherTabs(contextTargetFile.id);
    }
    closeContextMenu();
  });

  // Close All
  document.getElementById('ctx-close-all')?.addEventListener('click', () => {
    vfs.closeAllTabs();
    closeContextMenu();
  });

  // Copy Path
  document.getElementById('ctx-copy-path')?.addEventListener('click', () => {
    if (contextTargetFile) {
      navigator.clipboard.writeText(contextTargetFile.name);
      SoundManager.playPop();
    }
    closeContextMenu();
  });

  // Local History
  document.getElementById('ctx-history')?.addEventListener('click', () => {
    if (contextTargetFile) {
      vfs.setActiveFile(contextTargetFile.id);
      HistoryManager.openHistoryModal();
    }
    closeContextMenu();
  });

  // Rename
  document.getElementById('ctx-rename')?.addEventListener('click', () => {
    if (contextTargetFile) {
      const el = document.querySelector(`[data-file-id="${contextTargetFile.id}"] .file-name-label`) as HTMLElement;
      const tabEl = document.querySelector(`[data-tab-file-id="${contextTargetFile.id}"] .tab-name-label`) as HTMLElement;
      if (el) {
        triggerInlineRename(contextTargetFile, el);
      } else if (tabEl) {
        triggerInlineRename(contextTargetFile, tabEl);
      } else {
        const newName = prompt('Enter new filename:', contextTargetFile.name);
        if (newName && newName !== contextTargetFile.name) {
          vfs.renameFile(contextTargetFile.id, newName);
        }
      }
    }
    closeContextMenu();
  });

  // Duplicate
  document.getElementById('ctx-duplicate')?.addEventListener('click', () => {
    if (contextTargetFile) vfs.duplicateFile(contextTargetFile.id);
    closeContextMenu();
  });

  // Download
  document.getElementById('ctx-download')?.addEventListener('click', () => {
    if (contextTargetFile) {
      const blob = new Blob([contextTargetFile.content], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = contextTargetFile.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    closeContextMenu();
  });

  // Delete
  document.getElementById('ctx-delete')?.addEventListener('click', () => {
    if (contextTargetFile) {
      if (vfs.getFiles().length <= 1) {
        alert('Cannot delete the last open file.');
      } else {
        if (confirm(`Delete file "${contextTargetFile.name}"?`)) {
          vfs.deleteFile(contextTargetFile.id);
        }
      }
    }
    closeContextMenu();
  });
}
