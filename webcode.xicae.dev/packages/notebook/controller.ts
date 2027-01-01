import { saveRun } from "./runs";
import { bindSurfaces } from "./surfaces";
import { inferLanguage } from '../../sites/webcode/src/engine/state/languageInference';
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../../sites/webcode/src/engine/workers/types';
import { DEFAULT_SNIPPETS, cleanCode, loadStoredCells, type CellData } from './snippets';
import { createCellHtml, updateSummary } from './renderer';
import { bindSwipe } from './swipe';

interface Dependencies {
  vfs: Pick<typeof import('../../sites/webcode/src/engine/state/vfs').vfs, 'closeTab' | 'createFile' | 'getActiveFile' | 'getFiles' | 'getProjectId' | 'getUserFiles' | 'renameFile' | 'setActiveFile' | 'subscribe' | 'updateFileContent'>;
  supervisor: { abort(): void; execute(req: ExecutionRequest, stream: (chunk: StreamChunk) => void): Promise<ExecutionResponse> };
  SoundManager: Pick<typeof import('../../sites/webcode/src/engine/ui/SoundManager').SoundManager, 'playPop' | 'playSuccess'>;
}

export function mountNotebook({ vfs, supervisor, SoundManager }: Dependencies) {
class NotebookStudioController {

  private cells: CellData[] = [];
  private executionCounter = 1;
  private expanded: string | null = null;
  private running: string | null = null;
  private batch = false;
  private pendingSave = 0;
  private syncScreen = () => {};
  private storageKey = '';
  private cancel: (() => void) | null = null;
  private listOffset = 0;
  private lastFile: string | null = null;
  private warning = false;
  private container: HTMLElement | null = null;
  private lang = 'javascript';
  private ext = '.js';
  private isUniversal = true;
  private activeCellId: string | null = null;
  private undoMap = new Map<string, string[]>();
  private redoMap = new Map<string, string[]>();

  setup() {
    this.container = document.getElementById('notebook-cells-container');
    if (!this.container) return;

    bindSurfaces();
    const wb = document.getElementById('desktop-workbench');
    this.lang = wb?.dataset.lang || 'javascript';
    this.ext = wb?.dataset.ext || (this.lang === 'python' ? '.py' : `.${this.lang}`);
    const projectId = wb?.dataset.project || 'default';
    this.isUniversal = !projectId || projectId === 'default' || projectId === 'webcode';

    const initialCode = cleanCode(wb?.dataset.code) || DEFAULT_SNIPPETS[this.lang] || DEFAULT_SNIPPETS.javascript;
    const loadProject = () => {
      this.stop();
      this.flushSave();
      this.expanded = null;
      this.undoMap.clear();
      this.redoMap.clear();
      this.storageKey = this.getStorageKey(vfs.getProjectId() || projectId);
      this.cells = loadStoredCells(this.storageKey, this.isUniversal, this.ext, initialCode);
      const files = vfs.getUserFiles().filter(f => !f.isBinary && !f.name.endsWith('.keep'));
      let saved = false;
      try { saved = !!localStorage.getItem(this.storageKey); } catch {}
      if (!saved && files.length) {
        this.cells = files.map((file,i) => ({
          id: 'cell-' + (i+1), filename: file.name, code: file.content, output:'', execCount:null, isError:false
        }));
      }
      this.lastFile = vfs.getActiveFile()?.id || null;
      this.activeCellId = this.cells[0]?.id || null;
      this.executionCounter = this.cells.reduce((max,c) => Math.max(max,c.execCount || 0),0) + 1;
      this.render();
    };
    const syncScreen = () => {
      const full = !!document.fullscreenElement;
      const label = full ? 'Exit fullscreen' : 'Fullscreen';
      document.querySelectorAll<HTMLButtonElement>('.nb-screen').forEach(button => {
        button.hidden = !document.fullscreenEnabled;
        button.title = label;
        button.setAttribute('aria-label',label);
        if (!button.querySelector('svg')) button.textContent = label;
      });
    };
    document.addEventListener('fullscreenchange', syncScreen);
    document.addEventListener('click', async e => {
      if (!(e.target instanceof Element) || !e.target.closest('.nb-screen')) return;
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen({navigationUI:'hide'});
      } catch {
        document.querySelectorAll('.nb-screen').forEach(b => b.setAttribute('title','Fullscreen unavailable'));
      }
    });
    this.syncScreen = syncScreen;
    loadProject();
    window.dispatchEvent(new Event('webcode:notebook-ready'));
    window.addEventListener('popstate',()=>{
      if (this.expanded && !history.state?.editing) this.show(null,false);
    });
    window.addEventListener('pagehide', () => this.flushSave());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.flushSave(); });
    const stage = document.getElementById('cells-editor-stage')!;
    const viewport = () => {
      const view = window.visualViewport;
      if (!view || view.scale !== 1) return;
      this.container!.style.setProperty('--nb-height', view.height+'px');
      this.container!.style.setProperty('--nb-top', view.offsetTop+'px');
    };
    visualViewport?.addEventListener('resize', viewport);
    visualViewport?.addEventListener('scroll', viewport);
    viewport();
    bindSwipe(stage, delta => this.step(delta), () => !!this.expanded);
    vfs.subscribe((files, activeId) => {
      if (this.storageKey !== this.getStorageKey()) return;
      const previous = this.lastFile;
      this.lastFile = activeId;
      if (previous && activeId && previous !== activeId && activeId !== this.cells.find(c => c.id === this.expanded)?.filename) {
        this.onVfsTabSwitch(activeId, files);
      }
    });
    window.addEventListener('webcode:tab-switch', (e: any) => {
      const fileId = e.detail?.fileId || e.detail?.filename;
      if (fileId) this.onVfsTabSwitch(fileId, vfs.getFiles());
    });
    window.addEventListener('webcode:add-cell', () => this.addCell());
    window.addEventListener('webcode:project-changed', loadProject);
    window.addEventListener('webcode:file-restored', (e: any) => {
      const target = e.detail?.fileId ? this.cells.find(c => c.filename === e.detail.fileId) : this.cells.find(c => c.id === this.activeCellId);
      if (target) {
        target.execCount = null;
        target.output = '';
        target.isError = false;
        target.code = e.detail.content || '';
        this.persist();
        this.render();
      }
    });
    window.addEventListener('webcode:undo', () => this.applyUndo());
    window.addEventListener('webcode:redo', () => this.applyRedo());
    document.addEventListener('webcode:format-document', () => this.formatActiveCell());
    window.addEventListener('webcode:run-cells', () => {
      if (this.running) this.stop();
      else if (this.expanded) this.runCell(this.expanded);
      else this.runAllCells();
    });

    const addBtn = document.getElementById('nb-add-cell-btn');
    if (addBtn) addBtn.onclick = () => this.addCell();

    const clearBtn = document.getElementById('nb-clear-all-btn');
    if (clearBtn) clearBtn.onclick = () => this.clearAllOutputs();
    window.addEventListener('webcode:customize-updated', () => this.show(this.expanded, false));

    const play = document.getElementById('top-btn-run');
    play?.setAttribute('aria-label', 'Run all cells');
    play?.setAttribute('title', 'Run all cells');
    this.container.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.expanded) {
        const button = document.getElementById(this.expanded)?.querySelector<HTMLButtonElement>('.nb-summary');
        this.show(null);
        button?.focus({preventScroll:true});
        return;
      }
      if (!(e.target instanceof HTMLElement) || !e.target.matches('.nb-summary')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const rows = Array.from(this.container!.querySelectorAll<HTMLButtonElement>('.nb-summary'));
        const idx = rows.indexOf(e.target as HTMLButtonElement) + (e.key === 'ArrowDown' ? 1 : -1);
        if (rows[idx]) {
          if (this.expanded) this.show(this.cells[idx].id);
          rows[idx].focus({preventScroll: !!this.expanded});
        }
      }
    });
  }

  private getStorageKey(projId?: string): string {
    const pid = projId || vfs.getProjectId() || 'default';
    const base = this.isUniversal ? 'webcode' : this.lang;
    return pid === 'default' || pid === 'webcode'
      ? `webcode_studio_cells_${base}`
      : `webcode_studio_cells_${base}_${pid}`;
  }

  private async renameCell(cell: CellData, name: string, snippet?: string) {
    const previous = cell.filename;
    const source = cell.code;
    cell.filename = name;
    try {
      if (previous && vfs.getFiles().some(f => f.id === previous)) {
        vfs.updateFileContent(previous, source);
        if (!await vfs.renameFile(previous, name)) throw new Error('Rename failed');
      } else if (!await vfs.createFile(name, inferLanguage(name), source)) {
        throw new Error('Create failed');
      }
      if (!this.cells.includes(cell)) return;
      if (snippet && source === cell.code) cell.code = snippet;
      vfs.updateFileContent(name, cell.code);
      cell.output = '';
      cell.execCount = null;
      cell.isError = false;
      this.persist();
    } catch {
      if (!this.cells.includes(cell)) return;
      cell.filename = previous;
      this.warning = true;
    }
    this.render();
  }

  private onVfsTabSwitch(activeId: string, files: any[]) {
    const cleanId = activeId.replace(/^\//, '');
    if (!cleanId || cleanId === '.keep' || cleanId.endsWith('/.keep')) return;
    let target = this.cells.find(c => c.filename === cleanId || c.filename === activeId || c.id === activeId);
    if (!target) {
      const activeFile = files.find(f => f.id === activeId || f.name === cleanId);
      target = {
        id: `cell-${Date.now()}`,
        filename: cleanId,
        code: activeFile?.content ?? '',
        output: '',
        isError: false,
        execCount: null
      };
      this.cells.push(target);
      this.persist();
      this.render();
    }
    this.show(target.id);
  }

  private step(delta: number) {
    if (!this.expanded) return;
    const next = this.cells[this.cells.findIndex(c => c.id === this.expanded) + delta];
    if (next) {
      this.show(next.id);
      document.getElementById(next.id)?.querySelector<HTMLButtonElement>('.nb-summary')?.focus({preventScroll:true});
    }
  }

  private sizeEditor(ta: HTMLTextAreaElement) {
    const gutter = ta.previousElementSibling as HTMLElement;
    const count = ta.value.split('\n').length;
    if (gutter.dataset.lines !== String(count)) {
      gutter.dataset.lines = String(count);
      gutter.textContent = Array.from({length:Math.min(count,10000)},(_,i)=>i+1).join('\n');
    }
    gutter.scrollTop = ta.scrollTop;
  }

  private show(id: string | null, scroll = true) {
    const stage = document.getElementById('cells-editor-stage')!;
    if(id && scroll) window.dispatchEvent(new Event('webcode:enter-editor'));
    if(id && !this.expanded) {
      this.listOffset = stage.scrollTop;
      if(!location.hash && !history.state?.editing) history.pushState({editing:true},'',location.href);
    }
    if(!id && this.expanded && history.state?.editing && scroll) history.back();
    this.expanded = id;
    this.container!.classList.toggle('nb-focused', !!id);
    if (id) this.activeCellId = id;
    for (const el of this.container!.querySelectorAll<HTMLElement>('.cell-stack-wrapper')) {
      const open = el.id === id;
      el.classList.toggle('is-open', open);
      const summary = el.querySelector<HTMLButtonElement>('.nb-summary')!;
      summary.setAttribute('aria-expanded', String(open));
      if (open) summary.setAttribute('aria-label','Back to cells, ' + el.querySelector('strong')!.textContent);
      else {
        summary.removeAttribute('aria-label');
        el.querySelector<HTMLElement>('.nb-options')!.hidden = true;
        el.querySelector<HTMLElement>('.nb-peek')!.hidden = true;
        el.querySelector('.cell-stack-card')!.classList.remove('peeking');
        el.querySelector('.nb-edit')!.setAttribute('aria-expanded','false');
      }
      el.querySelector<HTMLElement>('.nb-panel')!.hidden = !open;
      if (open) {
        const ta = el.querySelector('textarea')!;
        this.sizeEditor(ta);
      }
    }
    const cell = this.cells.find(c => c.id === id);
    if (!id) stage.scrollTop = this.listOffset;
    if (cell && scroll && vfs.getActiveFile()?.id !== cell.filename) vfs.setActiveFile(cell.filename);
  }

  private persist(defer = false) {
    if (this.pendingSave) clearTimeout(this.pendingSave);
    if (defer) {
      this.pendingSave = window.setTimeout(() => this.persist(), 200);
      return;
    }
    this.pendingSave = 0;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.cells));
      this.warning = false;
    } catch {
      // Prioritize source over console history if the browser quota is low.
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.cells.map(c =>
          ({...c, output:'', isError:false, execCount:null}))));
        this.warning = false;
      } catch { this.warning = true; }
    }
    this.refreshBar();
  }

  private flushSave() {
    if (this.pendingSave) this.persist();
  }

  private stop() {
    if (!this.cancel) return;
    this.batch = false;
    this.cancel();
    this.cancel = null;
    try { supervisor.abort(); } catch {}
  }

  private refreshBar() {
    const count = this.cells.length;
    document.getElementById('nb-count')!.textContent = this.warning ? 'Not saved' : count + (count === 1 ? ' cell' : ' cells');
    this.container!.classList.toggle('nb-unsaved', this.warning);
    document.getElementById('nb-clear-all-btn')!.hidden = !this.cells.some(c => c.output);
    const busy = !!this.running;
    const play = document.getElementById('top-btn-run')!;
    play.dataset.stop = String(busy);
    play.setAttribute('aria-label',busy ? 'Stop execution' : 'Run all cells');
    for (const button of document.querySelectorAll<HTMLButtonElement>('#nb-clear-all-btn,.cell-del-btn,.cell-lang-select,.cell-filename-input,.nb-clean')) {
      button.disabled = busy;
    }
    for (const button of this.container!.querySelectorAll<HTMLButtonElement>('.cell-run-btn')) {
      if (button.dataset.stop === String(busy)) continue;
      button.dataset.stop = String(busy);
      const quick=button.closest('.cell-stack-card')?.querySelector('.peek-run');
      if(quick) quick.textContent=busy?'Stop':'Run';
      button.title = busy ? 'Stop execution' : 'Run cell (Shift + Enter)';
      button.innerHTML = busy ? '■ Stop' : '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 0 10 5 1 10Z" fill="currentColor"/></svg> Run';
    }
  }

  public swapCell(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx || fromIdx < 0 || fromIdx >= this.cells.length) return;
    if (toIdx >= 0 && toIdx < this.cells.length) {
      const temp = this.cells[fromIdx];
      this.cells[fromIdx] = this.cells[toIdx];
      this.cells[toIdx] = temp;
    } else if (toIdx >= this.cells.length) {
      const [item] = this.cells.splice(fromIdx, 1);
      this.cells.push(item);
    }
    this.persist();
    this.render();
    try { SoundManager.playPop(); } catch {}
  }

  private render() {
    if (!this.container) return;
    this.container.innerHTML = '';

    this.cells.forEach((cell, idx) => {
      const wrapperEl = document.createElement('div');
      wrapperEl.className = 'cell-stack-wrapper';
      wrapperEl.id = cell.id;

      const cellEl = document.createElement('div');
      cellEl.className = 'cell-stack-card';
      cellEl.innerHTML = createCellHtml(cell, idx, this.cells.length, this.isUniversal, this.ext);

      updateSummary(cellEl, cell, this.running === cell.id);
      const summary = cellEl.querySelector<HTMLButtonElement>('.nb-summary')!;
      const peek=cellEl.querySelector<HTMLElement>('.nb-peek')!;
      const write=cellEl.querySelector<HTMLButtonElement>('.nb-write')!;
      const logs=cellEl.querySelector<HTMLButtonElement>('.nb-logs')!;
      const setMode=(log:boolean)=>{
        cellEl.classList.toggle('reading-logs',log);
        logs.setAttribute('aria-pressed',String(log));
        write.setAttribute('aria-pressed',String(!log));
        if(!log) this.sizeEditor(textarea);
      };
      summary.onclick=()=>{
        if(this.expanded) {this.show(null);return;}
        const opening=peek.hidden;
        this.container!.querySelectorAll('.peeking').forEach(card=>{
          card.classList.remove('peeking');
          card.querySelector<HTMLElement>('.nb-peek')!.hidden=true;
          card.querySelector('.nb-summary')!.setAttribute('aria-expanded','false');
        });
        if(!opening) return;
        peek.hidden=false;
        cellEl.classList.add('peeking');
        summary.setAttribute('aria-expanded','true');
        peek.querySelector('pre')!.textContent=cell.code.slice(0,1200)||'Empty cell';
        cellEl.scrollIntoView({block:'nearest'});
      };
      const enter=(log:boolean)=>{
        peek.hidden=true;
        cellEl.classList.remove('peeking');
        this.show(cell.id);
        setMode(log);
      };
      peek.querySelector<HTMLButtonElement>('.peek-write')!.onclick=()=>{enter(false);textarea.focus()};
      peek.querySelector('pre')!.onclick=()=>{enter(false);textarea.focus()};
      peek.querySelector<HTMLButtonElement>('.peek-logs')!.onclick=()=>enter(true);
      peek.querySelector<HTMLButtonElement>('.peek-run')!.onclick=()=>{
        enter(true);
        if(this.running) this.stop();else this.runCell(cell.id);
      };
      logs.onclick=()=>setMode(true);
      write.onclick=()=>{setMode(false);textarea.focus()};
      const edit = cellEl.querySelector<HTMLButtonElement>('.nb-edit')!;
      edit.onclick = () => {
        const options = cellEl.querySelector<HTMLElement>('.nb-options')!;
        options.hidden = !options.hidden;
        edit.setAttribute('aria-expanded', String(!options.hidden));
      };
      cellEl.querySelector('.nb-prev')?.addEventListener('click', () => this.step(-1));
      cellEl.querySelector('.nb-next')?.addEventListener('click', () => this.step(1));
      const textarea = cellEl.querySelector('.cell-textarea') as HTMLTextAreaElement;
      const autoResize = () => this.sizeEditor(textarea);
      textarea.onscroll = () => { (textarea.previousElementSibling as HTMLElement).scrollTop = textarea.scrollTop; };
      cellEl.querySelector('.nb-insert')!.addEventListener('click', () => this.addCell(idx+1));
      cellEl.querySelector('.nb-undo')!.addEventListener('click', () => this.applyUndo());
      cellEl.querySelector('.nb-redo')!.addEventListener('click', () => this.applyRedo());
      cellEl.querySelector('.nb-clean')!.addEventListener('click', () => {
        cell.output = ''; cell.execCount = null; cell.isError = false;
        this.persist(); this.render();
      });

      textarea.addEventListener('input', () => {
        const stack = this.undoMap.get(cell.id) || [];
        if (stack[stack.length - 1] !== cell.code) {
          stack.push(cell.code);
          if (stack.length > 40) stack.shift();
          this.undoMap.set(cell.id, stack);
        }
        this.redoMap.delete(cell.id);
        cell.code = textarea.value;
        cell.execCount = null;
        cell.isError = false;
        cell.output = '';
        cellEl.querySelector('.cell-output-wrapper')!.classList.add('hidden');
        updateSummary(cellEl, cell, this.running === cell.id);
        this.activeCellId = cell.id;
        this.persist(true);
        autoResize();
        if (cell.filename) vfs.updateFileContent(cell.filename, cell.code);
      });

      textarea.addEventListener('focus', () => {
        this.activeCellId = cell.id;
        if (cell.filename) vfs.setActiveFile(cell.filename);
      });

      textarea.addEventListener('keydown', (e) => {
        const pairs: Record<string,string> = {'(':')','[':']','{':'}'};
        if (pairs[e.key] && !e.ctrlKey && !e.metaKey && !e.isComposing &&
            (document.getElementById('customize-toggle-brackets') as HTMLInputElement).checked) {
          e.preventDefault();
          const start = textarea.selectionStart, end = textarea.selectionEnd;
          textarea.setRangeText(e.key + textarea.value.slice(start,end) + pairs[e.key]);
          textarea.setSelectionRange(start+1,end+1);
          textarea.dispatchEvent(new Event('input'));
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = textarea.selectionStart;
          const spaces = (document.getElementById('settings-tab-size') as HTMLSelectElement).value === '2' ? 2 : 4;
          textarea.setRangeText(' '.repeat(spaces));
          textarea.selectionStart = textarea.selectionEnd = start + spaces;
          textarea.dispatchEvent(new Event('input'));
        }
        if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); this.runCell(cell.id); }
      });


      const posInput = cellEl.querySelector('.cell-pos-input') as HTMLInputElement;
      posInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') posInput.blur(); });
      posInput.addEventListener('blur', () => {
        const val = Number(posInput.value.trim());
        if (Number.isInteger(val) && val >= 1 && val - 1 !== idx) this.swapCell(idx, val - 1);
        else posInput.value = String(idx + 1);
      });

      const filenameInput = cellEl.querySelector('.cell-filename-input') as HTMLInputElement | null;
      if (filenameInput) {
        filenameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') filenameInput.blur(); });
        filenameInput.addEventListener('blur', () => {
          const newName = filenameInput.value.trim();
          if (!newName || /[\/\\]/.test(newName) || ['.', '..'].includes(newName) || this.cells.some(c => c !== cell && c.filename === newName) ||
              (!this.isUniversal && !newName.endsWith(this.ext)) ||
              vfs.getFiles().some(f => f.id === newName && newName !== cell.filename)) {
            filenameInput.value = cell.filename;
            return;
          }
          if (newName !== cell.filename) void this.renameCell(cell, newName);
        });
      }

      const langSelect = cellEl.querySelector('.cell-lang-select') as HTMLSelectElement | null;
      if (langSelect) {
        langSelect.addEventListener('change', () => {
          const targetExt = langSelect.value || '.js';
          const selectedOpt = langSelect.selectedOptions[0];
          const targetLang = selectedOpt?.dataset.lang || 'javascript';
          const baseName = (cell.filename || `cell_${idx + 1}`).replace(/\.[^./]+$/, '');
          const nextName = `${baseName}${targetExt}`;
          if (nextName !== cell.filename && (this.cells.some(c => c.filename === nextName) || vfs.getFiles().some(f => f.id === nextName))) {
            langSelect.value = '.' + cell.filename.split('.').pop();
            return;
          }
          const untouched = Object.values(DEFAULT_SNIPPETS).some(s => s.trim() === cell.code.trim()) || !cell.code.trim();
          if (nextName !== cell.filename) void this.renameCell(cell, nextName, untouched ? DEFAULT_SNIPPETS[targetLang] : undefined);
        });
      }

      (cellEl.querySelector('.cell-run-btn') as HTMLButtonElement).onclick = () => this.running ? this.stop() : this.runCell(cell.id);

      const delBtn = cellEl.querySelector('.cell-del-btn') as HTMLButtonElement | null;
      if (delBtn) delBtn.onclick = () => {
        if (confirm('Remove ' + cell.filename + ' from this notebook?')) this.deleteCell(cell.id);
      };

      wrapperEl.appendChild(cellEl);
      this.container!.appendChild(wrapperEl);
    });
    this.syncScreen();
    this.show(this.expanded, false);
    this.refreshBar();
  }

  private applyUndo() {
    const cell = this.cells.find(c => c.id === this.activeCellId) || this.cells[0];
    if (!cell) return;
    const stack = this.undoMap.get(cell.id);
    if (!stack || stack.length === 0) return;
    const redo = this.redoMap.get(cell.id) || [];
    redo.push(cell.code);
    this.redoMap.set(cell.id, redo);
    cell.code = stack.pop()!;
    cell.isError = false;
    cell.output = '';
    cell.execCount = null;
    this.persist();
    if (cell.filename) vfs.updateFileContent(cell.filename, cell.code);
    this.render();
  }

  private applyRedo() {
    const cell = this.cells.find(c => c.id === this.activeCellId) || this.cells[0];
    if (!cell) return;
    const redo = this.redoMap.get(cell.id);
    if (!redo || redo.length === 0) return;
    const stack = this.undoMap.get(cell.id) || [];
    stack.push(cell.code);
    this.undoMap.set(cell.id, stack);
    cell.code = redo.pop()!;
    cell.isError = false;
    cell.output = '';
    cell.execCount = null;
    this.persist();
    if (cell.filename) vfs.updateFileContent(cell.filename, cell.code);
    this.render();
  }

  private formatActiveCell() {
    const cell = this.cells.find(c => c.id === this.activeCellId) || this.cells[0];
    if (!cell) return;
    const stack = this.undoMap.get(cell.id) || [];
    stack.push(cell.code);
    this.undoMap.set(cell.id, stack);
    if ((cell.filename || '').endsWith('.json')) {
      try { cell.code = JSON.stringify(JSON.parse(cell.code), null, 2); } catch {}
    } else {
      cell.code = cell.code
        .replace(/\t/g, '  ')
        .split('\n')
        .map(line => line.replace(/[ \t]+$/g, ''))
        .join('\n')
        .trimEnd() + '\n';
    }
    cell.isError = false;
    cell.output = '';
    cell.execCount = null;
    this.persist();
    if (cell.filename) vfs.updateFileContent(cell.filename, cell.code);
    this.render();
  }

  async runCell(cellId: string) {
    const cell = this.cells.find(c => c.id === cellId);
    if (!cell) return;
    const cellEl = document.getElementById(cellId);
    if (!cellEl) return;

    const outputWrap = cellEl.querySelector('.cell-output-wrapper') as HTMLElement;
    const outputText = cellEl.querySelector('.cell-output-text') as HTMLElement;
    if (this.running) return;
    this.running = cell.id;
    this.refreshBar();
    updateSummary(cellEl.querySelector('.cell-stack-card')!, cell, true);
    const source = cell.code;
    const owner = this.storageKey;
    const project = vfs.getProjectId() || "default";
    let stopped = false;
    const cancelled = new Promise<never>((_, reject) => {
      this.cancel = () => { stopped = true; reject(new Error('Stopped')); };
    });

    outputWrap.classList.remove('hidden');
    outputText.textContent = 'Executing...';
    outputText.classList.remove('text-rose-400');


    let logs = '';
    let frame = 0;
    const cap = (value:string) => value.length > 65536 ? '… earlier output omitted …\n' + value.slice(-64000) : value;
    const reqId = `cell_${Date.now()}`;
    const startTime = performance.now();

    const runLang = this.isUniversal ? (cell.filename ? inferLanguage(cell.filename) : this.lang) : this.lang;
    const runFilename = cell.filename || `main${this.ext}`;

    try {
      const res = await Promise.race([cancelled, supervisor.execute(
        { id: reqId, language: runLang, code: source, filename: runFilename, timeoutMs: 30000 },
        (chunk) => {
          if (stopped || this.running !== cell.id || owner !== this.storageKey || cell.code !== source) return;
          logs = cap(logs + chunk.chunk);
          if (!frame) frame = requestAnimationFrame(() => {
            frame = 0;
            outputText.textContent = logs.trim();
          });
        }
      )]);
      const elapsed = Math.round(performance.now() - startTime);
      cell.execCount = this.executionCounter++;
      let cleanOut = logs.trim();
      if (res.stdout?.trim() && !cleanOut.includes(res.stdout.trim())) {
        cleanOut = [cleanOut, res.stdout.trim()].filter(Boolean).join('\n');
      }
      if (!res.success && res.stderr && !cleanOut.includes(res.stderr.trim())) {
        cleanOut = (cleanOut ? cleanOut + '\n' : '') + res.stderr.trim();
      }
      if (!cleanOut) cleanOut = res.success ? `Done (${elapsed}ms)` : 'Execution failed';
      cell.output = cap(cleanOut);
      cell.isError = !res.success;
      outputText.textContent = cell.output;
      if (cell.isError) outputText.classList.add('text-rose-400');
      if (res.success) try { SoundManager.playSuccess(); } catch {}
    } catch (err: any) {
      cell.output = cap(err?.message || 'Execution error');
      cell.isError = !stopped;
      if (stopped) cell.execCount = null;
      outputText.textContent = cell.output;
      outputText.classList.toggle('text-rose-400', !stopped);
    }
    if (frame) cancelAnimationFrame(frame);
    this.cancel = null;
    this.running = null;
    if (owner !== this.storageKey || !this.cells.includes(cell)) { this.refreshBar(); return; }
    void saveRun(project,{file:runFilename,source:source.length<=262144?source:null,output:cell.output,time:Date.now(),ms:Math.round(performance.now()-startTime),state:stopped?"Stopped":cell.isError?"Error":"Done"}).catch(()=>{
      const count=document.getElementById("nb-count");
      if(count) count.textContent="Run history unavailable";
    });
    if (cell.code !== source) {
      cell.output = '';
      cell.execCount = null;
      cell.isError = false;
      outputWrap.classList.add('hidden');
    }
    if (!cellEl.isConnected) this.render();
    else updateSummary(cellEl.querySelector('.cell-stack-card')!, cell);
    this.persist();
  }

  async runAllCells() {
    if (this.batch || this.running) return;

    this.batch = true;
    try {
      for (const cell of [...this.cells]) {
        if (!this.batch || !this.cells.includes(cell)) break;
        await this.runCell(cell.id);
      }
    } finally {
      this.batch = false;
      this.refreshBar();
    }
  }

  addCell(atIndex?: number) {
    if (atIndex === undefined && this.expanded) atIndex = this.cells.findIndex(c => c.id === this.expanded) + 1;
    let n = this.cells.length + 1;
    let newFilename = `cell_${n}${this.ext}`;
    while (this.cells.some(c => c.filename === newFilename) || vfs.getFiles().some(f => f.id === newFilename)) {
      newFilename = `cell_${++n}${this.ext}`;
    }
    const defaultSnippet = '';
    const newCell: CellData = { id: `cell-${Date.now()}`, filename: newFilename, code: defaultSnippet, output: '', isError: false, execCount: null };
    if (typeof atIndex === 'number') this.cells.splice(atIndex, 0, newCell);
    else this.cells.push(newCell);
    this.activeCellId = newCell.id;
    this.persist();
    this.render();
    vfs.createFile(newFilename, inferLanguage(newFilename), defaultSnippet).catch(() => {});
    this.show(newCell.id);
  }

  deleteCell(cellId: string) {
    if (this.cells.length <= 1) return;
    const cell = this.cells.find(c => c.id === cellId);
    this.cells = this.cells.filter(c => c.id !== cellId);
    this.expanded = null;
    if (this.activeCellId === cellId) this.activeCellId = this.cells[0]?.id || null;
    this.persist();
    this.render();
    if (cell?.filename) {
      this.lastFile = null;
      vfs.closeTab(cell.filename);
    }
  }

  clearAllOutputs() {
    this.cells.forEach(c => { c.output = ''; c.execCount = null; c.isError = false; });
    this.persist();
    this.render();
  }
}

new NotebookStudioController().setup();
}
