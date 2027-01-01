const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { Page } from '../../types/workspace';

export class PageLinker {
  private menuEl: HTMLElement;
  private pages: Page[] = [];
  private activeElement: HTMLElement | null = null;
  private query = '';
  private selectedIndex = 0;
  private matches: Page[] = [];
  private savedRange: Range | null = null;
  private onInserted?: () => void;

  constructor(onInserted?: () => void) {
    this.onInserted = onInserted;
    this.menuEl = document.createElement('div');
    this.menuEl.id = 'pageLinkAutocomplete';
    this.menuEl.className =
      'fixed z-50 hidden w-64 max-h-60 overflow-y-auto rounded-xl stylus-panel border p-1 text-xs select-none';
    document.body.appendChild(this.menuEl);

    document.addEventListener('mousedown', (e) => {
      if (!this.menuEl.contains(e.target as Node)) {
        this.close();
      }
    });
  }

  public updatePages(pages: Page[]): void {
    this.pages = pages;
  }

  public isOpen(): boolean {
    return !this.menuEl.classList.contains('hidden');
  }

  public checkTrigger(target: HTMLElement): boolean {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed === false) {
      this.close();
      return false;
    }

    const range = sel.getRangeAt(0);
    this.savedRange = range.cloneRange();
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(target);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    const textBeforeCaret = preCaretRange.toString();

    const match = textBeforeCaret.match(/\[\[([^\]\n]*)$/);
    if (!match) {
      if (this.isOpen()) this.close();
      return false;
    }

    this.activeElement = target;
    this.query = match[1].toLowerCase().trim();
    this.matches = this.pages.filter(
      (p) => !p.isArchived && (!this.query || (p.title || '').toLowerCase().includes(this.query))
    );

    this.selectedIndex = 0;
    this.render();

    const rect = range.getBoundingClientRect();
    const top = (rect.bottom || target.getBoundingClientRect().bottom) + window.scrollY + 4;
    const left = Math.max(12, Math.min((rect.left || target.getBoundingClientRect().left) + window.scrollX, window.innerWidth - 270));

    this.menuEl.style.top = `${top}px`;
    this.menuEl.style.left = `${left}px`;
    this.menuEl.classList.remove('hidden');
    return true;
  }

  public onKeyDown(e: KeyboardEvent): boolean {
    if (!this.isOpen()) return false;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % Math.max(1, this.matches.length);
      this.render();
      return true;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + this.matches.length) % Math.max(1, this.matches.length);
      this.render();
      return true;
    }

    if (e.key === 'Enter' || e.key === 'Tab') {
      if (this.matches[this.selectedIndex]) {
        e.preventDefault();
        this.insertPageLink(this.matches[this.selectedIndex]);
        return true;
      }
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
      return true;
    }

    return false;
  }

  public insertPageLink(page: Page): void {
    if (!this.activeElement) return;

    const sel = window.getSelection();
    let range: Range | null = null;
    if (sel && sel.rangeCount > 0) {
      range = sel.getRangeAt(0);
    } else if (this.savedRange) {
      range = this.savedRange;
      sel?.removeAllRanges();
      sel?.addRange(range);
    }

    if (!range) return;

    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(this.activeElement);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    const text = preCaretRange.toString();

    const triggerIdx = text.lastIndexOf('[[');
    if (triggerIdx !== -1) {
      const charsToDelete = text.length - triggerIdx;

      // Create link span node
      const span = document.createElement('span');
      span.className =
        'page-link inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-ruby-core font-medium cursor-pointer';
      span.dataset.pageId = page.id;
      span.dataset.pageTitle = page.title || 'Untitled';
      span.contentEditable = 'false';
      span.textContent = `${escapeHtml(page.icon || '📄')} ${escapeHtml(page.title || 'Untitled')}`;

      const space = document.createTextNode('\u00A0');

      // Replace [[query in the text node
      range.setStart(range.endContainer, Math.max(0, range.endOffset - charsToDelete));
      range.deleteContents();
      range.insertNode(space);
      range.insertNode(span);

      // Move caret after the space
      range.setStartAfter(space);
      range.setEndAfter(space);
      sel?.removeAllRanges();
      sel?.addRange(range);

      this.activeElement.dispatchEvent(new Event('input', { bubbles: true }));
      this.onInserted?.();
    }

    this.close();
  }

  private render(): void {
    this.menuEl.innerHTML = '';
    if (this.matches.length === 0) {
      this.menuEl.innerHTML = '<div class="p-2 text-center text-xs text-ink-muted">No pages found</div>';
      return;
    }

    this.matches.forEach((page, idx) => {
      const item = document.createElement('button');
      item.type = 'button';
      const isSel = idx === this.selectedIndex;
      item.className = `w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors cursor-pointer ${
        isSel ? 'bg-black/10 dark:bg-white/15 text-ink-primary dark:text-white' : 'text-ink-secondary dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5'
      }`;
      item.innerHTML = `
        <span class="text-sm shrink-0">${escapeHtml(page.icon || '📄')}</span>
        <span class="text-xs font-medium truncate flex-1">${escapeHtml(page.title || 'Untitled')}</span>
      `;
      // Prevent focus stealing on mousedown so selection stays inside contenteditable
      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.insertPageLink(page);
      });
      this.menuEl.appendChild(item);
    });
  }

  public close(): void {
    this.menuEl.classList.add('hidden');
    this.activeElement = null;
    this.savedRange = null;
  }
}
