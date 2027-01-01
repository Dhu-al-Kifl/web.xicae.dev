/**
 * Global Keyboard Shortcuts Dispatcher
 */
import { vfs } from '../state/vfs';
import { clearTerminal, promptTerminal } from './TerminalManager';
import { showToast } from './toastManager';
import { exitZenModeIfActive } from './zenMode';
import { SoundManager } from './SoundManager';
import { workbenchStore } from '../state/workbenchStore';
import type { CodeEditorManager } from '../editor/codemirror';

export function setupWorkbenchHotkeys(
  getEditor: () => CodeEditorManager | null,
  onRun: () => void
) {
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const isCmd = e.metaKey || e.ctrlKey;

    // ⌘ + Enter: Run Code
    if (isCmd && e.key === 'Enter') {
      e.preventDefault();
      onRun();
      return;
    }

    // ⌘ + P: Quick Open / Command Palette
    if (isCmd && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      document.getElementById('top-btn-find')?.click();
      return;
    }

    // ⌘ + S: Save file
    if (isCmd && e.key.toLowerCase() === 's') {
      e.preventDefault();
      const editor = getEditor();
      if (editor) {
        vfs.updateActiveFile(editor.getCode());
        showToast('Saved locally', '✓');
        SoundManager.playPop();
      }
      return;
    }

    // ⌘ + B: Toggle Explorer
    if (isCmd && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      workbenchStore.toggleTool('explorer');
      SoundManager.playPop();
      return;
    }

    // ⌘ + J: Toggle Terminal
    if (isCmd && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      workbenchStore.toggleTool('terminal');
      SoundManager.playPop();
      return;
    }

    // ⌘ + L: Clear Terminal
    if (isCmd && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      clearTerminal();
      promptTerminal();
      return;
    }

    // ⌥ + ⇧ + F: Format Document
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      const editor = getEditor();
      if (editor) {
        editor.formatDocument();
        showToast('Formatted document', '✨');
      }
      return;
    }

    // ⌘ + W: Close Active Tab
    if (isCmd && e.key.toLowerCase() === 'w') {
      e.preventDefault();
      const active = vfs.getActiveFile();
      if (active) vfs.closeTab(active.id);
      return;
    }

    // ⌘ + N: New File
    if (isCmd && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      const newFileBtn = document.getElementById('desktop-new-file');
      newFileBtn?.click();
      return;
    }

    // Escape: Exit Zen mode & close modals
    if (e.key === 'Escape') {
      exitZenModeIfActive();
      document.querySelectorAll('.fixed.inset-0').forEach(m => m.classList.add('hidden'));
    }
  });
}
