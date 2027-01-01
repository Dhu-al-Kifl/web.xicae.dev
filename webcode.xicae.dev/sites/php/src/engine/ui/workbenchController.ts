import { mountNotebook } from './notebookStudioController';
/**
 * WebCode IDE Master Workbench Controller
 * Client-Side Execution Orchestrator
 */
import { CodeEditorManager } from '../editor/codemirror';
import { vfs } from '../state/vfs';
import { initXTerm } from './TerminalManager';
import { SoundManager } from './SoundManager';
import { ShareManager } from './ShareManager';
import { renderExplorer, renderTabs } from './ExplorerController';
import { setupCommandPalette } from './CommandPalette';
import { setupContextMenuActions } from './ContextMenu';
import { getFileIcon, formatLanguageName } from './utils';
import { showToast } from './toastManager';
import { updateDocStats, updateDocumentOutline, resetOutlineCache } from './docOutline';
import { triggerDebouncedLivePreview } from './livePreview';
import { getIsDarkTheme, updateThemeToggleIcons, applyTheme, toggleTheme } from './themeManager';
import { setupPanelResizer } from './panelResizer';
import { setupCodeExecutor, executeActiveCode } from './codeExecutor';
import { setupWorkbenchActions } from './workbenchActions';
import { setupWorkbenchHotkeys } from './workbenchHotkeys';
import { setupTerminalCli } from './terminalCli';
import { setupSearchFiles } from './searchFiles';
import { setupFileDialogs } from './fileDialogs';
import { safeStorage } from '../storage/safeStorage';
import { setupSplitManager } from './splitManager';
import { setupSettings, readCustomizeOptions } from './settingsManager';
import { setupMenuManager } from './menuManager';
import { setupDiagnosticsManager } from './diagnosticsManager';
import { wasmCacheManager } from '../storage/wasmCacheManager';
import { gitManager } from './gitManager';
import { supervisor } from '../workers/supervisor';
import { projectManager } from '../storage/projectManager';

let editor: CodeEditorManager | null = null;
let editorSplit: CodeEditorManager | null = null;
let isBindingToVfs = false;
let isBindingToVfsSplit = false;
let currentRenderedActiveId: string | null = null;
let currentRenderedSplitActiveId: string | null = null;
let actionsInitialized = false;

