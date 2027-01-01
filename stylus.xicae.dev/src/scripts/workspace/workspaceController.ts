import { workspaceDb } from '../storage/db';
import { BlockEngine } from '../editor/blockEngine';
import { SidebarManager } from './sidebarManager';
import { SearchManager } from './searchManager';
import { BacklinksManager } from './backlinksManager';
import { exportPageToMarkdown, downloadFile, printPageToPdf, exportWorkspaceToZip } from './exportManager';
import { parseMarkdownToBlocks, parseImportedJson } from './markdownImporter';
import { createId } from '../storage/defaultData';
import { createPageFromTemplate } from './templates';
import {
  openEmojiPicker,
  openCoverPicker,
  applyPageTypography,
  updateCoverAndIconPosition,
} from '../editor/headerCustomization';
import { getLandingDraft, clearLandingDraft } from '../editor/landingScratchpad';
import { recordPageCommit } from './historyManager';
import { initWorkspaceExtras } from './workspaceExtras';
import type { Page, BlockType } from '../../types/workspace';

export async function initWorkspaceController(): Promise<void> {
  let allPages: Page[] = [];
  let currentPage: Page | null = null;
  let blockEngine: BlockEngine | null = null;
  let sidebarManager: SidebarManager | null = null;
  let searchManager: SearchManager | null = null;
  let backlinksManager: BacklinksManager | null = null;

  await workspaceDb.init();
  allPages = await workspaceDb.getAllPages();
  const settings = await workspaceDb.getSettings();

  // 1. Process landing scratchpad draft import if present
  const draft = getLandingDraft();
  if (draft && draft.blocks && draft.blocks.length > 0 && draft.blocks.some((b) => b.content && b.content.trim())) {
    const draftPage: Page = {
      id: 'page_' + Math.random().toString(36).substring(2, 9),
      parentId: null,
      title: draft.title || 'Landing Draft',
      icon: '⚡',
      blocks: draft.blocks,
      createdAt: draft.updatedAt || Date.now(),
      updatedAt: Date.now(),
    };
    await workspaceDb.savePage(draftPage);
    allPages.push(draftPage);
    settings.activePageId = draftPage.id;
    await workspaceDb.saveSettings(settings);
    clearLandingDraft();
  }

  const activeId = settings.activePageId || allPages[0]?.id || 'page_welcome';
  currentPage = (await workspaceDb.getPage(activeId)) || allPages[0];

  const blocksContainer = document.getElementById('blocksContainer');
  const sidebarTree = document.getElementById('sidebarPageTree');
  const backlinksContainer = document.getElementById('backlinksContainer');
  const searchModal = document.getElementById('searchModal');
  const searchInput = document.getElementById('searchInput') as HTMLInputElement;
  const searchResults = document.getElementById('searchResultsContainer');

  if (!blocksContainer || !sidebarTree) return;

  // 2. Initialize Backlinks Manager
  if (backlinksContainer) {
    backlinksManager = new BacklinksManager(backlinksContainer, (id) => switchPage(id));
  }

  // 3. Initialize Block Engine & Auto-Checkpoints
  blockEngine = new BlockEngine(blocksContainer, async (updatedPage) => {
    await workspaceDb.savePage(updatedPage);
    recordPageCommit(updatedPage, 'Auto checkpoint').catch(() => {});
    const idx = allPages.findIndex((p) => p.id === updatedPage.id);
    if (idx !== -1) allPages[idx] = updatedPage;
    searchManager?.updatePages(allPages);
    blockEngine?.updatePages(allPages);
    if (currentPage) backlinksManager?.update(currentPage, allPages);
    checkEmptyTemplateState();
  });
  blockEngine.updatePages(allPages);

  const extras = initWorkspaceExtras({
    getPages: () => allPages,
    getCurrentPage: () => currentPage,
    blockEngine,
    onSwitchPage: (id) => switchPage(id),
    onRestorePage: async (id) => {
      const target = allPages.find((p) => p.id === id);
      if (!target) return;
      target.isArchived = false;
      await workspaceDb.savePage(target);
      searchManager?.updatePages(allPages);
      blockEngine?.updatePages(allPages);
      loadPageIntoUI(target);
    },
    onPurgePage: async (id) => {
      await workspaceDb.deletePage(id);
      allPages = allPages.filter((p) => p.id !== id);
      searchManager?.updatePages(allPages);
      blockEngine?.updatePages(allPages);
      sidebarManager?.update(allPages, currentPage?.id || null);
      renderMobilePageStrip(currentPage?.id || null);
    },
  });

  // Sync Undo/Redo header & dock button states
  const syncHistoryUi = (st: { canUndo: boolean; canRedo: boolean }) => {
    ['appUndoBtn', 'dockUndoBtn'].forEach((id) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) {
        btn.disabled = !st.canUndo;
        btn.classList.toggle('opacity-40', !st.canUndo);
      }
    });
    ['appRedoBtn', 'dockRedoBtn'].forEach((id) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) {
        btn.disabled = !st.canRedo;
        btn.classList.toggle('opacity-40', !st.canRedo);
      }
    });
  };
  window.addEventListener('stylus-history-changed', ((e: CustomEvent) => {
    syncHistoryUi(e.detail || { canUndo: false, canRedo: false });
  }) as EventListener);
  window.addEventListener('stylus-page-restored', ((e: CustomEvent) => {
    const p = e.detail?.page as Page | undefined;
    if (!p) return;
    const titleInp = document.getElementById('pageTitleInput');
    if (titleInp) titleInp.textContent = p.title;
    checkEmptyTemplateState();
    sidebarManager?.update(allPages, p.id);
    renderMobilePageStrip(p.id);
  }) as EventListener);

  // 4. Initialize Sidebar
  sidebarManager = new SidebarManager(sidebarTree, {
    onSelectPage: (id) => switchPage(id),
    onCreatePage: (parentId) => createNewPage(parentId),
    onDeletePage: (id) => deletePage(id),
  });
  sidebarManager.update(allPages, currentPage?.id || null);

  // 5. Initialize Search with Template Creation Support
  if (searchModal && searchInput && searchResults) {
    searchManager = new SearchManager(
      searchModal,
      searchInput,
      searchResults,
      (id) => switchPage(id),
      async (tplId) => {
        const newPage = createPageFromTemplate(tplId, null);
        await workspaceDb.savePage(newPage);
        allPages.push(newPage);
        searchManager?.updatePages(allPages);
        blockEngine?.updatePages(allPages);
        loadPageIntoUI(newPage);
      }
    );
    searchManager.updatePages(allPages);
  }

  // 6. Load Initial Page
  if (currentPage) {
    loadPageIntoUI(currentPage);
  }

  // 7. Width Toggle Setup
  const toggleWidthBtn = document.getElementById('toggleWidthBtn');
  const article = document.getElementById('documentArticle');
  if (toggleWidthBtn && article) {
    if (settings.fullWidth) article.classList.replace('max-w-3xl', 'max-w-full');
    toggleWidthBtn.addEventListener('click', async () => {
      const isFull = article.classList.toggle('max-w-full');
      article.classList.toggle('max-w-3xl', !isFull);
      settings.fullWidth = isFull;
      await workspaceDb.saveSettings(settings);
    });
  }

  // 8. Sidebar Toggle Setup (Mobile & Desktop)
  const sidebar = document.getElementById('workspaceSidebar');
  const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const backdrop = document.getElementById('sidebarBackdrop');

  const toggleSidebar = () => {
    sidebar?.classList.toggle('-translate-x-full');
    backdrop?.classList.toggle('hidden');
  };

  toggleSidebarBtn?.addEventListener('click', toggleSidebar);
  closeSidebarBtn?.addEventListener('click', toggleSidebar);
  backdrop?.addEventListener('click', toggleSidebar);

  // Quick Action Buttons
  // Focus (Zen) Mode + Paper Pattern Switcher + Section Outline
  const zenBtn = document.getElementById('appZenBtn');
  zenBtn?.addEventListener('click', () => {
    const active = document.body.classList.toggle('zen-mode');
    if (zenBtn) zenBtn.textContent = active ? 'Exit Focus' : 'Focus';
  });

  const paperModes = [
    { cls: '', label: 'Dots' },
    { cls: 'canvas-bg-dots', label: 'Ruled' },
    { cls: 'canvas-bg-ruled', label: 'Grid' },
    { cls: 'canvas-bg-grid', label: 'Pure' },
  ];
  let paperIdx = 0;
  const paperBtn = document.getElementById('appPaperCycleBtn');
  const mainEl = document.getElementById('editorMainContainer');
  paperBtn?.addEventListener('click', () => {
    if (!mainEl) return;
    paperModes.forEach((m) => m.cls && mainEl.classList.remove(m.cls));
    paperIdx = (paperIdx + 1) % paperModes.length;
    if (paperModes[paperIdx].cls) mainEl.classList.add(paperModes[paperIdx].cls);
    paperBtn.textContent = paperModes[paperIdx].label;
  });

  function renderOutlineChips(page: Page | null) {
    const box = document.getElementById('appOutlineChips');
    if (!box || !page) return;
    const headings = (page.blocks || []).filter(
      (b) => b.type === 'heading_1' || b.type === 'heading_2' || b.type === 'heading_3'
    );
    box.innerHTML = '';
    if (headings.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'text-ink-muted';
      empty.textContent = 'No headings in this page';
      box.appendChild(empty);
      return;
    }
    headings.forEach((h) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'min-h-[32px] px-2.5 py-1 rounded-full stylus-surface border text-ink-secondary hover:text-white shrink-0 transition-colors cursor-pointer';
      chip.textContent = (h.content || '').replace(/<[^>]*>/g, '').trim().slice(0, 28) || 'Heading';
      chip.addEventListener('click', () => {
        const targetEl = document.querySelector(`[data-block-id="${h.id}"]`);
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      box.appendChild(chip);
    });
  }

  document.getElementById('appOutlineToggleBtn')?.addEventListener('click', () => {
    const box = document.getElementById('appOutlineChips');
    if (!box) return;
    box.classList.toggle('hidden');
    if (!box.classList.contains('hidden')) {
      renderOutlineChips(currentPage);
    }
  });

  document.getElementById('quickSearchBtn')?.addEventListener('click', () => searchManager?.open());
  document.getElementById('topQuickSearchBtn')?.addEventListener('click', () => searchManager?.open());
  document.getElementById('sidebarNewPageBtn')?.addEventListener('click', () => createNewPage(null));
  document.getElementById('topNewPageBtn')?.addEventListener('click', () => createNewPage(null));
  document.getElementById('appUndoBtn')?.addEventListener('click', () => blockEngine?.undo());
  document.getElementById('appRedoBtn')?.addEventListener('click', () => blockEngine?.redo());
  document.getElementById('dockUndoBtn')?.addEventListener('click', () => blockEngine?.undo());
  document.getElementById('dockRedoBtn')?.addEventListener('click', () => blockEngine?.redo());
  document.getElementById('dockDeleteBlockBtn')?.addEventListener('click', () => blockEngine?.deleteActiveBlock());
  document.getElementById('appDeletePageBtn')?.addEventListener('click', () => {
    if (currentPage) deletePage(currentPage.id);
  });
  document.getElementById('menuDeletePageBtn')?.addEventListener('click', () => {
    if (currentPage) deletePage(currentPage.id);
  });

  // Export Buttons
  document.getElementById('exportMdBtn')?.addEventListener('click', () => {
    if (!currentPage) return;
    const md = exportPageToMarkdown(currentPage);
    downloadFile(md, `${currentPage.title || 'untitled'}.md`, 'text/markdown');
  });

  document.getElementById('exportPdfBtn')?.addEventListener('click', () => printPageToPdf());

  document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
    if (!currentPage) return;
    downloadFile(JSON.stringify(currentPage, null, 2), `${currentPage.title || 'untitled'}.json`, 'application/json');
  });

  document.getElementById('exportAllJsonBtn')?.addEventListener('click', async () => {
    const json = await workspaceDb.exportAllAsJson();
    downloadFile(json, 'stylus_workspace_backup.json', 'application/json');
  });

  // Floating Format & Block Pill Dock Clicks (with selection preservation)
  const quickDock = document.getElementById('mobileQuickDock');
  quickDock?.addEventListener('mousedown', (e) => {
    if ((e.target as HTMLElement).closest('button')) {
      e.preventDefault();
    }
  });
  quickDock?.addEventListener('click', (e) => {
    const fmtBtn = (e.target as HTMLElement).closest('[data-inline-fmt]') as HTMLElement | null;
    if (fmtBtn) {
      const cmd = fmtBtn.dataset.inlineFmt;
      if (cmd === 'highlight') {
        document.execCommand('hiliteColor', false, 'rgba(217, 119, 6, 0.28)');
      } else if (cmd === 'code') {
        const sel = window.getSelection();
        const text = sel?.toString() || 'code';
        document.execCommand(
          'insertHTML',
          false,
          `<code class="px-1.5 py-0.5 rounded font-mono text-xs bg-white/10">${text}</code>`
        );
      } else if (cmd) {
        document.execCommand(cmd, false);
      }
      return;
    }

    const btn = (e.target as HTMLElement).closest('[data-quick-type]') as HTMLElement | null;
    if (!btn || !currentPage || !blockEngine) return;
    const type = btn.dataset.quickType as BlockType;
    const lastBlock = currentPage.blocks[currentPage.blocks.length - 1];
    blockEngine.insertBlockBelow(lastBlock?.id || '', type);
  });

  // Cover Customization Handlers
  const handleCoverClick = (btn: HTMLElement) => {
    if (!currentPage) return;
    openCoverPicker(btn, async (gradient) => {
      if (!currentPage) return;
      currentPage.coverColor = gradient || undefined;
      const bannerEl = document.getElementById('pageCoverBanner');
      const iconBtn = document.getElementById('pageIconBtn');
      const addCoverBtn = document.getElementById('addCoverBtn');
      if (bannerEl && iconBtn) {
        updateCoverAndIconPosition(bannerEl, iconBtn, currentPage.coverColor, addCoverBtn);
      }
      await workspaceDb.savePage(currentPage);
    });
  };

  document.getElementById('addCoverBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleCoverClick(e.currentTarget as HTMLElement);
  });

  document.getElementById('changeCoverBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleCoverClick(e.currentTarget as HTMLElement);
  });

  // Emoji Picker Handler
  const iconBtn = document.getElementById('pageIconBtn');
  iconBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!currentPage || !iconBtn) return;
    openEmojiPicker(iconBtn, async (newEmoji) => {
      if (!currentPage) return;
      currentPage.icon = newEmoji || '📄';
      iconBtn.textContent = currentPage.icon;
      await workspaceDb.savePage(currentPage);
      const idx = allPages.findIndex((p) => p.id === currentPage!.id);
      if (idx !== -1) allPages[idx] = currentPage;
      sidebarManager?.update(allPages, currentPage.id);
      searchManager?.updatePages(allPages);
    });
  });

  // Empty Template Cards Handler
  document.getElementById('emptyPageTemplatePicker')?.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement).closest('[data-tpl-card]') as HTMLElement;
    if (!btn) return;
    const tplId = btn.dataset.tplCard;
    if (tplId) {
      await applyTemplateToCurrentPage(tplId);
    }
  });

  document.getElementById('exportWorkspaceZipBtn')?.addEventListener('click', () => {
    exportWorkspaceToZip(allPages);
  });

  const importInput = document.getElementById('importWorkspaceFileInput') as HTMLInputElement;
  importInput?.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const imported = parseImportedJson(text);
        for (const p of imported) {
          await workspaceDb.savePage(p);
          const idx = allPages.findIndex((x) => x.id === p.id);
          if (idx !== -1) allPages[idx] = p;
          else allPages.push(p);
        }
        if (imported[0]) {
          searchManager?.updatePages(allPages);
          blockEngine?.updatePages(allPages);
          loadPageIntoUI(imported[0]);
        }
      } else {
        const fallbackTitle = file.name.replace(/\.[^/.]+$/, '');
        const parsed = parseMarkdownToBlocks(text, fallbackTitle);
        const now = Date.now();
        const newPage: Page = {
          id: 'page_' + Math.random().toString(36).substring(2, 9),
          parentId: null,
          title: parsed.title,
          icon: '📄',
          blocks: parsed.blocks,
          createdAt: now,
          updatedAt: now,
        };
        await workspaceDb.savePage(newPage);
        allPages.push(newPage);
        searchManager?.updatePages(allPages);
        blockEngine?.updatePages(allPages);
        loadPageIntoUI(newPage);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to import file');
    }
    importInput.value = '';
  });

  // Custom Event Listeners
  window.addEventListener('switch-page', ((e: CustomEvent) => {
    const pageId = e.detail?.pageId;
    if (pageId) switchPage(pageId);
  }) as EventListener);

  window.addEventListener('apply-template', (e: Event) => {
    const tplId = (e as CustomEvent).detail?.templateId;
    if (tplId) void applyTemplateToCurrentPage(tplId);
  });

  window.addEventListener('create-from-template', async (e: Event) => {
    const tplId = (e as CustomEvent).detail?.templateId;
    if (!tplId) return;
    const newPage = createPageFromTemplate(tplId, null);
    await workspaceDb.savePage(newPage);
    allPages.push(newPage);
    searchManager?.updatePages(allPages);
    blockEngine?.updatePages(allPages);
    loadPageIntoUI(newPage);
  });

  window.addEventListener('change-font', async (e: Event) => {
    const font = (e as CustomEvent).detail?.font as 'sans' | 'serif' | 'mono';
    if (!font || !currentPage) return;
    currentPage.fontFamily = font;
    const docArticle = document.getElementById('documentArticle');
    if (docArticle) applyPageTypography(docArticle, font);
    await workspaceDb.savePage(currentPage);
  });

  // Page Title Input Auto-Save
  const titleInput = document.getElementById('pageTitleInput');
  titleInput?.addEventListener('input', async () => {
    if (!currentPage) return;
    currentPage.title = titleInput.textContent || 'Untitled';
    const breadcrumb = document.getElementById('breadcrumbCurrentPage');
    if (breadcrumb) breadcrumb.textContent = currentPage.title;
    await workspaceDb.savePage(currentPage);
    const idx = allPages.findIndex((p) => p.id === currentPage!.id);
    if (idx !== -1) allPages[idx] = currentPage;
    sidebarManager?.update(allPages, currentPage.id);
    searchManager?.updatePages(allPages);
    blockEngine?.updatePages(allPages);
    checkEmptyTemplateState();
  });

  function updatePageStats(page: Page | null) {
    if (!page) return;
    const wordsEl = document.getElementById('pageStatWords');
    const readEl = document.getElementById('pageStatRead');
    const blocksEl = document.getElementById('pageStatBlocks');
    const text = (page.blocks || [])
      .map((b) => (b.content || '').replace(/<[^>]*>/g, ' '))
      .join(' ')
      .trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    if (wordsEl) wordsEl.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
    if (readEl) readEl.textContent = `${mins} min read`;
    if (blocksEl) blocksEl.textContent = `${page.blocks.length} ${page.blocks.length === 1 ? 'block' : 'blocks'}`;
    const outlineBox = document.getElementById('appOutlineChips');
    if (outlineBox && !outlineBox.classList.contains('hidden')) {
      renderOutlineChips(page);
    }
  }

  function checkEmptyTemplateState() {
    updatePageStats(currentPage);
    const tplPicker = document.getElementById('emptyPageTemplatePicker');
    if (!tplPicker || !currentPage) return;
    const isBlank =
      currentPage.blocks.length <= 1 &&
      (!currentPage.blocks[0] || (currentPage.blocks[0].type === 'paragraph' && !currentPage.blocks[0].content.trim()));
    tplPicker.classList.toggle('hidden', !isBlank);
  }

  async function applyTemplateToCurrentPage(tplId: string) {
    if (!currentPage) return;
    const tplPage = createPageFromTemplate(tplId, currentPage.parentId);
    currentPage.title = tplPage.title;
    currentPage.icon = tplPage.icon;
    currentPage.coverColor = tplPage.coverColor;
    currentPage.blocks = tplPage.blocks;
    currentPage.updatedAt = Date.now();
    await workspaceDb.savePage(currentPage);
    loadPageIntoUI(currentPage);
  }

  function renderMobilePageStrip(activeIdVal: string | null) {
    const strip = document.getElementById('mobilePageTabsStrip');
    if (!strip) return;
    strip.innerHTML = '';
    allPages
      .filter((p) => !p.isArchived)
      .forEach((p) => {
        const isActive = p.id === activeIdVal;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isActive
          ? 'stylus-mobile-tab stylus-mobile-tab-active'
          : 'stylus-mobile-tab';
        btn.textContent = `${p.icon || '📄'} ${p.title || 'Untitled'}`;
        btn.addEventListener('click', () => {
          if (p.id !== currentPage?.id) switchPage(p.id);
        });
        strip.appendChild(btn);
      });
  }

  function loadPageIntoUI(page: Page) {
    currentPage = page;
    const titleInp = document.getElementById('pageTitleInput');
    const pageIcon = document.getElementById('pageIconBtn');
    const breadcrumb = document.getElementById('breadcrumbCurrentPage');
    const bannerEl = document.getElementById('pageCoverBanner');
    const addCoverBtn = document.getElementById('addCoverBtn');
    const docArticle = document.getElementById('documentArticle');

    if (titleInp) titleInp.textContent = page.title;
    if (pageIcon) pageIcon.textContent = page.icon || '📄';
    if (breadcrumb) breadcrumb.textContent = page.title || 'Untitled';

    if (bannerEl && pageIcon) {
      updateCoverAndIconPosition(bannerEl, pageIcon, page.coverColor, addCoverBtn);
    }

    if (docArticle) {
      applyPageTypography(docArticle, page.fontFamily || 'sans');
    }

    checkEmptyTemplateState();
    blockEngine?.loadPage(page);
    sidebarManager?.update(allPages, page.id);
    renderMobilePageStrip(page.id);
    backlinksManager?.update(page, allPages);
    extras?.refreshTrashBadge();
    extras?.refreshSplitPane();
    syncHistoryUi(blockEngine?.getHistoryStatus() || { canUndo: false, canRedo: false });
    workspaceDb.getSettings().then((s) => {
      s.activePageId = page.id;
      workspaceDb.saveSettings(s);
    });
  }

  async function switchPage(pageId: string) {
    const page = await workspaceDb.getPage(pageId);
    if (!page) return;
    loadPageIntoUI(page);
    document.getElementById('workspaceSidebar')?.classList.add('-translate-x-full');
    document.getElementById('sidebarBackdrop')?.classList.add('hidden');
  }

  async function createNewPage(parentId: string | null = null) {
    const newPage: Page = {
      id: 'page_' + Math.random().toString(36).substring(2, 9),
      parentId: parentId || null,
      title: 'Untitled Page',
      icon: '📄',
      blocks: [{ id: createId(), type: 'paragraph', content: '' }],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await workspaceDb.savePage(newPage);
    allPages.push(newPage);
    searchManager?.updatePages(allPages);
    blockEngine?.updatePages(allPages);
    extras?.refreshTrashBadge();
    loadPageIntoUI(newPage);
  }

  async function deletePage(pageId: string) {
    const target = allPages.find((p) => p.id === pageId);
    if (!target) return;
    target.isArchived = true;
    await workspaceDb.savePage(target);
    searchManager?.updatePages(allPages);
    blockEngine?.updatePages(allPages);
    extras?.refreshTrashBadge();

    if (currentPage?.id === pageId) {
      const next = allPages.find((p) => !p.isArchived) || null;
      if (next) loadPageIntoUI(next);
      else createNewPage(null);
    } else {
      sidebarManager?.update(allPages, currentPage?.id || null);
      renderMobilePageStrip(currentPage?.id || null);
      if (currentPage) backlinksManager?.update(currentPage, allPages);
    }
  }
}
