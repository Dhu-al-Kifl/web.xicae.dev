import type { Page } from '../../types/workspace';
import { createId } from '../storage/defaultData';

export interface SidebarHandlers {
  onSelectPage: (pageId: string) => void;
  onCreatePage: (parentId?: string | null) => void;
  onDeletePage: (pageId: string) => void;
}

export class SidebarManager {
  private container: HTMLElement;
  private pages: Page[] = [];
  private activePageId: string | null = null;
  private handlers: SidebarHandlers;
  private collapsedPages: Set<string> = new Set();

  constructor(container: HTMLElement, handlers: SidebarHandlers) {
    this.container = container;
    this.handlers = handlers;
  }

  public update(pages: Page[], activePageId: string | null): void {
    this.pages = pages;
    this.activePageId = activePageId;
    this.render();
  }

  private render(): void {
    this.container.innerHTML = '';

    // Root pages (parentId === null)
    const rootPages = this.pages.filter((p) => !p.parentId && !p.isArchived);

    if (rootPages.length === 0) {
      this.container.innerHTML = '<div class="p-3 text-xs text-ink-muted">No pages yet. Create one!</div>';
      return;
    }

    const list = document.createElement('div');
    list.className = 'space-y-0.5 text-xs';
    rootPages.forEach((page) => {
      list.appendChild(this.createPageNode(page, 0));
    });

    this.container.appendChild(list);
  }

  private createPageNode(page: Page, depth: number): HTMLElement {
    const node = document.createElement('div');
    node.className = 'flex flex-col';

    const children = this.pages.filter((p) => p.parentId === page.id && !p.isArchived);
    const hasChildren = children.length > 0;
    const isCollapsed = this.collapsedPages.has(page.id);
    const isActive = page.id === this.activePageId;

    const row = document.createElement('div');
    row.className = `group flex items-center justify-between px-2 py-1.5 rounded-xl cursor-pointer transition-colors ${
      isActive
        ? 'bg-black/5 dark:bg-white/10 font-semibold text-ink-primary dark:text-white'
        : 'text-ink-secondary dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 hover:text-ink-primary dark:hover:text-white'
    }`;
    row.style.paddingLeft = `${depth * 14 + 8}px`;

    // Left Icon & Title
    const left = document.createElement('div');
    left.className = 'flex items-center gap-1.5 min-w-0 flex-1';

    if (hasChildren) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'w-4 h-4 rounded flex items-center justify-center text-[10px] text-ink-muted hover:text-ink-primary dark:hover:text-white shrink-0';
      toggle.textContent = isCollapsed ? '▶' : '▼';
      toggle.setAttribute('aria-label', isCollapsed ? 'Expand subpages' : 'Collapse subpages');
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isCollapsed) this.collapsedPages.delete(page.id);
        else this.collapsedPages.add(page.id);
        this.render();
      });
      left.appendChild(toggle);
    } else {
      const spacer = document.createElement('span');
      spacer.className = 'w-4 shrink-0';
      left.appendChild(spacer);
    }

    const icon = document.createElement('span');
    icon.className = 'text-xs shrink-0 select-none';
    icon.textContent = page.icon || '📄';
    left.appendChild(icon);

    const title = document.createElement('span');
    title.className = 'truncate text-xs';
    title.textContent = page.title || 'Untitled';
    left.appendChild(title);

    // Right Action Buttons (+ Add Subpage, Move to Trash)
    const actions = document.createElement('div');
    actions.className = 'opacity-75 md:opacity-0 md:group-hover:opacity-100 flex items-center gap-1 transition-opacity shrink-0 ml-1';

    const addSub = document.createElement('button');
    addSub.type = 'button';
    addSub.title = 'Add subpage';
    addSub.setAttribute('aria-label', 'Add subpage');
    addSub.className = 'w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 text-xs text-ink-muted hover:text-ink-primary';
    addSub.textContent = '+';
    addSub.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handlers.onCreatePage(page.id);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.title = 'Move to Trash';
    delBtn.setAttribute('aria-label', 'Move page to trash');
    delBtn.className = 'w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 text-xs text-ink-muted hover:text-red-400';
    delBtn.innerHTML = '&times;';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handlers.onDeletePage(page.id);
    });

    actions.appendChild(addSub);
    actions.appendChild(delBtn);

    row.appendChild(left);
    row.appendChild(actions);

    row.addEventListener('click', () => {
      this.handlers.onSelectPage(page.id);
    });

    node.appendChild(row);

    // Render nested child pages if expanded
    if (hasChildren && !isCollapsed) {
      const childContainer = document.createElement('div');
      childContainer.className = 'flex flex-col space-y-0.5';
      children.forEach((child) => {
        childContainer.appendChild(this.createPageNode(child, depth + 1));
      });
      node.appendChild(childContainer);
    }

    return node;
  }
}
