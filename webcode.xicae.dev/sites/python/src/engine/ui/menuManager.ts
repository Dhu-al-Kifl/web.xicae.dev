/**
 * Top Menu Bar & Window Controls Manager
 */
import { FileSystemAccessManager } from './FileSystemAccess';
import { HistoryManager } from './HistoryManager';
import { SnippetExporter } from './SnippetExporter';
import { SoundManager } from './SoundManager';
import { showToast } from './toastManager';
import { vfs } from '../state/vfs';
import type { CodeEditorManager } from '../editor/codemirror';

export function setupMenuManager(getEditor: () => CodeEditorManager | null) {
  // Menu dropdowns
  const menuContainers = document.querySelectorAll('.menu-dropdown-container');
  menuContainers.forEach(container => {
    const trigger = container.querySelector('.menu-trigger-btn');
    const dropdown = container.querySelector('.menu-dropdown');

    trigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isCurrentlyHidden = dropdown?.classList.contains('hidden');
      document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.add('hidden'));
      if (isCurrentlyHidden) {
        dropdown?.classList.remove('hidden');
      }
    });
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.add('hidden'));
  });

  // Traffic lights
  document.getElementById('traffic-light-close')?.addEventListener('click', async () => {
    if (confirm('Reset workspace to default? All local changes will be cleared.')) {
      await vfs.clearWorkspace();
      window.location.reload();
    }
  });

  document.getElementById('traffic-light-min')?.addEventListener('click', () => {
    const terminalPanel = document.getElementById('desktop-terminal-panel');
    terminalPanel?.classList.toggle('hidden');
    SoundManager.playPop();
  });

  document.getElementById('traffic-light-max')?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // Export as PNG snippet card
  const handleExportImage = () => {
    const active = vfs.getActiveFile();
    const editor = getEditor();
    if (!active || !editor) return;
    SoundManager.playPop();
    SnippetExporter.exportToPng(active.name, editor.getCode(), active.languageId);
    showToast('Code card downloaded!', '🖼️');
  };

  document.getElementById('menu-export-image')?.addEventListener('click', handleExportImage);
  document.addEventListener('webcode:export-image', handleExportImage);

  // Open Local Folder
  const handleOpenFolder = () => FileSystemAccessManager.openLocalFolder();
  document.getElementById('desktop-open-folder-btn')?.addEventListener('click', handleOpenFolder);
  document.getElementById('menu-open-local-folder')?.addEventListener('click', handleOpenFolder);

  // Local History
  const handleOpenHistory = () => HistoryManager.openHistoryModal();
  document.getElementById('menu-open-history')?.addEventListener('click', handleOpenHistory);
  document.getElementById('breadcrumb-history-btn')?.addEventListener('click', handleOpenHistory);

  // Terminal tab switcher
  const termTabButtons = document.querySelectorAll('.term-tab-btn');
  termTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      if (!tab) return;

      termTabButtons.forEach(b => {
        b.classList.remove('border-blue-500', 'text-blue-400', 'font-semibold');
        b.classList.add('border-transparent', 'text-slate-400');
      });
      btn.classList.add('border-blue-500', 'text-blue-400', 'font-semibold');
      btn.classList.remove('border-transparent', 'text-slate-400');

      document.querySelectorAll('.term-panel-content').forEach(p => p.classList.add('hidden'));
      document.getElementById(`term-panel-${tab}`)?.classList.remove('hidden');
    });
  });
}
