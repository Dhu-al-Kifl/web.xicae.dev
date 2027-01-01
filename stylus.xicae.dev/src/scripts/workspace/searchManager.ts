const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { Page, SearchResult } from '../../types/workspace';
import { WORKSPACE_TEMPLATES } from './templates';

export class SearchManager {
  private modalEl: HTMLElement;
  private inputEl: HTMLInputElement;
  private resultsEl: HTMLElement;
  private pages: Page[] = [];
  private onSelectPage: (pageId: string) => void;
  private onCreateTemplate?: (templateId: string) => void;
  private activeIndex: number = -1;

  constructor(
    modalEl: HTMLElement,
    inputEl: HTMLInputElement,
    resultsEl: HTMLElement,
    onSelectPage: (pageId: string) => void,
    onCreateTemplate?: (templateId: string) => void
  ) {
    this.modalEl = modalEl;
    this.inputEl = inputEl;
    this.resultsEl = resultsEl;
    this.onSelectPage = onSelectPage;
    this.onCreateTemplate = onCreateTemplate;

    this.attachEvents();
  }

  public updatePages(pages: Page[]): void {
    this.pages = pages;
  }

  private attachEvents(): void {
    // Keyboard shortcut Cmd+K or Ctrl+K
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        this.open();
      }
      if (e.key === 'Escape' && !this.modalEl.classList.contains('hidden')) {
        this.close();
      }
    });

    this.inputEl.addEventListener('keydown', (e) => {
      const items = this.resultsEl.querySelectorAll('.search-result-item') as NodeListOf<HTMLElement>;
      if (items.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.activeIndex = (this.activeIndex + 1) % items.length;
        this.updateHighlight(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.activeIndex = (this.activeIndex - 1 + items.length) % items.length;
        this.updateHighlight(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const targetIdx = this.activeIndex >= 0 ? this.activeIndex : 0;
        if (items[targetIdx]) {
          items[targetIdx].click();
        }
      }
    });

    this.inputEl.addEventListener('input', () => {
      this.search(this.inputEl.value);
    });

    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
  }

  private updateHighlight(items: NodeListOf<HTMLElement>): void {
    items.forEach((item, idx) => {
      if (idx === this.activeIndex) {
        item.classList.add('bg-black/10', 'dark:bg-white/15', 'ring-1', 'ring-ruby-core/40');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('bg-black/10', 'dark:bg-white/15', 'ring-1', 'ring-ruby-core/40');
      }
    });
  }

  public open(): void {
    this.modalEl.classList.remove('hidden');
    this.inputEl.value = '';
    this.activeIndex = -1;
    this.inputEl.focus();
    this.search('');
  }

  public close(): void {
    this.modalEl.classList.add('hidden');
    this.activeIndex = -1;
  }

  public search(query: string): void {
    const q = query.toLowerCase().trim();
    const results: SearchResult[] = [];

    for (const page of this.pages) {
      if (page.isArchived) continue;

      // 1. Check title match
      if (!q || page.title.toLowerCase().includes(q)) {
        results.push({
          pageId: page.id,
          pageTitle: page.title || 'Untitled',
          pageIcon: page.icon,
          matchSnippet: 'Page Title',
        });
        continue;
      }

      // 2. Check blocks content match
      for (const block of page.blocks) {
        const text = (block.content || '').replace(/<[^>]*>?/gm, '');
        if (text.toLowerCase().includes(q)) {
          results.push({
            pageId: page.id,
            pageTitle: page.title || 'Untitled',
            pageIcon: page.icon,
            matchSnippet: text.slice(0, 80) + '...',
            blockId: block.id,
          });
          break; // One match per page is sufficient
        }
      }
    }

    // 3. Check for matching templates
    const tplMatches = WORKSPACE_TEMPLATES.filter((tpl) =>
      !q ? true : (
        q.includes('tpl') ||
        q.includes('template') ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.id.toLowerCase().includes(q)
      )
    );

    this.renderResults(results, tplMatches);
  }

  private renderResults(results: SearchResult[], templates: typeof WORKSPACE_TEMPLATES = []): void {
    this.resultsEl.innerHTML = '';
    this.activeIndex = -1;

    if (results.length === 0 && templates.length === 0) {
      this.resultsEl.innerHTML = '<div class="p-6 text-center text-xs text-ink-muted">No matching notes found</div>';
      return;
    }

    // Render page results
    results.forEach((res) => {
      const item = document.createElement('div');
      item.className = 'search-result-item flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors';
      item.innerHTML = `
        <span class="text-base select-none shrink-0">${escapeHtml(res.pageIcon || '📄')}</span>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-semibold text-ink-primary dark:text-white truncate">${escapeHtml(res.pageTitle)}</div>
          <div class="text-[11px] text-ink-muted truncate font-mono mt-0.5">${escapeHtml(res.matchSnippet)}</div>
        </div>
        <span class="text-[10px] font-mono text-ink-muted shrink-0">Open &rarr;</span>
      `;

      item.addEventListener('click', () => {
        this.onSelectPage(res.pageId);
        this.close();
      });

      this.resultsEl.appendChild(item);
    });

    // Render template results
    if (templates.length > 0) {
      const tplHeader = document.createElement('div');
      tplHeader.className = 'px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-ink-muted';
      tplHeader.textContent = 'Templates';
      this.resultsEl.appendChild(tplHeader);

      templates.forEach((tpl) => {
        const item = document.createElement('div');
        item.className = 'search-result-item flex items-center gap-3 p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors';
        item.innerHTML = `
          <span class="text-base select-none shrink-0">${escapeHtml(tpl.icon)}</span>
          <div class="flex-1 min-w-0">
            <div class="text-xs font-semibold text-ink-primary dark:text-white truncate">${escapeHtml(tpl.title)}</div>
            <div class="text-[10px] text-ink-muted truncate">${escapeHtml(tpl.desc)}</div>
          </div>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-ruby-core/10 text-ruby-core font-semibold shrink-0">Create</span>
        `;
        item.addEventListener('click', () => {
          this.onCreateTemplate?.(tpl.id);
          this.close();
        });
        this.resultsEl.appendChild(item);
      });
    }

    const items = this.resultsEl.querySelectorAll('.search-result-item') as NodeListOf<HTMLElement>;
    if (items.length > 0) {
      this.activeIndex = 0;
      this.updateHighlight(items);
    }
  }
}

