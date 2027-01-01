export class InlineToolbar {
  private toolbarEl: HTMLElement;
  private linkBubbleEl: HTMLElement;
  private linkInput: HTMLInputElement;
  private savedRange: Range | null = null;
  private activeBlockContent: HTMLElement | null = null;

  constructor() {
    this.toolbarEl = document.createElement('div');
    this.toolbarEl.id = 'inlineFormattingToolbar';
    this.toolbarEl.className = 'fixed z-50 hidden items-center gap-0.5 p-1 rounded-xl stylus-panel border text-xs select-none';

    this.toolbarEl.innerHTML = `
      <button type="button" data-cmd="bold" class="toolbar-btn w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 font-bold" title="Bold (Cmd+B)" aria-label="Bold">B</button>
      <button type="button" data-cmd="italic" class="toolbar-btn w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 italic" title="Italic (Cmd+I)" aria-label="Italic">I</button>
      <button type="button" data-cmd="strikeThrough" class="toolbar-btn w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 line-through" title="Strikethrough" aria-label="Strikethrough">S</button>
      <button type="button" data-cmd="code" class="toolbar-btn w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 font-mono text-[11px]" title="Code" aria-label="Inline Code">&lt;&gt;</button>
      <button type="button" data-cmd="createLink" class="toolbar-btn w-7 h-7 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 font-mono text-[11px]" title="Link" aria-label="Insert Link">🔗</button>
    `;

    document.body.appendChild(this.toolbarEl);

    this.linkBubbleEl = document.createElement('div');
    this.linkBubbleEl.id = 'inlineLinkPopover';
    this.linkBubbleEl.className = 'fixed z-50 hidden items-center gap-1.5 p-1.5 rounded-xl stylus-panel border text-xs select-none';
    this.linkBubbleEl.innerHTML = `
      <input type="url" placeholder="Paste link (https://...)" class="link-input px-2 py-1 text-xs rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-ink-primary dark:text-white outline-none w-48" />
      <button type="button" class="link-apply-btn px-2.5 py-1 text-xs rounded-lg bg-ruby-core text-white font-medium hover:bg-ruby-hover transition-colors">Apply</button>
      <button type="button" class="link-cancel-btn px-1.5 py-1 text-xs rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-white transition-colors" aria-label="Cancel link">&times;</button>
    `;
    document.body.appendChild(this.linkBubbleEl);

    this.linkInput = this.linkBubbleEl.querySelector('.link-input') as HTMLInputElement;

    this.attachEvents();
  }

  private attachEvents(): void {
    this.toolbarEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.toolbar-btn') as HTMLElement;
      if (!btn) return;
      e.preventDefault();

      const cmd = btn.dataset.cmd;
      if (cmd === 'code') {
        document.execCommand('insertHTML', false, `<code>${window.getSelection()?.toString()}</code>`);
        this.activeBlockContent?.dispatchEvent(new Event('input', { bubbles: true }));
        this.hide();
      } else if (cmd === 'createLink') {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          this.savedRange = sel.getRangeAt(0).cloneRange();
        }
        this.showLinkBubble();
      } else if (cmd) {
        document.execCommand(cmd, false);
        this.activeBlockContent?.dispatchEvent(new Event('input', { bubbles: true }));
        this.hide();
      }
    });

    const applyLink = () => {
      const url = this.linkInput.value.trim();
      if (url && this.savedRange) {
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(this.savedRange);
        document.execCommand('createLink', false, url);
        this.activeBlockContent?.dispatchEvent(new Event('input', { bubbles: true }));
      }
      this.hideLinkBubble();
    };

    this.linkBubbleEl.querySelector('.link-apply-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      applyLink();
    });

    this.linkBubbleEl.querySelector('.link-cancel-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.hideLinkBubble();
    });

    this.linkInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyLink();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.hideLinkBubble();
      }
    });

    document.addEventListener('selectionchange', () => {
      if (!this.linkBubbleEl.classList.contains('hidden')) {
        return; // Keep link popover open while user is filling the input
      }

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        this.hide();
        return;
      }

      const text = sel.toString().trim();
      if (!text) {
        this.hide();
        return;
      }

      const anchor = sel.anchorNode?.parentElement;
      const blockContent = anchor?.closest('.block-content') as HTMLElement;
      if (!anchor || !blockContent) {
        this.hide();
        return;
      }
      this.activeBlockContent = blockContent;

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        this.hide();
        return;
      }

      this.show(rect);
    });

    document.addEventListener('mousedown', (e) => {
      const target = e.target as Node;
      if (
        !this.linkBubbleEl.contains(target) &&
        !this.toolbarEl.contains(target) &&
        !this.linkBubbleEl.classList.contains('hidden')
      ) {
        this.hideLinkBubble();
      }
    });
  }

  private showLinkBubble(): void {
    this.linkBubbleEl.style.top = this.toolbarEl.style.top;
    const currentLeft = parseFloat(this.toolbarEl.style.left) || 10;
    const clampedLeft = Math.max(10, Math.min(currentLeft, window.innerWidth - 270));
    this.linkBubbleEl.style.left = `${clampedLeft}px`;
    this.toolbarEl.classList.add('hidden');
    this.toolbarEl.classList.remove('flex');
    this.linkBubbleEl.classList.remove('hidden');
    this.linkBubbleEl.classList.add('flex');
    this.linkInput.value = '';
    setTimeout(() => this.linkInput.focus(), 20);
  }

  private hideLinkBubble(): void {
    this.linkBubbleEl.classList.add('hidden');
    this.linkBubbleEl.classList.remove('flex');
    this.savedRange = null;
  }

  public show(rect: DOMRect): void {
    const top = rect.top + window.scrollY - 42;
    const left = rect.left + window.scrollX + rect.width / 2 - 80;
    this.toolbarEl.style.top = `${Math.max(10, top)}px`;
    this.toolbarEl.style.left = `${Math.max(10, Math.min(left, window.innerWidth - 170))}px`;
    this.toolbarEl.classList.remove('hidden');
    this.toolbarEl.classList.add('flex');
  }

  public hide(): void {
    this.toolbarEl.classList.add('hidden');
    this.toolbarEl.classList.remove('flex');
  }
}
