/**
 * Diagnostics & Problems Manager — Real-time LSP diagnostics wired to Problems Drawer
 */
import { escapeHtml } from './historyDiff';
import { workbenchStore } from '../state/workbenchStore';
import type { CodeEditorManager } from '../editor/codemirror';

export interface EditorDiagnostic {
  from: number;
  to: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export function setupDiagnosticsManager(getEditor: () => CodeEditorManager | null) {
  const statusErrCount = document.getElementById('status-err-count');
  const statusWarnCount = document.getElementById('status-warn-count');
  const problemsBadge = document.getElementById('problems-count-badge');
  const dockAlertDot = document.getElementById('dock-problems-dot');
  const problemsContainer = document.getElementById('problems-container');

  window.addEventListener('webcode:diagnostics-updated', (e: any) => {
    const { diagnostics = [], code = '' } = (e.detail || {}) as { diagnostics: EditorDiagnostic[]; code: string };

    let errCount = 0;
    let warnCount = 0;

    diagnostics.forEach(d => {
      if (d.severity === 'error') errCount++;
      else if (d.severity === 'warning') warnCount++;
    });

    const total = errCount + warnCount;
    if (statusErrCount) statusErrCount.textContent = errCount.toString();
    if (statusWarnCount) statusWarnCount.textContent = warnCount.toString();
    if (problemsBadge) {
      problemsBadge.textContent = total.toString();
      problemsBadge.classList.toggle('hidden', total === 0);
    }
    if (dockAlertDot) {
      dockAlertDot.classList.toggle('hidden', total === 0);
    }

    if (!problemsContainer) return;

    if (diagnostics.length === 0) {
      problemsContainer.innerHTML = `
        <div class="text-zinc-500 text-xs flex items-center gap-2 p-4 justify-center font-mono">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>No diagnostics detected in active file</span>
        </div>
      `;
      return;
    }

    const lines = code.split('\n');
    const getLineCol = (pos: number) => {
      let offset = 0;
      for (let i = 0; i < lines.length; i++) {
        const nextOffset = offset + lines[i].length + 1;
        if (pos < nextOffset) {
          return { line: i + 1, col: pos - offset + 1 };
        }
        offset = nextOffset;
      }
      return { line: lines.length, col: 1 };
    };

    problemsContainer.innerHTML = `
      <div class="space-y-1.5 p-2">
        ${diagnostics.map(d => {
          const { line, col } = getLineCol(d.from);
          const isErr = d.severity === 'error';
          const badge = isErr ? 'ERR' : 'WARN';
          const badgeColor = isErr
            ? 'text-rose-400 bg-rose-500/15 border-rose-500/30'
            : 'text-amber-400 bg-amber-500/15 border-amber-500/30';

          return `
            <div data-jump-line="${line}" data-jump-col="${col}" class="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.06] cursor-pointer transition-all flex items-center justify-between font-mono text-xs text-zinc-200 group">
              <div class="flex items-center gap-2 truncate">
                <span class="text-[9.5px] px-1.5 py-0.5 rounded border ${badgeColor} font-bold shrink-0 select-none">${badge}</span>
                <span class="truncate">${escapeHtml(d.message)}</span>
              </div>
              <span class="text-[10px] text-zinc-500 group-hover:text-zinc-200 font-mono shrink-0 select-none ml-2">Ln ${line}:${col}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;

    problemsContainer.querySelectorAll('[data-jump-line]').forEach(el => {
      el.addEventListener('click', () => {
        const line = parseInt(el.getAttribute('data-jump-line') || '1', 10);
        const col = parseInt(el.getAttribute('data-jump-col') || '1', 10);
        workbenchStore.setMode('ide');
        setTimeout(() => getEditor()?.goToLine(line, col), 30);
      });
    });
  });
}
