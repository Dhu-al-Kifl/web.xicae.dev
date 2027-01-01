/**
 * Document Outline & Statistics Manager
 * High-performance debounced symbol parsing and statistics calculation.
 * Strictly < 100 lines.
 */
import { DocumentOutlineExtractor, type DocumentSymbol } from '../editor/outline';
import { SoundManager } from './SoundManager';

let docStatsRaf: number | null = null;
let outlineTimer: any = null;
let lastOutlineSignature: string = '';

export function resetOutlineCache() {
  lastOutlineSignature = '';
}

export function updateDocStats(code: string) {
  if (docStatsRaf !== null) cancelAnimationFrame(docStatsRaf);
  docStatsRaf = requestAnimationFrame(() => {
    docStatsRaf = null;
    const statsEl = document.getElementById('status-doc-stats');
    if (statsEl) {
      const lines = code.split('\n').length;
      const chars = code.length;
      statsEl.textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}, ${chars} chars`;
    }
  });
}

export function updateDocumentOutline(
  code: string,
  languageId: string,
  onSelectLine: (line: number) => void
) {
  if (outlineTimer) clearTimeout(outlineTimer);

  outlineTimer = setTimeout(() => {
    outlineTimer = null;
    const listElem = document.getElementById('explorer-outline-list');
    const countElem = document.getElementById('outline-symbol-count');
    const breadcrumbSymbol = document.getElementById('breadcrumb-symbol-name');
    if (!listElem) return;

    const symbols = DocumentOutlineExtractor.extractSymbols(code, languageId);
    if (countElem) {
      countElem.textContent = `${symbols.length} ${symbols.length === 1 ? 'symbol' : 'symbols'}`;
    }

    if (symbols.length === 0) {
      if (lastOutlineSignature !== `${languageId}:__empty__`) {
        lastOutlineSignature = `${languageId}:__empty__`;
        listElem.innerHTML = `<div class="text-slate-400 dark:text-slate-500 text-[11px] italic p-2 text-center select-none">No symbols in active file</div>`;
      }
      if (breadcrumbSymbol) breadcrumbSymbol.textContent = 'Top level';
      return;
    }

    const currentSignature = `${languageId}:${symbols.map(s => `${s.line}:${s.name}`).join('|')}`;
    if (currentSignature === lastOutlineSignature) {
      return;
    }
    lastOutlineSignature = currentSignature;

    if (breadcrumbSymbol && symbols[0]) {
      breadcrumbSymbol.textContent = `${symbols[0].icon} ${symbols[0].name}`;
    }

    const fragment = document.createDocumentFragment();
    symbols.forEach(sym => {
      const item = document.createElement('div');
      item.className = 'flex items-center justify-between px-2 py-1 rounded-md hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors text-slate-700 dark:text-slate-300 group';
      item.innerHTML = `
        <div class="flex items-center gap-1.5 truncate">
          <span class="text-xs shrink-0 select-none">${sym.icon}</span>
          <span class="truncate font-mono text-[11px]">${sym.name}</span>
          ${sym.detail ? `<span class="text-[9px] text-slate-400 truncate opacity-70">${sym.detail}</span>` : ''}
        </div>
        <span class="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 select-none">:${sym.line}</span>
      `;

      item.onclick = () => {
        onSelectLine(sym.line);
        if (breadcrumbSymbol) breadcrumbSymbol.textContent = `${sym.icon} ${sym.name}`;
        SoundManager.playPop();
      };

      fragment.appendChild(item);
    });

    listElem.innerHTML = '';
    listElem.appendChild(fragment);
  }, 120);
}
