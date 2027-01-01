import type { Page, Block, BlockType } from '../../types/workspace';
import { createId } from '../storage/defaultData';
import { renderBlockElement, compressImageToWebp } from './blockRenderer';
import { handleBlockKeyDown, checkMarkdownTriggers } from './keyboardHandler';
import { SlashMenu } from './slashMenu';
import { InlineToolbar } from './inlineToolbar';
import { BlockHandleMenu } from './dragHandle';
import { PageLinker } from './pageLinker';
import { PageHistoryStack } from '../workspace/historyManager';

export class BlockEngine {
  private container: HTMLElement;
  private page: Page | null = null;
  private pages: Page[] = [];
  private activeBlockId: string | null = null;
  private history = new PageHistoryStack();
  private historyTimer: any = null;
  private slashMenu: SlashMenu;
  private inlineToolbar: InlineToolbar;
  private handleMenu: BlockHandleMenu;
  private pageLinker: PageLinker;
  private saveDebounceTimer: any = null;
  private onPageChanged: ((page: Page) => void) | null = null;

  constructor(container: HTMLElement, onPageChanged: (page: Page) => void) {
    this.container = container;
    this.onPageChanged = onPageChanged;
    this.slashMenu = new SlashMenu();
    this.inlineToolbar = new InlineToolbar();
    this.pageLinker = new PageLinker(() => this.triggerAutoSave());
    this.handleMenu = new BlockHandleMenu({
      onDuplicate: (id) => this.duplicateBlock(id),
      onDelete: (id) => this.deleteBlock(id, true),
      onTurnInto: (id, type) => this.updateBlock(id, { type }),
      onReorder: (src, tgt) => this.reorderBlocks(src, tgt),
    });

    this.attachContainerEvents();
  }

  private emitHistoryChange(): void {
    const st = this.history.status(this.page?.id || null);
    window.dispatchEvent(new CustomEvent('stylus-history-changed', { detail: st }));
  }

  public getHistoryStatus(): { canUndo: boolean; canRedo: boolean } {
    return this.history.status(this.page?.id || null);
  }

  public pushCheckpoint(): void {
    if (!this.page) return;
    this.history.push(this.page);
    this.emitHistoryChange();
  }

  public undo(): boolean {
    if (!this.page) return false;
    const prev = this.history.undo(this.page);
    if (!prev) return false;
    this.page.title = prev.title;
    this.page.blocks = prev.blocks;
    this.render();
    this.emitHistoryChange();
    this.triggerAutoSave();
    window.dispatchEvent(new CustomEvent('stylus-page-restored', { detail: { page: this.page } }));
    return true;
  }

  public redo(): boolean {
    if (!this.page) return false;
    const next = this.history.redo(this.page);
    if (!next) return false;
    this.page.title = next.title;
    this.page.blocks = next.blocks;
    this.render();
    this.emitHistoryChange();
    this.triggerAutoSave();
    window.dispatchEvent(new CustomEvent('stylus-page-restored', { detail: { page: this.page } }));
    return true;
  }

  public deleteActiveBlock(): void {
    if (!this.page || this.page.blocks.length === 0) return;
    const targetId = this.activeBlockId || this.page.blocks[this.page.blocks.length - 1]?.id;
    if (targetId) {
      this.deleteBlock(targetId, true);
    }
  }

  public applySnapshot(snapshot: Page): void {
    if (!this.page) return;
    this.pushCheckpoint();
    this.page.title = snapshot.title;
    this.page.icon = snapshot.icon;
    this.page.blocks = JSON.parse(JSON.stringify(snapshot.blocks || []));
    this.render();
    this.emitHistoryChange();
    this.triggerAutoSave();
    window.dispatchEvent(new CustomEvent('stylus-page-restored', { detail: { page: this.page } }));
  }

  public updatePages(pages: Page[]): void {
    this.pages = pages;
    this.pageLinker.updatePages(pages);
  }

  public loadPage(page: Page): void {
    this.flushSave();
    this.page = page;
    this.activeBlockId = page.blocks[0]?.id || null;
    this.render();
    this.emitHistoryChange();
  }

  public getPage(): Page | null {
    return this.page;
  }

  private render(): void {
    if (!this.page) return;
    this.container.innerHTML = '';

    if (this.page.blocks.length === 0) {
      this.page.blocks.push({ id: createId(), type: 'paragraph', content: '' });
    }

    this.page.blocks.forEach((block, idx) => {
      const el = renderBlockElement(block, idx);
      this.container.appendChild(el);
    });
  }

