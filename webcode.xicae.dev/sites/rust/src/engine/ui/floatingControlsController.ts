import { SoundManager } from './SoundManager';
import { showToast } from './toastManager';
import { workbenchStore } from '../state/workbenchStore';
import { vfs } from '../state/vfs';
import { projectManager } from '../storage/projectManager';
import { FileSystemAccessManager } from './FileSystemAccess';
import { HistoryManager } from './HistoryManager';
import { fitTerminal } from './TerminalManager';
import { renderPreviewNow, getLastPreviewHtml } from './livePreview';

import { setupTools } from '../../../../../packages/notebook/tools';

function setupFloatingControls() {
  setupTools({SoundManager, showToast, workbenchStore, vfs, projectManager, FileSystemAccessManager,
    HistoryManager, fitTerminal, renderPreviewNow, getLastPreviewHtml});
}
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupFloatingControls);
  } else {
    setupFloatingControls();
  }
  document.addEventListener('astro:page-load', setupFloatingControls);
}
