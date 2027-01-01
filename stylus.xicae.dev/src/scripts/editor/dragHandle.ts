import type { BlockType } from '../../types/workspace';

export interface BlockActionHandlers {
  onDuplicate: (blockId: string) => void;
  onDelete: (blockId: string) => void;
  onTurnInto: (blockId: string, newType: BlockType) => void;
  onReorder: (sourceId: string, targetId: string) => void;
}

export class BlockHandleMenu {
  private menuEl: HTMLElement;
  private activeBlockId: string | null = null;
  private handlers: BlockActionHandlers;

  constructor(handlers: BlockActionHandlers) {
    this.handlers = handlers;
    this.menuEl = document.createElement('div');
    this.menuEl.id = 'blockActionsMenu';
    this.menuEl.className = 'fixed z-50 hidden w-48 rounded-xl stylus-panel border p-1.5 text-xs select-none';

    this.menuEl.innerHTML = `
      <button type="button" data-action="duplicate" class="menu-item w-full flex items-center gap-2 p-2 rounded-xl text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-primary dark:text-white">
        <span>📋</span> Duplicate
      </button>
      <button type="button" data-action="delete" class="menu-item w-full flex items-center gap-2 p-2 rounded-xl text-left hover:bg-ruby-core/10 text-ruby-core">
        <span>🗑️</span> Delete Block
      </button>
      <div class="my-1 border-t border-black/10 dark:border-white/10"></div>
      <div class="px-2 py-1 text-[10px] font-mono text-ink-muted uppercase">Turn Into</div>
      <button type="button" data-type="paragraph" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">¶</span> Text
      </button>
      <button type="button" data-type="heading_1" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4 font-bold">H1</span> Heading 1
      </button>
      <button type="button" data-type="heading_2" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4 font-bold">H2</span> Heading 2
      </button>
      <button type="button" data-type="todo" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">☑</span> To-do List
      </button>
      <button type="button" data-type="bullet_list" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">•</span> Bullet List
      </button>
      <button type="button" data-type="quote" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">”</span> Quote
      </button>
      <button type="button" data-type="callout" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">💡</span> Callout
      </button>
      <button type="button" data-type="code" class="menu-item w-full flex items-center gap-2 p-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/10 text-ink-secondary dark:text-gray-300">
        <span class="w-4">&lt;&gt;</span> Code
      </button>
    `;

    document.body.appendChild(this.menuEl);
    this.attachEvents();
  }

  private attachEvents(): void {
    this.menuEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.menu-item') as HTMLElement;
      if (!btn || !this.activeBlockId) return;

      const action = btn.dataset.action;
      const turnType = btn.dataset.type as BlockType | undefined;

      if (action === 'duplicate') {
        this.handlers.onDuplicate(this.activeBlockId);
      } else if (action === 'delete') {
        this.handlers.onDelete(this.activeBlockId);
      } else if (turnType) {
        this.handlers.onTurnInto(this.activeBlockId, turnType);
      }
      this.close();
    });

    document.addEventListener('click', (e) => {
      if (this.menuEl && !this.menuEl.contains(e.target as Node) && !(e.target as HTMLElement).closest('.drag-menu-btn')) {
        this.close();
      }
    });
  }

  public open(blockId: string, buttonRect: DOMRect): void {
    this.activeBlockId = blockId;
    const top = buttonRect.bottom + window.scrollY + 2;
    const left = buttonRect.left + window.scrollX;
    this.menuEl.style.top = `${top}px`;
    this.menuEl.style.left = `${Math.min(left, window.innerWidth - 200)}px`;
    this.menuEl.classList.remove('hidden');
  }

  public close(): void {
    this.menuEl.classList.add('hidden');
    this.activeBlockId = null;
  }
}
