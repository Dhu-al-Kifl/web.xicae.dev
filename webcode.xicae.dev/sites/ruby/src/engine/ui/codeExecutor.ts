/**
 * Code Execution Controller — Connects Editor to Supervisor & Terminal
 * Supports execution concurrency run-lock and instant hard-kill Stop (■).
 * Strictly < 170 lines rule.
 */
import { vfs } from '../state/vfs';
import { supervisor } from '../workers/supervisor';
import { writeToTerminal, promptTerminal, clearTerminal } from './TerminalManager';
import { SoundManager } from './SoundManager';
import { triggerDebouncedLivePreview } from './livePreview';
import { workbenchStore } from '../state/workbenchStore';
import { HistoryManager } from './HistoryManager';
import { isTauriApp, runNativeCode } from './tauriBridge';
import type { CodeEditorManager } from '../editor/codemirror';

export async function executeActiveCode(editor: CodeEditorManager | null) {
  // If already executing, clicking Stop (■) triggers instant worker termination
  if (workbenchStore.getState().executionStatus === 'running') {
    supervisor.abort();
    SoundManager.playPop();
    return;
  }

  // Fallback to global editor instance if not passed
  if (!editor && typeof window !== 'undefined') {
    editor = (window as any).__editor || (window as any).__webcode?.getEditor?.() || null;
  }

  // If workspace is still initializing on first load, wait briefly
  if (!editor || !vfs.getActiveFile()) {
    let waited = 0;
    while ((!editor || !vfs.getActiveFile()) && waited < 2500) {
      await new Promise(r => setTimeout(r, 100));
      waited += 100;
      if (!editor && typeof window !== 'undefined') {
        editor = (window as any).__editor || (window as any).__webcode?.getEditor?.() || null;
      }
    }
  }

  const active = vfs.getActiveFile();
  if (!active || !editor) return;

  const code = editor.getCode();
  vfs.updateActiveFile(code);
  await vfs.flush();

  // Take automatic Time Machine snapshot before execution
  try {
    HistoryManager.createSnapshot('pre-run').catch(() => {});
  } catch {}

  workbenchStore.setExecutionStatus('running');

  // Switch to terminal or preview tab in floating drawer and sync store
  if (active.languageId === 'html' || active.languageId === 'markdown') {
    workbenchStore.openTool('terminal', 'preview');
    triggerDebouncedLivePreview(() => code);
    if (typeof (window as any).openBottomPanel === 'function') {
      (window as any).openBottomPanel('terminal', 'preview');
    }
    if (active.languageId === 'html') {
      workbenchStore.setExecutionStatus('idle');
      return;
    }
  } else {
    workbenchStore.openTool('terminal', 'terminal');
    if (typeof (window as any).openBottomPanel === 'function') {
      (window as any).openBottomPanel('terminal', 'terminal');
    }
  }

  clearTerminal();

  try {
    let res: { success: boolean; executionTimeMs: number; isTimeout?: boolean; stderr?: string };

    if (isTauriApp()) {
      try {
        const cmdHeader = `› run ${active.name}\r\n`;
        writeToTerminal(cmdHeader);

        const nativeRes = await runNativeCode(active.languageId, code);
        if (nativeRes.stdout) {
          writeToTerminal(nativeRes.stdout.replace(/\r?\n/g, '\r\n'));
        }
        if (nativeRes.stderr) {
          writeToTerminal(nativeRes.stderr.replace(/\r?\n/g, '\r\n'));
        }
        res = {
          success: nativeRes.success,
          executionTimeMs: nativeRes.duration_ms,
          stderr: nativeRes.stderr
        };
      } catch (err: any) {
        // Fallback to client-side engine if native compiler is unavailable (e.g. Android)
        res = await supervisor.execute(
          {
            id: `run_${Date.now()}`,
            language: active.languageId as any,
            code,
            filename: active.name,
            files: vfs.getFiles(),
            timeoutMs: 30000
          },
          (chunk) => {
            writeToTerminal(chunk.chunk.replace(/\r?\n/g, '\r\n'));
          }
        );
      }
    } else {
      res = await supervisor.execute(
        {
          id: `run_${Date.now()}`,
          language: active.languageId as any,
          code,
          filename: active.name,
          files: vfs.getFiles(),
          timeoutMs: 30000
        },
        (chunk) => {
          writeToTerminal(chunk.chunk.replace(/\r?\n/g, '\r\n'));
        }
      );
    }

    if (res.stderr && !isTauriApp()) {
      writeToTerminal('\r\n' + res.stderr.replace(/\r?\n/g, '\r\n'));
    }

    const badge = document.getElementById('desktop-status-badge');
    if (badge) {
      if (res.success) {
        badge.textContent = `Done (${res.executionTimeMs}ms)`;
        badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium';
        SoundManager.playSuccess();
      } else {
        badge.textContent = res.isTimeout ? 'Timed Out' : 'Stopped / Error';
        badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-medium';
        SoundManager.playError();
      }
    }
  } catch (err: any) {
    writeToTerminal(`\r\n[WebCode Error]: ${err.message || err}\r\n`);
    const badge = document.getElementById('desktop-status-badge');
    if (badge) {
      badge.textContent = 'Error';
      badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-medium';
      SoundManager.playError();
    }
  } finally {
    workbenchStore.setExecutionStatus('idle');
    promptTerminal();
  }
}

function updateUiForExecutionStatus(status: 'idle' | 'running') {
  const topBtnRun = document.getElementById('top-btn-run');
  const badge = document.getElementById('desktop-status-badge');

  if (status === 'running') {
    if (topBtnRun) {
      topBtnRun.setAttribute('title', 'Stop Execution (■)');
      topBtnRun.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;
      topBtnRun.classList.remove('text-emerald-400', 'hover:text-emerald-300', 'bg-emerald-500/10', 'hover:bg-emerald-500/20');
      topBtnRun.classList.add('text-rose-400', 'hover:text-rose-300', 'bg-rose-500/20', 'hover:bg-rose-500/30');
    }
    if (badge) {
      badge.textContent = 'Running...';
      badge.className = 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium animate-pulse';
    }
  } else {
    if (topBtnRun) {
      topBtnRun.setAttribute('title', 'Run Code (⌘↵)');
      topBtnRun.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
      topBtnRun.classList.remove('text-rose-400', 'hover:text-rose-300', 'bg-rose-500/20', 'hover:bg-rose-500/30');
      topBtnRun.classList.add('text-emerald-400', 'hover:text-emerald-300', 'bg-emerald-500/10', 'hover:bg-emerald-500/20');
    }
  }
}

export function setupCodeExecutor(getEditor: () => CodeEditorManager | null) {
  const topBtnRun = document.getElementById('top-btn-run');

  const onRun = () => {
    if (document.getElementById('notebook-cells-container')) {
      window.dispatchEvent(new CustomEvent('webcode:run-cells'));
    } else {
      executeActiveCode(getEditor());
    }
  };

  topBtnRun?.addEventListener('click', onRun);
  window.addEventListener('webcode:run-code', onRun);

  workbenchStore.subscribe((state) => {
    updateUiForExecutionStatus(state.executionStatus);
  });
}
