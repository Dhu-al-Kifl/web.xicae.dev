const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { DatabaseData, DatabaseRow } from './types';
import { createId } from '../../storage/defaultData';
import { openRowPeekModal } from './rowPeekModal';

export function renderTable(
  data: DatabaseData,
  onUpdate: (updatedData: DatabaseData, shouldReRender?: boolean) => void
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'w-full overflow-x-auto rounded-xl border border-black/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] shadow-xs';

  const table = document.createElement('table');
  table.className = 'w-full text-xs text-left border-collapse';

  const thead = document.createElement('thead');
  thead.className = 'bg-black/[0.02] dark:bg-white/[0.04] border-b border-black/10 dark:border-white/10 select-none';
  const headerTr = document.createElement('tr');

  data.columns.forEach((col) => {
    const th = document.createElement('th');
    th.className = 'p-2.5 font-medium text-ink-secondary dark:text-gray-400 border-r border-black/5 dark:border-white/5 min-w-[120px] cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors select-none';

    let indicator = '';
    if (data.sortColumnId === col.id) {
      indicator = data.sortDirection === 'asc' ? ' ▲' : ' ▼';
    }
    th.innerHTML = `<span class="flex items-center justify-between gap-1"><span>${escapeHtml(col.name)}</span><span class="text-[10px] text-ruby-core font-mono">${indicator}</span></span>`;
    th.title = 'Click to sort';

    th.addEventListener('click', (e) => {
      e.stopPropagation();
      if (data.sortColumnId !== col.id) {
        data.sortColumnId = col.id;
        data.sortDirection = 'asc';
      } else if (data.sortDirection === 'asc') {
        data.sortDirection = 'desc';
      } else {
        data.sortColumnId = null;
        data.sortDirection = null;
      }
      onUpdate(data, true);
    });

    headerTr.appendChild(th);
  });

  const thAction = document.createElement('th');
  thAction.className = 'w-20 p-2.5 text-center text-ink-muted';
  headerTr.appendChild(thAction);
  thead.appendChild(headerTr);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  tbody.className = 'divide-y divide-black/5 dark:divide-white/5';

  let displayRows = [...data.rows];
  if (data.filterStatus && data.filterStatus !== 'all') {
    const statusCol = data.columns.find((c) => c.type === 'status');
    if (statusCol) {
      displayRows = displayRows.filter((r) => (r[statusCol.id] || 'todo') === data.filterStatus);
    }
  }
  if (data.sortColumnId && data.sortDirection) {
    const colId = data.sortColumnId;
    const dir = data.sortDirection === 'asc' ? 1 : -1;
    displayRows.sort((a, b) => {
      const vA = a[colId] ?? '';
      const vB = b[colId] ?? '';
      return String(vA).localeCompare(String(vB)) * dir;
    });
  }

  displayRows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.className = 'group hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors';

    data.columns.forEach((col) => {
      const td = document.createElement('td');
      td.className = 'p-2 border-r border-black/5 dark:border-white/5 align-middle';
      const cellVal = row[col.id] ?? '';

      if (col.type === 'status') {
        const currentOpt = col.options?.find((o) => o.id === cellVal) || col.options?.[0];
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `px-2 py-0.5 rounded-md text-[11px] font-medium transition-transform hover:scale-105 cursor-pointer ${currentOpt?.color || 'bg-gray-100 text-gray-700'}`;
        pill.textContent = currentOpt?.label || 'None';
        pill.title = 'Click to cycle status';

        pill.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!col.options || col.options.length === 0) return;
          const curVal = row[col.id] || currentOpt?.id;
          const idx = col.options.findIndex((o) => o.id === curVal);
          const nextOpt = col.options[(idx + 1) % col.options.length];
          row[col.id] = nextOpt.id;
          pill.className = `px-2 py-0.5 rounded-md text-[11px] font-medium transition-transform hover:scale-105 cursor-pointer ${nextOpt.color || 'bg-gray-100 text-gray-700'}`;
          pill.textContent = nextOpt.label;
          onUpdate(data, false);
        });
        td.appendChild(pill);
      } else if (col.type === 'checkbox') {
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = !!cellVal;
        chk.className = 'w-4 h-4 rounded text-ruby-core accent-ruby-core cursor-pointer';
        chk.addEventListener('change', () => {
          row[col.id] = chk.checked;
          onUpdate(data, false);
        });
        td.appendChild(chk);
      } else if (col.type === 'date') {
        const input = document.createElement('input');
        input.type = 'date';
        input.value = cellVal;
        input.className = 'w-full bg-transparent text-xs text-ink-primary dark:text-gray-200 outline-none p-1 rounded hover:bg-black/5 dark:hover:bg-white/5';
        input.addEventListener('change', () => {
          row[col.id] = input.value;
          onUpdate(data, false);
        });
        td.appendChild(input);
      } else {
        const div = document.createElement('div');
        div.contentEditable = 'true';
        div.className = 'outline-none px-1.5 py-1 min-h-[1.5em] text-ink-primary dark:text-gray-200 rounded hover:bg-black/5 dark:hover:bg-white/5 focus:bg-white dark:focus:bg-[#1f2028] focus:ring-1 focus:ring-ruby-core/30';
        div.textContent = cellVal;
        div.addEventListener('input', () => {
          row[col.id] = div.textContent || '';
          onUpdate(data, false);
        });
        div.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            div.blur();
          }
        });
        div.addEventListener('blur', () => {
          if (row[col.id] !== div.textContent) {
            row[col.id] = div.textContent || '';
            onUpdate(data, false);
          }
        });
        td.appendChild(div);
      }

      tr.appendChild(td);
    });

    const tdAction = document.createElement('td');
    tdAction.className = 'p-1 text-center whitespace-nowrap';
    const actionWrap = document.createElement('div');
    actionWrap.className = 'flex items-center justify-center gap-1';

    const peekBtn = document.createElement('button');
    peekBtn.type = 'button';
    peekBtn.className =
      'row-peek-btn opacity-0 group-hover:opacity-100 text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 hover:text-ruby-core text-ink-muted transition-opacity cursor-pointer';
    peekBtn.textContent = 'Open';
    peekBtn.title = 'Open row';
    peekBtn.setAttribute('aria-label', 'Open row peek');
    peekBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openRowPeekModal(row, data.columns, () => onUpdate(data, true));
    });
    actionWrap.appendChild(peekBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className =
      'del-row-btn opacity-0 group-hover:opacity-100 text-ink-muted hover:text-red-500 w-6 h-6 flex items-center justify-center rounded text-sm transition-opacity cursor-pointer';
    delBtn.innerHTML = '&times;';
    delBtn.title = 'Delete row';
    delBtn.setAttribute('aria-label', 'Delete row');
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      data.rows = data.rows.filter((r) => r.id !== row.id);
      onUpdate(data, true);
    });
    actionWrap.appendChild(delBtn);
    tdAction.appendChild(actionWrap);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);

  const footerBar = document.createElement('div');
  footerBar.className = 'p-2 border-t border-black/10 dark:border-white/10 bg-black/[0.01] dark:bg-white/[0.01] flex items-center';
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className =
    'add-row-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-ink-primary dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer';
  addBtn.innerHTML = '<span class="text-sm font-bold">+</span> <span>New Row</span>';
  addBtn.setAttribute('aria-label', 'Add row');
  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const newRow: DatabaseRow = { id: createId() };
    data.columns.forEach((c) => {
      if (c.type === 'status') newRow[c.id] = c.options?.[0]?.id || 'todo';
      else if (c.type === 'checkbox') newRow[c.id] = false;
      else newRow[c.id] = '';
    });
    data.rows.push(newRow);
    onUpdate(data, true);
  });

  footerBar.appendChild(addBtn);
  container.appendChild(footerBar);

  return container;
}