  private attachContainerEvents(): void {
    // 0. Track active focused block & support Ctrl/Cmd+Z / Shift+Z
    this.container.addEventListener('focusin', (e) => {
      const wrapper = (e.target as HTMLElement).closest('.block-wrapper') as HTMLElement | null;
      if (wrapper?.dataset.blockId) {
        this.activeBlockId = wrapper.dataset.blockId;
      }
    });

    this.container.addEventListener('paste', async (e) => {
      const files = Array.from(e.clipboardData?.files || []).filter((f) => f.type.startsWith('image/'));
      if (files.length === 0 || !this.page) return;
      e.preventDefault();
      const targetWrapper = (e.target as HTMLElement).closest('.block-wrapper') as HTMLElement | null;
      const afterId = targetWrapper?.dataset.blockId || this.activeBlockId || this.page.blocks[this.page.blocks.length - 1]?.id || '';
      const imageData = await compressImageToWebp(files[0]);
      this.pushCheckpoint();
      const imgBlock: Block = { id: createId(), type: 'image', content: '', properties: { imageData, caption: '' } };
      const idx = this.page.blocks.findIndex((b) => b.id === afterId);
      if (idx !== -1) this.page.blocks.splice(idx + 1, 0, imgBlock);
      else this.page.blocks.push(imgBlock);
      this.render();
      this.triggerAutoSave();
    });

    // 1. Keydown event routing
    this.container.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo();
        else this.undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        this.redo();
        return;
      }
      if (this.pageLinker.onKeyDown(e)) return;
      if (this.slashMenu.onKeyDown(e)) return;

      const target = e.target as HTMLElement;
      const wrapper = target.closest('.block-wrapper') as HTMLElement;
      if (!wrapper || !this.page) return;

      const blockId = wrapper.dataset.blockId;
      const block = this.page.blocks.find((b) => b.id === blockId);
      if (!block) return;
      this.activeBlockId = block.id;

