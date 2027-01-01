/**
 * Find in Files — Global workspace search controller
 */
import { vfs } from '../state/vfs';
import { escapeHtml } from './historyDiff';
import { workbenchStore } from '../state/workbenchStore';

export function setupSearchFiles(onJumpToFileLine?: (fileId: string, line: number) => void) {
  const searchInput = document.getElementById('search-input') as HTMLInputElement;
  const searchResultsList = document.getElementById('search-results-list');
  if (!searchInput || !searchResultsList) return;

  const runSearch = () => {
    const q = searchInput.value.trim().toLowerCase();

    if (!q) {
      searchResultsList.innerHTML = '<div class="text-zinc-500 text-[11px] font-mono p-4 text-center">Type to search across all workspace files</div>';
      return;
    }

    searchResultsList.innerHTML = '';
    const allFiles = vfs.getUserFiles();
    let matchCount = 0;

    allFiles.forEach(file => {
      const lines = file.content.split('\n');
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q)) {
          matchCount++;
          const item = document.createElement('div');
          item.className =
            'p-2 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 hover:bg-white/[0.07] cursor-pointer transition-all mb-1.5';
          item.innerHTML = `
            <div class="font-mono font-semibold text-[11px] text-emerald-400 flex items-center justify-between">
              <span class="truncate">/${escapeHtml(file.name)}</span>
              <span class="text-zinc-500 text-[10px] shrink-0 ml-2">Ln ${idx + 1}</span>
            </div>
            <div class="font-mono text-[10.5px] text-zinc-300 truncate mt-0.5">${escapeHtml(line.trim())}</div>
          `;
          item.onclick = () => {
            workbenchStore.setMode('ide');
            vfs.setActiveFile(file.id);
            if (onJumpToFileLine) {
              onJumpToFileLine(file.id, idx + 1);
            } else {
              window.dispatchEvent(new CustomEvent('webcode:goto-line', { detail: { line: idx + 1 } }));
            }
          };
          searchResultsList.appendChild(item);
        }
      });
    });

    if (matchCount === 0) {
      searchResultsList.innerHTML = `<div class="text-zinc-500 text-[11px] font-mono p-4 text-center">No matches for "${escapeHtml(q)}"</div>`;
    }
  };

  searchInput.addEventListener('input', runSearch);
  runSearch();
}