export async function initWorkbench() {
  const container = document.getElementById('desktop-editor-container');
  const containerSplit = document.getElementById('desktop-editor-container-split');
  if (!container || !containerSplit) return;

  if (editor) editor.destroy();
  if (editorSplit) editorSplit.destroy();

  const isDark = getIsDarkTheme();
  updateThemeToggleIcons(isDark);
  initXTerm();
  SoundManager.init();
  const workbench = document.getElementById('desktop-workbench');
  const defaultLangId = workbench?.dataset.lang || 'javascript';
  const defaultExt = workbench?.dataset.ext || '.js';
  const defaultCode = decodeURIComponent(workbench?.dataset.code || '');
  const urlProject = new URLSearchParams(window.location.search).get('project');
  const storedProject = projectManager.getActiveProjectId();
  const baseProject = workbench?.dataset.project || 'default';
  const isUniversalIde = !baseProject || baseProject === 'default' || baseProject === 'webcode';

  const triggerPrewarm = () => {
    wasmCacheManager.prewarmWasmCache(isUniversalIde ? undefined : defaultLangId).catch(() => {});
  };
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as any).requestIdleCallback(triggerPrewarm, { timeout: 3500 });
  } else {
    setTimeout(triggerPrewarm, 1500);
  }

  const rawProjectId = urlProject || (storedProject && storedProject !== 'default' ? storedProject : 'default');
  const activeProjectId = rawProjectId === baseProject ? 'default' : rawProjectId;
  projectManager.setActiveProjectId(activeProjectId);

  editor = new CodeEditorManager();
  editorSplit = new CodeEditorManager();
  await vfs.init(defaultLangId, defaultExt, defaultCode, activeProjectId);

  if (!actionsInitialized) mountNotebook({ vfs, supervisor, SoundManager });

  // Decode playground URL if present
  const sharedSnippet = ShareManager.decodeFromHash();
  if (sharedSnippet) {
    const created = await vfs.createFile(sharedSnippet.name, undefined, sharedSnippet.code);
    if (created) vfs.setActiveFile(created.id);
    history.replaceState(null, '', window.location.pathname);
    showToast(`Loaded playground: ${sharedSnippet.name}`, '🔗');
  }

  if (typeof window !== 'undefined') {
    (window as any).vfs = vfs;
    (window as any).__runtimeSupervisor = supervisor;
    (window as any).__editor = editor;
  }

  if (typeof window !== 'undefined' && !actionsInitialized) {
    window.addEventListener('beforeunload', () => { vfs.flush(); });
    window.addEventListener('pagehide', () => { vfs.flush(); });
  }

  const savedEditorTheme = safeStorage.getItem('webcode_editor_theme') || 'aura-dark';
  const active = vfs.getActiveFile();

  if (active) {
    currentRenderedActiveId = active.id;
    updateDocStats(active.content);
    editor.init(
      container,
      active.content,
      active.languageId,
      (newCode) => {
        if (!isBindingToVfs && currentRenderedActiveId) {
          vfs.updateFileContent(currentRenderedActiveId, newCode);
          const currentFile = vfs.getActiveFile();
          const langId = currentFile?.languageId || 'plaintext';
          updateDocStats(newCode);
          updateDocumentOutline(newCode, langId, (line) => editor?.goToLine(line));
          triggerDebouncedLivePreview(() => newCode);
        }
      },
      isDark,
      savedEditorTheme
    );
    editor.applyCustomizeOptions(readCustomizeOptions());
    updateDocumentOutline(active.content, active.languageId, (line) => editor?.goToLine(line));
  }

  // Subscribe to reactive VFS store
  vfs.subscribe((files, activeId, splitActiveId) => {
    renderExplorer(files, activeId);
    renderTabs(files, activeId);

    const countBadge = document.getElementById('workspace-file-count');
    if (countBadge) {
      const visibleCount = vfs.getUserFileCount();
      countBadge.textContent = `${visibleCount} ${visibleCount === 1 ? 'file' : 'files'}`;
    }

    // Main editor synchronization
    if (activeId && activeId !== currentRenderedActiveId) {
      currentRenderedActiveId = activeId;
      const activeFile = files.find(f => f.id === activeId);
      if (activeFile && editor) {
        resetOutlineCache();
        isBindingToVfs = true;
        editor.setCode(activeFile.content);
        editor.setLanguage(activeFile.languageId);
        updateDocStats(activeFile.content);
        updateDocumentOutline(activeFile.content, activeFile.languageId, (line) => editor?.goToLine(line));
        isBindingToVfs = false;
      }
    }

    // Split editor synchronization
    if (splitActiveId && splitActiveId !== currentRenderedSplitActiveId) {
      currentRenderedSplitActiveId = splitActiveId;
      const splitFile = files.find(f => f.id === splitActiveId);
      if (splitFile && editorSplit) {
        isBindingToVfsSplit = true;
        if (!containerSplit.querySelector('.cm-editor')) {
          editorSplit.init(
            containerSplit,
            splitFile.content,
            splitFile.languageId,
            (newCode) => {
              if (!isBindingToVfsSplit && currentRenderedSplitActiveId) {
                vfs.updateFileContent(currentRenderedSplitActiveId, newCode);
              }
            },
            getIsDarkTheme(),
            safeStorage.getItem('webcode_editor_theme') || 'aura-dark'
          );
          editorSplit.applyCustomizeOptions(readCustomizeOptions());
        } else {
          editorSplit.setCode(splitFile.content);
          editorSplit.setLanguage(splitFile.languageId);
        }
        isBindingToVfsSplit = false;
      }
    }

    // Update Topbar and status bar metadata
    const activeFile = files.find(f => f.id === activeId);
    if (activeFile) {
      const topbarCurrentFile = document.getElementById('topbar-current-file');
      const statusLangLabel = document.getElementById('status-lang-label');
      const bIcon = document.getElementById('breadcrumb-file-icon');
      const bName = document.getElementById('breadcrumb-file-name-text');

      if (topbarCurrentFile) {
        topbarCurrentFile.textContent = activeFile.name;
      }
      if (statusLangLabel) {
        statusLangLabel.textContent = formatLanguageName(activeFile.name, activeFile.languageId);
      }
      if (bIcon) bIcon.innerHTML = getFileIcon(activeFile.name);
      if (bName) bName.textContent = activeFile.name;
    }
  });

  if (!actionsInitialized) {
    (window as any).__webcodeFsSyncWrite = (path: string, content: string) => {
      import('./FileSystemAccess').then(m => m.FileSystemAccessManager.writeFileToLinkedFolder(path, content));
    };
    (window as any).__webcodeFsSyncDelete = (path: string) => {
      import('./FileSystemAccess').then(m => m.FileSystemAccessManager.deleteFromLinkedFolder(path));
    };

    setupPanelResizer();
    setupCodeExecutor(() => editor);
    setupWorkbenchActions(() => editor);
    setupWorkbenchHotkeys(
      () => editor,
      () => window.dispatchEvent(new CustomEvent('webcode:run-code'))
    );
    setupCommandPalette();
    setupContextMenuActions();
    setupTerminalCli(() => editor?.formatDocument());
    setupSearchFiles((fileId, line) => {
      vfs.setActiveFile(fileId);
      setTimeout(() => editor?.goToLine(line), 60);
    });
    setupFileDialogs();
    setupSplitManager(() => editor, () => editorSplit);
    setupSettings(() => editor, () => editorSplit);
    setupMenuManager(() => editor);
    setupDiagnosticsManager(() => editor);

    document.querySelectorAll('.mobile-symbol-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const sym = btn.getAttribute('data-sym');
        if (sym && editor) {
          editor.insertSymbol(sym);
          SoundManager.playPop();
          if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(8);
          }
        }
      });
    });

    document.getElementById('desktop-theme-toggle')?.addEventListener('click', () => {
      toggleTheme((isDarkTheme, themeId) => {
        editor?.setTheme(isDarkTheme, themeId);
        editorSplit?.setTheme(isDarkTheme, themeId);
      });
    });
    document.getElementById('activity-btn-theme')?.addEventListener('click', () => {
      toggleTheme((isDarkTheme, themeId) => {
        editor?.setTheme(isDarkTheme, themeId);
        editorSplit?.setTheme(isDarkTheme, themeId);
      });
    });

    window.addEventListener('webcode:undo', () => {
      if (document.getElementById('notebook-cells-container')) return;
      const target = editorSplit?.view?.hasFocus ? editorSplit : editor;
      target?.undo();
    });
    window.addEventListener('webcode:redo', () => {
      if (document.getElementById('notebook-cells-container')) return;
      const target = editorSplit?.view?.hasFocus ? editorSplit : editor;
      target?.redo();
    });
    window.addEventListener('webcode:goto-line', (e: any) => {
      const line = e.detail?.line || 1;
      const col = e.detail?.col || 1;
      setTimeout(() => editor?.goToLine(line, col), 40);
    });
    document.addEventListener('webcode:format-document', () => {
      if (document.getElementById('notebook-cells-container')) return;
      editor?.formatDocument();
    });
    window.addEventListener('webcode:file-restored', (e: any) => {
      const active = vfs.getActiveFile();
      if (active && editor && e.detail?.fileId === active.id) {
        isBindingToVfs = true;
        editor.setCode(e.detail.content || '');
        isBindingToVfs = false;
      }
    });

    if (typeof window !== 'undefined') {
      (window as any).__webcode = {
        getEditor: () => editor,
        getEditorSplit: () => editorSplit,
        vfs,
        gitManager,
        supervisor
      };
    }

    actionsInitialized = true;
  }
}

// Auto-boot on load
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkbench);
  } else {
    initWorkbench();
  }
  document.addEventListener('astro:page-load', initWorkbench);
}
