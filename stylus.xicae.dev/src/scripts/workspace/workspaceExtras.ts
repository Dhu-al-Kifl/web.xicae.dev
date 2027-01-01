import type { Page } from '../../types/workspace';
import type { BlockEngine } from '../editor/blockEngine';
import { workspaceDb } from '../storage/db';
import { recordPageCommit, formatRelativeTime } from './historyManager';
import { buildWorkspaceGraphSvg } from './graphModal';

export interface ExtrasCallbacks {
  getPages: () => Page[];
  getCurrentPage: () => Page | null;
  onRestorePage: (pageId: string) => Promise<void>;
  onPurgePage: (pageId: string) => Promise<void>;
  onSwitchPage: (pageId: string) => Promise<void>;
  blockEngine: BlockEngine;
}

export function initWorkspaceExtras(cb: ExtrasCallbacks): {
  refreshTrashBadge: () => void;
  refreshSplitPane: () => void;
} {
  const historyModal = document.getElementById('historyDrawerModal');
  const historyList = document.getElementById('historyCommitsList');
  const commitInput = document.getElementById('commitMessageInput') as HTMLInputElement | null;
  const trashModal = document.getElementById('trashBinModal');
  const trashList = document.getElementById('trashListContainer');
  const trashBadge = document.getElementById('sidebarTrashCount');
  const graphModal = document.getElementById('workspaceGraphModal');
  const graphCanvas = document.getElementById('workspaceGraphCanvas');
  const splitPane = document.getElementById('splitReferencePane');
  const splitSelect = document.getElementById('splitPageSelect') as HTMLSelectElement | null;
  const splitContent = document.getElementById('splitPaneContent');

  const refreshTrashBadge = () => {
    const count = cb.getPages().filter((p) => p.isArchived).length;
    if (trashBadge) trashBadge.textContent = String(count);
  };

  const renderCommits = async () => {
    const page = cb.getCurrentPage();
    if (!historyList || !page) return;
    const commits = await workspaceDb.getCommits(page.id);
    historyList.innerHTML = '';

    if (commits.length === 0) {
      historyList.innerHTML = '<div class="py-6 text-center font-mono text-ink-muted">No commits saved yet. Edit or create a checkpoint above.</div>';
      return;
    }

    commits.forEach((c, idx) => {
      const card = document.createElement('div');
      card.className = 'p-2.5 rounded-xl border flex flex-col gap-1.5';
      card.style.cssText = 'background: #0c0c0f; border-color: rgba(235, 227, 213, 0.10);';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold truncate" style="color: var(--stylus-ink);">${c.message.replace(/</g, '&lt;')}</span>
          <span class="font-mono text-[10px] shrink-0" style="color: var(--stylus-accent);">${formatRelativeTime(c.createdAt)}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] font-mono" style="color: var(--stylus-ink-muted);">
          <span>${c.blockCount} blocks &bull; ${c.wordCount} words${idx === 0 ? ' (latest)' : ''}</span>
          <button type="button" class="restore-commit-btn px-2 py-0.5 rounded-md hover:bg-white/10" style="color: var(--stylus-ink);">Restore</button>
        </div>
      `;
      card.querySelector('.restore-commit-btn')?.addEventListener('click', () => {
        cb.blockEngine.applySnapshot(c.snapshot);
        historyModal?.classList.add('hidden');
      });
      historyList.appendChild(card);
    });
  };

  document.getElementById('appHistoryBtn')?.addEventListener('click', async () => {
    historyModal?.classList.remove('hidden');
    await renderCommits();
  });
  document.getElementById('closeHistoryModalBtn')?.addEventListener('click', () => {
    historyModal?.classList.add('hidden');
  });
  historyModal?.addEventListener('click', (e) => {
    if (e.target === historyModal) historyModal.classList.add('hidden');
  });
  document.getElementById('saveSnapshotBtn')?.addEventListener('click', async () => {
    const page = cb.getCurrentPage();
    if (!page) return;
    const msg = commitInput?.value.trim() || 'Manual checkpoint';
    await recordPageCommit(page, msg, true);
    if (commitInput) commitInput.value = '';
    await renderCommits();
  });

  const renderTrash = () => {
    if (!trashList) return;
    const trashed = cb.getPages().filter((p) => p.isArchived);
    trashList.innerHTML = '';
    if (trashed.length === 0) {
      trashList.innerHTML = '<div class="py-6 text-center font-mono text-ink-muted">Trash is empty</div>';
      return;
    }
    trashed.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'p-2.5 rounded-xl border flex items-center justify-between gap-2';
      row.style.cssText = 'background: #0c0c0f; border-color: rgba(235, 227, 213, 0.10);';
      row.innerHTML = `
        <div class="flex items-center gap-2 min-w-0">
          <span>${p.icon || '📄'}</span>
          <span class="truncate font-medium" style="color: var(--stylus-ink);">${(p.title || 'Untitled').replace(/</g, '&lt;')}</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
          <button type="button" class="restore-page-btn px-2 py-1 rounded-md hover:bg-white/10" style="color: var(--stylus-accent);">Restore</button>
          <button type="button" class="purge-page-btn px-2 py-1 rounded-md hover:bg-white/10 text-red-400">Delete</button>
        </div>
      `;
      row.querySelector('.restore-page-btn')?.addEventListener('click', async () => {
        await cb.onRestorePage(p.id);
        renderTrash();
        refreshTrashBadge();
      });
      row.querySelector('.purge-page-btn')?.addEventListener('click', async () => {
        await cb.onPurgePage(p.id);
        renderTrash();
        refreshTrashBadge();
      });
      trashList.appendChild(row);
    });
  };

  document.getElementById('sidebarTrashBtn')?.addEventListener('click', () => {
    renderTrash();
    trashModal?.classList.remove('hidden');
  });
  document.getElementById('closeTrashModalBtn')?.addEventListener('click', () => trashModal?.classList.add('hidden'));
  trashModal?.addEventListener('click', (e) => {
    if (e.target === trashModal) trashModal.classList.add('hidden');
  });

  const openGraph = () => {
    if (!graphCanvas || !graphModal) return;
    graphCanvas.innerHTML = buildWorkspaceGraphSvg(cb.getPages(), cb.getCurrentPage()?.id || null);
    graphCanvas.querySelectorAll('[data-graph-page]').forEach((g) => {
      g.addEventListener('click', async () => {
        const pid = g.getAttribute('data-graph-page');
        if (pid) {
          await cb.onSwitchPage(pid);
          graphModal.classList.add('hidden');
        }
      });
    });
    graphModal.classList.remove('hidden');
  };

  document.getElementById('sidebarGraphBtn')?.addEventListener('click', openGraph);
  document.getElementById('openGraphBtn')?.addEventListener('click', openGraph);
  document.getElementById('closeGraphModalBtn')?.addEventListener('click', () => graphModal?.classList.add('hidden'));
  graphModal?.addEventListener('click', (e) => {
    if (e.target === graphModal) graphModal.classList.add('hidden');
  });

  const refreshSplitPane = () => {
    if (!splitPane || splitPane.classList.contains('hidden') || !splitSelect || !splitContent) return;
    const pages = cb.getPages().filter((p) => !p.isArchived);
    const prev = splitSelect.value;
    splitSelect.innerHTML = '';
    pages.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.icon || '📄'} ${p.title || 'Untitled'}`;
      splitSelect.appendChild(opt);
    });
    const fallback = pages.find((p) => p.id !== cb.getCurrentPage()?.id)?.id || pages[0]?.id || '';
    splitSelect.value = pages.some((p) => p.id === prev) ? prev : fallback;
    const target = pages.find((p) => p.id === splitSelect.value);
    if (!target) {
      splitContent.innerHTML = '';
      return;
    }
    splitContent.innerHTML = `<h3 class="text-sm font-bold mb-2" style="color: var(--stylus-ink);">${target.icon || ''} ${(target.title || 'Untitled').replace(/</g, '&lt;')}</h3>` +
      target.blocks
        .map((b) => `<div class="py-0.5">${(b.content || '').replace(/<[^>]*>/g, '')}</div>`)
        .join('');
  };

  splitSelect?.addEventListener('change', refreshSplitPane);
  document.getElementById('appSplitBtn')?.addEventListener('click', () => {
    splitPane?.classList.toggle('hidden');
    refreshSplitPane();
  });
  document.getElementById('closeSplitPaneBtn')?.addEventListener('click', () => {
    splitPane?.classList.add('hidden');
  });

  refreshTrashBadge();
  return { refreshTrashBadge, refreshSplitPane };
}
