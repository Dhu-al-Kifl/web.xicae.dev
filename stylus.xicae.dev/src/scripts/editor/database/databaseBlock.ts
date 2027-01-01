import type { Block } from '../../../types/workspace';
import type { DatabaseData } from './types';
import { createDefaultDatabase } from './defaultDatabase';
import { renderTable } from './renderTable';
import { renderKanban } from './renderKanban';
import { renderGallery } from './renderGallery';
import { createId } from '../../storage/defaultData';

export function renderDatabaseBlock(block: Block): HTMLElement {
  if (!block.properties) block.properties = {};
  if (!block.properties.databaseData) {
    block.properties.databaseData = createDefaultDatabase('table');
  }

  const container = document.createElement('div');
  container.className = 'database-block w-full my-3 flex flex-col gap-2 min-w-0';

  const renderContent = () => {
    container.innerHTML = '';
    const data: DatabaseData = block.properties?.databaseData || createDefaultDatabase('table');

    const toolbar = document.createElement('div');
    toolbar.className = 'flex items-center justify-between gap-2 text-xs py-1 select-none flex-wrap';

    const viewSwitch = document.createElement('div');
    viewSwitch.className = 'flex items-center gap-1 p-0.5 rounded-lg bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5';

    const view = data.currentView || 'table';

    (['table', 'kanban', 'gallery'] as const).forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors ${
        view === v
          ? 'bg-white dark:bg-[#1a1b22] text-ink-primary dark:text-white shadow-xs'
          : 'text-ink-secondary dark:text-gray-400 hover:text-ink-primary'
      }`;
      const icon = v === 'table' ? '⊞' : v === 'kanban' ? '📋' : '▤';
      const label = v === 'table' ? 'Table' : v === 'kanban' ? 'Kanban' : 'Gallery';
      btn.innerHTML = `<span>${icon}</span> <span>${label}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (data.currentView !== v) {
          data.currentView = v;
          notifyUpdate(data);
          renderContent();
        }
      });
      viewSwitch.appendChild(btn);
    });

    const csvBtn = document.createElement('button');
    csvBtn.type = 'button';
    csvBtn.className = 'flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[11px] text-ink-secondary dark:text-gray-300 hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors';
    csvBtn.textContent = 'CSV';
    csvBtn.title = 'Export Database as CSV';
    csvBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const escCsv = (val: unknown) => {
        const s = String(val ?? '');
        return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const header = data.columns.map((c) => escCsv(c.name)).join(',');
      const body = (data.rows || []).map((row) =>
        data.columns
          .map((col) => {
            const raw = (row as any)[col.id];
            if (col.type === 'status' && col.options) {
              const opt = col.options.find((o) => o.id === raw);
              return escCsv(opt ? opt.label : raw);
            }
            return escCsv(raw);
          })
          .join(',')
      );
      const csv = [header, ...body].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stylus_database.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    viewSwitch.appendChild(csvBtn);

    const searchInp = document.createElement('input');
    searchInp.type = 'text';
    searchInp.placeholder = 'Filter...';
    searchInp.value = data.searchQuery || '';
    searchInp.className = 'px-2 py-1 rounded-lg text-[11px] font-mono outline-none w-24 sm:w-32';
    searchInp.style.cssText = 'background: #0c0c0f; color: var(--stylus-ink); border: 1px solid rgba(235,227,213,0.10);';
    searchInp.addEventListener('click', (e) => e.stopPropagation());
    searchInp.addEventListener('input', () => {
      data.searchQuery = searchInp.value;
      notifyUpdate(data);
      renderViewOnly();
    });

    const sortBtn = document.createElement('button');
    sortBtn.type = 'button';
    sortBtn.className = 'px-2 py-1 rounded-lg font-mono text-[11px] hover:bg-white/10 transition-colors';
    sortBtn.style.cssText = 'background: #0c0c0f; color: var(--stylus-ink-secondary); border: 1px solid rgba(235,227,213,0.10);';
    const sortDir = data.sortDir || 'none';
    sortBtn.textContent = sortDir === 'asc' ? 'A→Z' : sortDir === 'desc' ? 'Z→A' : 'Sort';
    sortBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      data.sortDir = sortDir === 'none' ? 'asc' : sortDir === 'asc' ? 'desc' : 'none';
      notifyUpdate(data);
      renderContent();
    });

    // Quick Filter Bar (All, To Do, In Progress, Done)
    const filterBar = document.createElement('div');
    filterBar.className = 'status-filter-bar flex items-center gap-0.5 p-0.5 rounded-lg bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-[11px]';

    const filters = [
      { id: 'all', label: 'All' },
      { id: 'todo', label: 'To Do' },
      { id: 'in_progress', label: 'In Progress' },
      { id: 'done', label: 'Done' },
    ];

    const currentFilter = data.filterStatus || 'all';

    filters.forEach((f) => {
      const fBtn = document.createElement('button');
      fBtn.type = 'button';
      const isActive = currentFilter === f.id;
      fBtn.className = `px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
        isActive
          ? 'bg-white dark:bg-[#1a1b22] text-ink-primary dark:text-white shadow-xs font-semibold'
          : 'text-ink-secondary dark:text-gray-400 hover:text-ink-primary'
      }`;
      fBtn.textContent = f.label;
      fBtn.title = `Filter by ${f.label}`;
      fBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        data.filterStatus = f.id;
        notifyUpdate(data);
        renderContent();
      });
      filterBar.appendChild(fBtn);
    });

    const leftControls = document.createElement('div');
    leftControls.className = 'flex items-center gap-2 flex-wrap';
    leftControls.appendChild(viewSwitch);
    leftControls.appendChild(filterBar);
    leftControls.appendChild(searchInp);
    leftControls.appendChild(sortBtn);
    toolbar.appendChild(leftControls);

    const rightControls = document.createElement('div');
    rightControls.className = 'flex items-center gap-1.5';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-ruby-core/10 text-ruby-core hover:bg-ruby-core/20 transition-colors';
    addBtn.innerHTML = `<span>+</span> <span>${view === 'table' ? 'New Row' : 'Add Card'}</span>`;
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const newRow: any = { id: createId() };
      data.columns.forEach((c) => {
        if (c.type === 'status') newRow[c.id] = c.options?.[0]?.id || 'todo';
        else if (c.type === 'title') newRow[c.id] = view === 'table' ? '' : 'New Task';
        else if (c.type === 'checkbox') newRow[c.id] = false;
        else newRow[c.id] = '';
      });
      data.rows.push(newRow);
      notifyUpdate(data);
      renderContent();
    });

    const delDbBtn = document.createElement('button');
    delDbBtn.type = 'button';
    delDbBtn.title = 'Delete database block';
    delDbBtn.ariaLabel = 'Delete database block';
    delDbBtn.className = 'px-2 py-1 rounded-lg text-[11px] font-mono hover:bg-white/10 transition-colors';
    delDbBtn.style.cssText = 'color: #f87171; border: 1px solid rgba(248,113,113,0.22);';
    delDbBtn.textContent = '×';
    delDbBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      container.dispatchEvent(new CustomEvent('block-delete', { bubbles: true, detail: { blockId: block.id } }));
    });

    rightControls.appendChild(addBtn);
    rightControls.appendChild(delDbBtn);
    toolbar.appendChild(rightControls);
    container.appendChild(toolbar);

    const viewHost = document.createElement('div');
    viewHost.className = 'w-full';
    container.appendChild(viewHost);

    const onDataUpdate = (updated: DatabaseData, shouldReRender = false) => {
      notifyUpdate(updated);
      if (shouldReRender) {
        renderContent();
      }
    };

    const getProcessedRows = () => {
      const q = (data.searchQuery || '').trim().toLowerCase();
      const titleCol = data.columns.find((c) => c.type === 'title') || data.columns[0];
      const statusCol = data.columns.find((c) => c.type === 'status');
      let rows = [...(data.rows || [])];

      if (data.filterStatus && data.filterStatus !== 'all' && statusCol) {
        rows = rows.filter((r) => r[statusCol.id] === data.filterStatus);
      }
      if (q) {
        rows = rows.filter((r) =>
          data.columns.some((c) => String(r[c.id] ?? '').toLowerCase().includes(q))
        );
      }
      if (data.sortDir === 'asc' || data.sortDir === 'desc') {
        rows.sort((a, b) => {
          const av = String(a[titleCol.id] ?? '').toLowerCase();
          const bv = String(b[titleCol.id] ?? '').toLowerCase();
          return data.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        });
      }
      return rows;
    };

    const renderViewOnly = () => {
      viewHost.innerHTML = '';
      const processed = getProcessedRows();
      const filteredData: DatabaseData = { ...data, rows: processed };
      let viewEl: HTMLElement;
      if (view === 'kanban') {
        viewEl = renderKanban(filteredData, onDataUpdate);
      } else if (view === 'gallery') {
        viewEl = renderGallery(data, processed, onDataUpdate);
      } else {
        viewEl = renderTable(filteredData, onDataUpdate);
      }
      viewHost.appendChild(viewEl);
    };

    renderViewOnly();
  };

  const notifyUpdate = (data: DatabaseData) => {
    if (block.properties) {
      block.properties.databaseData = data;
    }
    container.dispatchEvent(
      new CustomEvent('block-update', {
        bubbles: true,
        detail: {
          blockId: block.id,
          properties: { databaseData: data },
        },
      })
    );
  };

  renderContent();
  return container;
}
