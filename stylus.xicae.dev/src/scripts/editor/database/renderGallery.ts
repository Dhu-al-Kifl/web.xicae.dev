import type { DatabaseData, DatabaseRow } from './types';
import { openRowPeekModal } from './rowPeekModal';

export function renderGallery(
  data: DatabaseData,
  rowsToRender: DatabaseRow[],
  onUpdate: (data: DatabaseData, shouldReRender?: boolean) => void
): HTMLElement {
  const grid = document.createElement('div');
  grid.className = 'stylus-gallery-grid w-full';

  const titleCol = data.columns.find((c) => c.type === 'title') || data.columns[0];
  const statusCol = data.columns.find((c) => c.type === 'status');
  const tagCol = data.columns.find((c) => c.type === 'tags');
  const dateCol = data.columns.find((c) => c.type === 'date');

  if (rowsToRender.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-6 text-center text-xs font-mono rounded-xl border" style="border-color: var(--stylus-border); color: var(--stylus-ink-muted);">No matching items</div>`;
    return grid;
  }

  rowsToRender.forEach((row) => {
    const card = document.createElement('div');
    card.className = 'rounded-xl p-3 flex flex-col justify-between gap-2.5 border transition-colors cursor-pointer';
    card.style.cssText = 'background: #0c0c0f; border-color: rgba(235, 227, 213, 0.10);';

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-2';

    const title = document.createElement('div');
    title.className = 'text-xs font-semibold outline-none flex-1';
    title.style.color = 'var(--stylus-ink)';
    title.contentEditable = 'true';
    title.textContent = String(row[titleCol.id] || 'Untitled');
    title.addEventListener('click', (e) => e.stopPropagation());
    title.addEventListener('input', () => {
      row[titleCol.id] = title.textContent || '';
      onUpdate(data, false);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.title = 'Delete item';
    delBtn.ariaLabel = 'Delete item';
    delBtn.className = 'w-6 h-6 rounded-md text-xs flex items-center justify-center shrink-0 hover:bg-white/10';
    delBtn.style.color = 'var(--stylus-ink-muted)';
    delBtn.innerHTML = '&times;';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = data.rows.findIndex((r) => r.id === row.id);
      if (idx !== -1) {
        data.rows.splice(idx, 1);
        onUpdate(data, true);
      }
    });

    top.appendChild(title);
    top.appendChild(delBtn);
    card.appendChild(top);

    const meta = document.createElement('div');
    meta.className = 'flex items-center justify-between gap-2 flex-wrap text-[11px] font-mono';

    if (statusCol && statusCol.options?.length) {
      const currentOpt = statusCol.options.find((o) => o.id === row[statusCol.id]) || statusCol.options[0];
      const statusBtn = document.createElement('button');
      statusBtn.type = 'button';
      statusBtn.className = 'px-2 py-0.5 rounded-full text-[10px] font-medium';
      statusBtn.style.cssText = 'background: #141418; color: var(--stylus-accent); border: 1px solid rgba(217, 119, 6, 0.28);';
      statusBtn.textContent = currentOpt?.label || 'Status';
      statusBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opts = statusCol.options!;
        const idx = opts.findIndex((o) => o.id === row[statusCol.id]);
        row[statusCol.id] = opts[(idx + 1) % opts.length].id;
        onUpdate(data, true);
      });
      meta.appendChild(statusBtn);
    }

    const extraLabel = (tagCol && row[tagCol.id]) || (dateCol && row[dateCol.id]) || '';
    if (extraLabel) {
      const span = document.createElement('span');
      span.style.color = 'var(--stylus-ink-muted)';
      span.textContent = String(extraLabel).slice(0, 20);
      meta.appendChild(span);
    }

    card.appendChild(meta);
    card.addEventListener('click', () => {
      openRowPeekModal(row, data.columns, () => onUpdate(data, true));
    });

    grid.appendChild(card);
  });

  return grid;
}
