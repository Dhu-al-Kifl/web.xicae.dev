const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { DatabaseColumn, DatabaseRow } from './types';

let activeModal: HTMLElement | null = null;
let activeKeyHandler: ((e: KeyboardEvent) => void) | null = null;

export function openRowPeekModal(
  row: DatabaseRow,
  columns: DatabaseColumn[],
  onUpdate: (updatedRow: DatabaseRow) => void
): void {
  closeRowPeekModal();

  const titleCol = columns.find((c) => c.type === 'title') || columns[0];
  const rowTitle = row[titleCol?.id || ''] || 'Untitled Row';

  const overlay = document.createElement('div');
  overlay.id = 'rowPeekModalOverlay';
  overlay.className =
    'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 select-none';

  const modal = document.createElement('div');
  modal.className =
    'w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-xl stylus-panel border p-5 space-y-4';

  // Header Bar
  const header = document.createElement('div');
  header.className = 'flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10';
  header.innerHTML = `
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-lg">📄</span>
      <h2 class="text-base font-bold truncate">${escapeHtml(rowTitle)}</h2>
    </div>
    <button type="button" class="close-peek-btn w-8 h-8 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink-primary dark:hover:text-white text-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors" aria-label="Close modal">&times;</button>
  `;
  modal.appendChild(header);

  // Properties Grid
  const propsContainer = document.createElement('div');
  propsContainer.className = 'space-y-2.5 py-1 text-xs';

  columns.forEach((col) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'flex items-center justify-between gap-4 py-1';

    const label = document.createElement('span');
    label.className = 'text-ink-muted w-28 shrink-0 font-medium';
    label.textContent = col.name;
    rowEl.appendChild(label);

    const valContainer = document.createElement('div');
    valContainer.className = 'flex-1 min-w-0 flex items-center';

    const cellVal = row[col.id] ?? '';

    if (col.type === 'status') {
      const currentOpt = col.options?.find((o) => o.id === cellVal) || col.options?.[0];
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-transform hover:scale-105 ${currentOpt?.color || 'bg-gray-100 text-gray-700'}`;
      pill.textContent = currentOpt?.label || 'None';
      pill.title = 'Click to cycle status';
      pill.addEventListener('click', () => {
        if (!col.options || col.options.length === 0) return;
        const curVal = row[col.id] || currentOpt?.id;
        const idx = col.options.findIndex((o) => o.id === curVal);
        const nextOpt = col.options[(idx + 1) % col.options.length];
        row[col.id] = nextOpt.id;
        pill.className = `px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-transform hover:scale-105 ${nextOpt.color || 'bg-gray-100 text-gray-700'}`;
        pill.textContent = nextOpt.label;
        onUpdate(row);
      });
      valContainer.appendChild(pill);
    } else if (col.type === 'checkbox') {
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!cellVal;
      chk.className = 'w-4 h-4 rounded text-ruby-core accent-ruby-core cursor-pointer';
      chk.addEventListener('change', () => {
        row[col.id] = chk.checked;
        onUpdate(row);
      });
      valContainer.appendChild(chk);
    } else if (col.type === 'date') {
      const dateInp = document.createElement('input');
      dateInp.type = 'date';
      dateInp.value = cellVal;
      dateInp.className =
        'bg-transparent text-xs text-ink-primary dark:text-gray-200 outline-none p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 border border-black/10 dark:border-white/10';
      dateInp.addEventListener('change', () => {
        row[col.id] = dateInp.value;
        onUpdate(row);
      });
      valContainer.appendChild(dateInp);
    } else {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = cellVal;
      input.className =
        'w-full bg-transparent text-xs text-ink-primary dark:text-gray-200 outline-none px-2 py-1 rounded border border-black/10 dark:border-white/10 focus:border-ruby-core/50';
      input.addEventListener('input', () => {
        row[col.id] = input.value;
        if (col.type === 'title') {
          const h2 = modal.querySelector('h2');
          if (h2) h2.textContent = input.value || 'Untitled Row';
        }
        onUpdate(row);
      });
      valContainer.appendChild(input);
    }

    rowEl.appendChild(valContainer);
    propsContainer.appendChild(rowEl);
  });
  modal.appendChild(propsContainer);

  // Embedded Notes Editor
  const notesSection = document.createElement('div');
  notesSection.className = 'pt-3 border-t border-black/10 dark:border-white/10 space-y-2';
  notesSection.innerHTML = `
    <div class="text-xs font-semibold text-ink-secondary dark:text-gray-300 flex items-center gap-1.5">
      <span>📝</span>
      <span>Row Notes</span>
    </div>
    <div
      contenteditable="true"
      class="notes-editor w-full min-h-[100px] p-3 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] outline-none text-xs leading-relaxed empty:before:content-['Add_notes_or_details_here...'] empty:before:text-ink-muted"
    >${row.notes || ''}</div>
  `;

  const notesEditor = notesSection.querySelector('.notes-editor') as HTMLElement;
  notesEditor?.addEventListener('input', () => {
    row.notes = notesEditor.innerHTML;
    onUpdate(row);
  });
  modal.appendChild(notesSection);

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  activeModal = overlay;

  header.querySelector('.close-peek-btn')?.addEventListener('click', closeRowPeekModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeRowPeekModal();
  });

  activeKeyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeRowPeekModal();
  };
  window.addEventListener('keydown', activeKeyHandler);
}

export function closeRowPeekModal(): void {
  if (activeKeyHandler) {
    window.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }
  if (activeModal) {
    activeModal.remove();
    activeModal = null;
  }
}