      handleBlockKeyDown(e, {
        activeBlock: block,
        activeElement: target,
        blocks: this.page.blocks,
        onUpdateBlock: (id, changes) => this.updateBlock(id, changes),
        onInsertBlockBelow: (id, type) => this.insertBlockBelow(id, type),
        onDeleteBlock: (id, focusPrev) => this.deleteBlock(id, focusPrev),
        onOpenSlashMenu: (rect, q) =>
          this.slashMenu.open(rect, q, (t, extra) => {
            if (extra?.templateId) {
              window.dispatchEvent(new CustomEvent('apply-template', { detail: { templateId: extra.templateId } }));
              return;
            }
            this.updateBlock(block.id, { type: t, content: '', properties: extra?.properties });
          }),
        onCloseSlashMenu: () => this.slashMenu.close(),
      });
    });

    // 2. Input event for auto-save, markdown triggers, slash commands, and page links
    this.container.addEventListener('input', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('.database-block') || target.closest('.table-block')) {
        return;
      }

      const wrapper = target.closest('.block-wrapper') as HTMLElement;
      if (!wrapper || !this.page) return;

      const blockId = wrapper.dataset.blockId;
      const block = this.page.blocks.find((b) => b.id === blockId);
      if (!block) return;

      // Handle toggle collapsible body content without overwriting toggle heading
      if (target.classList.contains('toggle-content')) {
        if (!block.properties) block.properties = {};
        (block.properties as any).body = target.innerHTML;
        this.triggerAutoSave();
        return;
      }

      const text = target.textContent || '';
      if (!this.historyTimer) {
        this.pushCheckpoint();
      }
      clearTimeout(this.historyTimer);
      this.historyTimer = setTimeout(() => {
        this.historyTimer = null;
      }, 900);
      block.content = target.innerHTML;

      // Check for [[ page link autocomplete
      if (this.pageLinker.checkTrigger(target)) {
        if (this.slashMenu.isOpen()) this.slashMenu.close();
        return;
      }

      // Check Markdown triggers (e.g. '# ', '- [ ] ', '> ', '>  ')
      const trigger = checkMarkdownTriggers(text, block.type);
      if (trigger) {
        this.updateBlock(block.id, { type: trigger.newType, content: trigger.newContent });
        return;
      }

      // Check for Slash Command trigger ('/')
      if (text.startsWith('/')) {
        const query = text.slice(1);
        const rect = target.getBoundingClientRect();
        this.slashMenu.open(rect, query, (newType, extra) => {
          if (extra?.templateId) {
            window.dispatchEvent(new CustomEvent('apply-template', { detail: { templateId: extra.templateId } }));
            return;
          }
          this.updateBlock(block.id, { type: newType, content: '', properties: extra?.properties });
        });
      } else if (this.slashMenu.isOpen()) {
        this.slashMenu.close();
      }

      this.triggerAutoSave();
    });

    // 2b. Block update & delete custom event listeners
    this.container.addEventListener('block-update', ((e: CustomEvent) => {
      if (!this.page) return;
      const { blockId, properties, content } = e.detail || {};
      if (!blockId) return;
      const block = this.page.blocks.find((b) => b.id === blockId);
      if (!block) return;

      this.pushCheckpoint();
      if (properties) {
        block.properties = { ...block.properties, ...properties };
      }
      if (content !== undefined) {
        block.content = content;
      }
      this.triggerAutoSave();
    }) as EventListener);

    this.container.addEventListener('block-delete', ((e: CustomEvent) => {
      const { blockId } = e.detail || {};
      if (blockId) this.deleteBlock(blockId, true);
    }) as EventListener);

    // 3. Click delegation (Gutter handles & Page links)
    this.container.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      // Page link navigation delegation
      const pageLink = target.closest('.page-link') as HTMLElement;
      if (pageLink) {
        e.preventDefault();
        e.stopPropagation();
        const pageId = pageLink.dataset.pageId;
        if (pageId) {
          window.dispatchEvent(new CustomEvent('switch-page', { detail: { pageId } }));
        }
        return;
      }

      const wrapper = target.closest('.block-wrapper') as HTMLElement;
      if (!wrapper) return;
      const blockId = wrapper.dataset.blockId;
      if (!blockId) return;

      if (target.closest('.quick-add-btn')) {
        this.insertBlockBelow(blockId);
      } else if (target.closest('.drag-menu-btn')) {
        const btn = target.closest('.drag-menu-btn') as HTMLElement;
        this.handleMenu.open(blockId, btn.getBoundingClientRect());
      }
    });

    // 4. Drag & Drop Block Reordering
    this.container.addEventListener('dragstart', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('.database-block') || target.closest('.table-block')) return;

      const btn = target.closest('.drag-menu-btn');
      const wrapper = target.closest('.block-wrapper') as HTMLElement;
      if (!wrapper || (!btn && e.target !== wrapper)) return;

      const blockId = wrapper.dataset.blockId;
      if (!blockId) return;

      if (e.dataTransfer) {
        e.dataTransfer.setData('text/plain', blockId);
        e.dataTransfer.setData('application/x-block-id', blockId);
        e.dataTransfer.effectAllowed = 'move';
      }
      wrapper.classList.add('opacity-40');
    });

    this.container.addEventListener('dragend', () => {
      this.container.querySelectorAll('.block-wrapper').forEach((el) => {
        el.classList.remove('opacity-40', 'border-t-2', 'border-b-2', 'border-ruby-core');
      });
    });

    this.container.addEventListener('dragover', (e) => {
      const targetWrapper = (e.target as HTMLElement).closest('.block-wrapper') as HTMLElement;
      if (!targetWrapper) return;
      e.preventDefault();

      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

      const rect = targetWrapper.getBoundingClientRect();
      const isTopHalf = e.clientY - rect.top < rect.height / 2;

      this.container.querySelectorAll('.block-wrapper').forEach((el) => {
        if (el !== targetWrapper) {
          el.classList.remove('border-t-2', 'border-b-2', 'border-ruby-core');
        }
      });

      if (isTopHalf) {
        targetWrapper.classList.add('border-t-2', 'border-ruby-core');
        targetWrapper.classList.remove('border-b-2');
      } else {
        targetWrapper.classList.add('border-b-2', 'border-ruby-core');
        targetWrapper.classList.remove('border-t-2');
      }
    });

    this.container.addEventListener('dragleave', (e) => {
      const targetWrapper = (e.target as HTMLElement).closest('.block-wrapper') as HTMLElement;
      if (targetWrapper && (!e.relatedTarget || !targetWrapper.contains(e.relatedTarget as Node))) {
        targetWrapper.classList.remove('border-t-2', 'border-b-2', 'border-ruby-core');
      }
    });

    this.container.addEventListener('drop', (e) => {
      const targetWrapper = (e.target as HTMLElement).closest('.block-wrapper') as HTMLElement;
      if (!targetWrapper) return;
      e.preventDefault();

      const sourceId =
        e.dataTransfer?.getData('application/x-block-id') || e.dataTransfer?.getData('text/plain');
      const targetId = targetWrapper.dataset.blockId;
      const rect = targetWrapper.getBoundingClientRect();
      const isTopHalf = e.clientY - rect.top < rect.height / 2;

      targetWrapper.classList.remove('border-t-2', 'border-b-2', 'border-ruby-core');

      if (sourceId && targetId && sourceId !== targetId) {
        this.reorderBlocks(sourceId, targetId, isTopHalf);
      }
    });

    window.addEventListener('beforeunload', () => {
      this.flushSave();
    });
  }

  public insertBlockBelow(currentBlockId: string, type: BlockType = 'paragraph'): void {
    if (!this.page) return;
    this.pushCheckpoint();
    const idx = this.page.blocks.findIndex((b) => b.id === currentBlockId);
    const defaultContent = type === 'diagram' ? 'Draft -> Review -> Ship' : '';
    const newBlock: Block = { id: createId(), type, content: defaultContent };

    if (idx !== -1) {
      this.page.blocks.splice(idx + 1, 0, newBlock);
    } else {
      this.page.blocks.push(newBlock);
    }

    this.activeBlockId = newBlock.id;
    this.render();
    this.focusBlock(newBlock.id);
    this.triggerAutoSave();
  }

  public updateBlock(blockId: string, changes: Partial<Block>): void {
    if (!this.page) return;
    const block = this.page.blocks.find((b) => b.id === blockId);
    if (!block) return;

    this.pushCheckpoint();
    Object.assign(block, changes);
    if (block.type === 'diagram' && !block.content) {
      block.content = 'Draft -> Review -> Ship';
    }
    this.activeBlockId = block.id;
    this.render();
    this.focusBlock(block.id);
    this.triggerAutoSave();
  }

  public deleteBlock(blockId: string, focusPrev = false): void {
    if (!this.page) return;
    const idx = this.page.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;

    this.pushCheckpoint();
    if (this.page.blocks.length <= 1) {
      this.page.blocks[0] = { id: createId(), type: 'paragraph', content: '' };
      this.activeBlockId = this.page.blocks[0].id;
      this.render();
      this.focusBlock(this.page.blocks[0].id);
      this.triggerAutoSave();
      return;
    }

    const prevBlock = idx > 0 ? this.page.blocks[idx - 1] : this.page.blocks[1] || null;
    this.page.blocks.splice(idx, 1);
    this.activeBlockId = prevBlock?.id || null;
    this.render();

    if (focusPrev && prevBlock) {
      this.focusBlock(prevBlock.id, true);
    }
    this.triggerAutoSave();
  }

  public duplicateBlock(blockId: string): void {
    if (!this.page) return;
    const block = this.page.blocks.find((b) => b.id === blockId);
    if (!block) return;

    this.pushCheckpoint();
    const dup: Block = { ...block, id: createId(), properties: { ...block.properties } };
    const idx = this.page.blocks.indexOf(block);
    this.page.blocks.splice(idx + 1, 0, dup);
    this.activeBlockId = dup.id;
    this.render();
    this.focusBlock(dup.id);
    this.triggerAutoSave();
  }

  public reorderBlocks(sourceId: string, targetId: string, insertBefore: boolean = true): void {
    if (!this.page || sourceId === targetId) return;
    const sIdx = this.page.blocks.findIndex((b) => b.id === sourceId);
    if (sIdx === -1) return;

    this.pushCheckpoint();
    const [removed] = this.page.blocks.splice(sIdx, 1);
    const tIdx = this.page.blocks.findIndex((b) => b.id === targetId);
    if (tIdx === -1) {
      this.page.blocks.push(removed);
    } else {
      const insertIdx = insertBefore ? tIdx : tIdx + 1;
      this.page.blocks.splice(insertIdx, 0, removed);
    }
    this.render();
    this.triggerAutoSave();
  }

  private focusBlock(blockId: string, atEnd = false): void {
    setTimeout(() => {
      const el = this.container.querySelector(`[data-block-id="${blockId}"] .block-content`) as HTMLElement;
      if (!el) return;
      el.focus();
      if (atEnd && el.childNodes.length > 0) {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(el);
        range.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }, 10);
  }

  public flushSave(): void {
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
      if (this.page && this.onPageChanged) {
        this.onPageChanged(this.page);
      }
    }
  }

  private triggerAutoSave(): void {
    if (!this.page) return;
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => {
      if (this.page && this.onPageChanged) {
        this.onPageChanged(this.page);
      }
    }, 300);
  }
}
