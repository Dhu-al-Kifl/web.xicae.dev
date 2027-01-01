const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { DatabaseData, DatabaseRow } from './types';
import { createId } from '../../storage/defaultData';
import { openRowPeekModal } from './rowPeekModal';

export function renderKanban(
  data: DatabaseData,
  onUpdate: (updatedData: DatabaseData, shouldReRender?: boolean) => void
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'w-full overflow-x-auto pb-2 select-none';

  const board = document.createElement('div');
  board.className = 'flex items-start gap-3 min-w-max py-1';

  const statusCol = data.columns.find((c) => c.type === 'status');
  const titleCol = data.columns.find((c) => c.type === 'title') || data.columns[0];
  const tagsCol = data.columns.find((c) => c.type === 'tags');
  const dateCol = data.columns.find((c) => c.type === 'date');

  let options = statusCol?.options || [
    { id: 'todo', label: 'To Do', color: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300' },
    { id: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
    { id: 'done', label: 'Done', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  ];

  if (data.filterStatus && data.filterStatus !== 'all') {
    options = options.filter((o) => o.id === data.filterStatus);
  }

  options.forEach((opt, optIdx) => {
    const lane = document.createElement('div');
    lane.className = 'w-64 sm:w-72 bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 rounded-2xl p-2.5 flex flex-col gap-2 shrink-0 transition-colors';
    lane.dataset.statusId = opt.id;

    const cardsInLane = data.rows.filter((r) => (r[statusCol?.id || ''] || 'todo') === opt.id);

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between px-1 py-0.5';
    header.innerHTML = `
      <div class="flex items-center gap-1.5">
        <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${escapeHtml(opt.color)}">${escapeHtml(opt.label)}</span>
        <span class="text-[11px] font-mono text-ink-muted">(${cardsInLane.length})</span>
      </div>
      <button type="button" class="add-card-lane-btn text-ink-muted hover:text-ink-primary dark:hover:text-white p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 text-sm" title="Add task to ${escapeHtml(opt.label)}" aria-label="Add task to ${escapeHtml(opt.label)}">+</button>
    `;
    lane.appendChild(header);

    const cardList = document.createElement('div');
    cardList.className = 'space-y-2 min-h-[50px] flex-1';

    cardList.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      lane.classList.add('bg-black/[0.04]', 'dark:bg-white/[0.06]');
    });

    cardList.addEventListener('dragleave', () => {
      lane.classList.remove('bg-black/[0.04]', 'dark:bg-white/[0.06]');
    });

    cardList.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      lane.classList.remove('bg-black/[0.04]', 'dark:bg-white/[0.06]');
      const rowId = e.dataTransfer?.getData('text/plain');
      if (!rowId || !statusCol) return;
      const targetRow = data.rows.find((r) => r.id === rowId);
      if (targetRow && targetRow[statusCol.id] !== opt.id) {
        targetRow[statusCol.id] = opt.id;
        onUpdate(data, true);
      }
    });

    cardsInLane.forEach((row) => {
      const card = document.createElement('div');
      card.draggable = true;
      card.className = 'group bg-white dark:bg-[#1a1b22] border border-black/10 dark:border-white/10 rounded-xl p-3 shadow-xs hover:shadow-md transition-all cursor-grab active:cursor-grabbing';

      card.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        card.classList.add('opacity-40');
        e.dataTransfer?.setData('text/plain', row.id);
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('opacity-40');
      });

      const titleVal = row[titleCol.id] || 'Untitled task';
      const tagVal = tagsCol ? row[tagsCol.id] : null;
      const dateVal = dateCol ? row[dateCol.id] : null;

      card.innerHTML = `
        <div class="flex items-start justify-between gap-1 mb-1.5">
          <div class="card-title text-xs font-medium text-ink-primary dark:text-gray-100 flex-1 outline-none break-words" contenteditable="true">${escapeHtml(titleVal)}</div>
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button type="button" class="row-peek-btn text-ink-muted hover:text-ruby-core text-[10px] font-mono px-1 rounded hover:bg-black/5 dark:hover:bg-white/5" title="Open card" aria-label="Open card peek">Open</button>
            <button type="button" class="del-card-btn text-ink-muted hover:text-red-500 text-xs px-1" title="Delete card" aria-label="Delete card">&times;</button>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 text-[10px] text-ink-muted pt-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${tagVal ? `<span class="px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-ink-secondary dark:text-gray-300 font-mono">${tagVal}</span>` : ''}
            ${dateVal ? `<span>📅 ${dateVal}</span>` : ''}
          </div>
          <div class="flex items-center gap-0.5">
            ${optIdx > 0 ? `<button type="button" class="move-prev-btn p-1 text-[11px] rounded hover:bg-black/5 dark:hover:bg-white/10 text-ink-muted hover:text-ink-primary" title="Move left" aria-label="Move left">←</button>` : ''}
            ${optIdx < options.length - 1 ? `<button type="button" class="move-next-btn p-1 text-[11px] rounded hover:bg-black/5 dark:hover:bg-white/10 text-ink-muted hover:text-ink-primary" title="Move right" aria-label="Move right">→</button>` : ''}
          </div>
        </div>
      `;

      const titleEl = card.querySelector('.card-title') as HTMLElement;
      titleEl?.addEventListener('input', () => {
        row[titleCol.id] = titleEl.textContent || '';
        onUpdate(data, false);
      });
      titleEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          titleEl.blur();
        }
      });
      titleEl?.addEventListener('blur', () => {
        if (row[titleCol.id] !== titleEl.textContent) {
          row[titleCol.id] = titleEl.textContent || '';
          onUpdate(data, false);
        }
      });

      card.querySelector('.row-peek-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        openRowPeekModal(row, data.columns, () => onUpdate(data, true));
      });

      card.querySelector('.del-card-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        data.rows = data.rows.filter((r) => r.id !== row.id);
        onUpdate(data, true);
      });

      card.querySelector('.move-prev-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (statusCol && optIdx > 0) {
          row[statusCol.id] = options[optIdx - 1].id;
          onUpdate(data, true);
        }
      });

      card.querySelector('.move-next-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (statusCol && optIdx < options.length - 1) {
          row[statusCol.id] = options[optIdx + 1].id;
          onUpdate(data, true);
        }
      });

      cardList.appendChild(card);
    });

    lane.appendChild(cardList);

    header.querySelector('.add-card-lane-btn')?.addEventListener('click', () => {
      const newRow: DatabaseRow = { id: createId() };
      data.columns.forEach((c) => {
        if (c.type === 'status') newRow[c.id] = opt.id;
        else if (c.type === 'title') newRow[c.id] = 'New Task';
        else newRow[c.id] = '';
      });
      data.rows.push(newRow);
      onUpdate(data, true);
    });

    board.appendChild(lane);
  });

  container.appendChild(board);
  return container;
}
