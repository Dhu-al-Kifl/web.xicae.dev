/**
 * Split Pane Manager — Side-by-side editing and live web preview
 */
import { vfs } from '../state/vfs';
import { SoundManager } from './SoundManager';
import { triggerDebouncedLivePreview } from './livePreview';
import type { CodeEditorManager } from '../editor/codemirror';

export function setupSplitManager(
  getEditor: () => CodeEditorManager | null,
  getEditorSplit: () => CodeEditorManager | null
) {
  let isSplitEditorActive = false;

  // Split Editor Toggle
  document.getElementById('desktop-split-editor-btn')?.addEventListener('click', () => {
    const splitContainer = document.getElementById('desktop-editor-container-split');
    const mainContainer = document.getElementById('desktop-editor-container');
    if (!splitContainer || !mainContainer) return;

    isSplitEditorActive = !isSplitEditorActive;
    if (isSplitEditorActive) {
      splitContainer.classList.remove('hidden');
      mainContainer.classList.remove('border-transparent');
      mainContainer.classList.add('border-slate-300', 'dark:border-slate-800');

      const activeFile = vfs.getActiveFile();
      if (!vfs.getSplitActiveFile() && activeFile) {
        vfs.setSplitActiveFile(activeFile.id);
      }
    } else {
      splitContainer.classList.add('hidden');
      mainContainer.classList.add('border-transparent');
      mainContainer.classList.remove('border-slate-300', 'dark:border-slate-800');
    }

    setTimeout(() => {
      getEditor()?.view?.requestMeasure();
      getEditorSplit()?.view?.requestMeasure();
    }, 50);
  });

  // Side-by-Side Live Web Preview Pane Toggle
  const splitPreviewPane = document.getElementById('desktop-editor-preview-split');
  const mainContainer = document.getElementById('desktop-editor-container');

  const toggleSplitPreview = () => {
    if (!splitPreviewPane) return;
    const isHidden = splitPreviewPane.classList.contains('hidden');
    if (isHidden) {
      splitPreviewPane.classList.remove('hidden');
      mainContainer?.classList.remove('border-transparent');
      mainContainer?.classList.add('border-slate-300', 'dark:border-slate-800');
      triggerDebouncedLivePreview(() => getEditor()?.getCode() || '');
      SoundManager.playPop();
    } else {
      splitPreviewPane.classList.add('hidden');
      mainContainer?.classList.remove('border-slate-300', 'dark:border-slate-800');
      mainContainer?.classList.add('border-transparent');
    }
    setTimeout(() => {
      getEditor()?.view?.requestMeasure();
    }, 50);
  };

  document.getElementById('desktop-live-preview-btn')?.addEventListener('click', toggleSplitPreview);
  document.getElementById('split-preview-close-btn')?.addEventListener('click', toggleSplitPreview);
  document.getElementById('split-preview-refresh-btn')?.addEventListener('click', () => {
    triggerDebouncedLivePreview(() => getEditor()?.getCode() || '');
    SoundManager.playPop();
  });
}
