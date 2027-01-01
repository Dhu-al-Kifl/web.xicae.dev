import type { CellData } from './snippets';
import { inferLanguage } from '../../sites/webcode/src/engine/state/languageInference';

const CELL_LANG_OPTIONS: { ext: string; id: string; label: string }[] = [
  { ext: '.js', id: 'javascript', label: 'JS' },
  { ext: '.ts', id: 'typescript', label: 'TS' },
  { ext: '.py', id: 'python', label: 'PY' },
  { ext: '.html', id: 'html', label: 'HTML' },
  { ext: '.cpp', id: 'cpp', label: 'C++' },
  { ext: '.c', id: 'c', label: 'C' },
  { ext: '.go', id: 'go', label: 'GO' },
  { ext: '.rs', id: 'rust', label: 'RS' },
  { ext: '.sql', id: 'sqlite', label: 'SQL' },
  { ext: '.php', id: 'php', label: 'PHP' },
  { ext: '.lua', id: 'lua', label: 'LUA' },
  { ext: '.rb', id: 'ruby', label: 'RB' },
  { ext: '.sh', id: 'shell', label: 'SH' },
  { ext: '.md', id: 'markdown', label: 'MD' }
];

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createCellHtml(
  cell: CellData,
  idx: number,
  totalCells: number,
  isUniversal: boolean,
  ext: string
): string {
  const hasOutput = Boolean(cell.output && cell.output.trim());
  const safeName = escapeHtml(cell.filename || `cell_${idx + 1}${ext}`);
  const detectedLang = inferLanguage(cell.filename);
  const options = CELL_LANG_OPTIONS.map(o => `<option value="${o.ext}" data-lang="${o.id}" ${o.id === detectedLang ? 'selected' : ''}>${o.label}</option>`).join('');
  return `
    <button type="button" class="nb-summary" aria-expanded="false" aria-controls="nb-panel-${idx}">
      <span class="nb-back" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><span class="nb-index">${String(idx+1).padStart(2,'0')}</span>
      <span class="nb-meta"><strong>${safeName}</strong><span class="nb-preview"></span></span>
      <span class="nb-info"><span class="nb-status"></span><span class="nb-lines"></span></span>
      <span class="nb-place">${idx+1}/${totalCells}</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
    <section class="nb-peek" hidden>
      <div><button class="peek-write">Write</button><button class="peek-logs">Logs</button><button class="peek-run">Run</button></div>
      <pre></pre>
    </section>
    <div id="nb-panel-${idx}" class="nb-panel" hidden>
      <div class="cell-header">
        <button class="nb-browse" type="button" aria-label="Project files"><svg viewBox="0 0 16 16"><path d="M1 4h5l2 2h7v8H1Z"/></svg></button>
        <button class="nb-edit" type="button" aria-expanded="false" aria-controls="nb-options-${idx}" aria-label="Cell options" title="Cell options">•••</button>
        <div class="nb-modes">
          <button type="button" class="nb-write" aria-pressed="true">Write</button>
          <button type="button" class="nb-logs" aria-pressed="false">Logs</button>
        </div>
        <button type="button" class="cell-run-btn" title="Run cell (Shift + Enter)"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 0 10 5 1 10Z" fill="currentColor"/></svg> Run</button>
      </div>
      <div class="nb-options" id="nb-options-${idx}" hidden>
        ${isUniversal ? `<select aria-label="Cell language" class="cell-lang-select">${options}</select>` : ''}
        <label>Order <input aria-label="Cell position" inputmode="numeric" class="cell-pos-input" value="${idx+1}"></label>
        <input aria-label="File name" class="cell-filename-input" spellcheck="false" value="${safeName}">
        ${totalCells > 1 ? `<button type="button" class="nb-prev" aria-label="Previous cell" ${idx === 0 ? 'disabled' : ''}><svg viewBox="0 0 16 16"><path d="M3 10l5-5 5 5"/></svg></button>
          <button type="button" class="nb-next" aria-label="Next cell" ${idx === totalCells-1 ? 'disabled' : ''}><svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5"/></svg></button>` : ''}
        <button type="button" class="nb-insert" aria-label="Add cell below" title="Add cell below"><svg viewBox="0 0 16 16"><path d="M8 2v12M2 8h12"/></svg></button>
        <button type="button" class="nb-screen">Fullscreen</button>
        <button type="button" class="nb-undo">Undo</button>
        <button type="button" class="nb-redo">Redo</button>
        <button type="button" class="nb-clean">Clear output</button>
        ${totalCells>1 ? '<button type="button" class="cell-del-btn">Remove</button>' : ''}
      </div>
      <div class="cell-body"><div class="nb-gutter" aria-hidden="true"></div>
        <textarea class="cell-textarea" aria-label="Code in ${safeName}" rows="4" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Write code…" wrap="off">${escapeHtml(cell.code)}</textarea>
      </div>
      <div class="cell-output-wrapper ${hasOutput ? '' : 'hidden'}" aria-live="polite">
        <pre class="cell-output-text ${cell.isError ? 'text-rose-400' : ''}">${escapeHtml(cell.output)}</pre>
      </div>
    </div>`;
}

export function updateSummary(el: HTMLElement, cell: CellData, running = false) {
  const lines = cell.code.split('\n');
  const count = cell.code ? lines.length - Number(lines.at(-1) === '') : 0;
  el.querySelector('.nb-preview')!.textContent = lines.find(line => line.trim())?.trim().slice(0, 100) || 'Empty cell';
  el.querySelector('.nb-lines')!.textContent = count + (count === 1 ? ' line' : ' lines');
  if(el.classList.contains('peeking')) el.querySelector('.nb-peek pre')!.textContent=cell.code.slice(0,1200)||'Empty cell';
  el.classList.toggle('has-log',!!cell.output || running);
  const status = running ? 'Running' : cell.isError ? 'Error' : cell.execCount ? 'Ran ' + cell.execCount : '';
  el.querySelector('.nb-status')!.textContent = status;
  el.dataset.error = String(cell.isError);
}
