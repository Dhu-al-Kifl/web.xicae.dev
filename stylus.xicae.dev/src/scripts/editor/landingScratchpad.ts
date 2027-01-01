import { createId } from '../storage/defaultData';
import type { Block, BlockType } from '../../types/workspace';
import katex from 'katex';

export interface LandingDraft {
  title: string;
  blocks: Block[];
  updatedAt: number;
}

const STORAGE_KEY = 'stylus_landing_draft';

export function getLandingDraft(): LandingDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveLandingDraft(draft: LandingDraft): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {}
}

export function clearLandingDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function initLandingScratchpad(container: HTMLElement): void {
  const existing = getLandingDraft();
  const titleEl = container.querySelector('#scratchpadTitle') as HTMLElement;
  const blocksContainer = container.querySelector('#scratchpadBlocks') as HTMLElement;
  const canvasEl = container.querySelector('#landingScratchpadCanvas') as HTMLElement | null;
  const statsBadge = container.querySelector('#scStatsBadge') as HTMLElement | null;
  if (!blocksContainer) return;

  if (titleEl) {
    titleEl.textContent = existing?.title || 'Quick Note';
  }

  let currentBlocks: Block[] = existing?.blocks?.length
    ? [...existing.blocks]
    : [
        {
          id: createId(),
          type: 'paragraph',
          content: 'Write notes, checklists, code snippets, or LaTeX math directly on the canvas.',
        },
        {
          id: createId(),
          type: 'todo',
          content: 'Switch Paper texture (Dots, Ruled, Grid) or Typography (Sans, Serif, Mono)',
          properties: { checked: true },
        },
        {
          id: createId(),
          type: 'math',
          content: '\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}',
        },
        {
          id: createId(),
          type: 'todo',
          content: 'Export directly to Markdown (.md) or open Workspace for multi-page notes',
          properties: { checked: false },
        },
      ];

  let activeBlockEl: HTMLElement | null = null;
  const undoStack: { title: string; blocks: Block[] }[] = [];
  const redoStack: { title: string; blocks: Block[] }[] = [];
  let typingCheckpointTimer: any = null;

  const cloneBlocks = (b: Block[]): Block[] => JSON.parse(JSON.stringify(b));
  const undoBtn = container.querySelector('#scUndoBtn') as HTMLButtonElement | null;
  const redoBtn = container.querySelector('#scRedoBtn') as HTMLButtonElement | null;

  const syncHistoryBtns = () => {
    if (undoBtn) {
      undoBtn.classList.toggle('opacity-40', undoStack.length === 0);
      undoBtn.disabled = undoStack.length === 0;
    }
    if (redoBtn) {
      redoBtn.classList.toggle('opacity-40', redoStack.length === 0);
      redoBtn.disabled = redoStack.length === 0;
    }
  };

  const pushHistory = () => {
    undoStack.push({ title: titleEl?.textContent || 'Quick Note', blocks: cloneBlocks(currentBlocks) });
    if (undoStack.length > 35) undoStack.shift();
    redoStack.length = 0;
    syncHistoryBtns();
  };

  const performUndo = () => {
    const prev = undoStack.pop();
    if (!prev) return;
    redoStack.push({ title: titleEl?.textContent || 'Quick Note', blocks: cloneBlocks(currentBlocks) });
    currentBlocks = cloneBlocks(prev.blocks);
    if (titleEl) titleEl.textContent = prev.title;
    persist();
    renderBlocks();
    syncHistoryBtns();
  };

  const performRedo = () => {
    const next = redoStack.pop();
    if (!next) return;
    undoStack.push({ title: titleEl?.textContent || 'Quick Note', blocks: cloneBlocks(currentBlocks) });
    currentBlocks = cloneBlocks(next.blocks);
    if (titleEl) titleEl.textContent = next.title;
    persist();
    renderBlocks();
    syncHistoryBtns();
  };

  undoBtn?.addEventListener('click', performUndo);
  redoBtn?.addEventListener('click', performRedo);

  const toMarkdown = (): string => {
    const title = titleEl?.textContent?.trim() || 'Quick Note';
    const lines = currentBlocks.map((b) => {
      const plain = (b.content || '').replace(/<[^>]*>/g, '');
      if (b.type === 'heading_2') return `## ${plain}`;
      if (b.type === 'todo') return `- [${b.properties?.checked ? 'x' : ' '}] ${plain}`;
      if (b.type === 'bullet_list') return `- ${plain}`;
      if (b.type === 'quote') return `> ${plain}`;
      if (b.type === 'code') return `\`\`\`\n${plain}\n\`\`\``;
      if (b.type === 'math') return `$$\n${plain}\n$$`;
      return plain;
    });
    return `# ${title}\n\n${lines.join('\n')}\n`;
  };

  const updateStats = () => {
    if (!statsBadge) return;
    const text = currentBlocks
      .map((b) => (b.content || '').replace(/<[^>]*>/g, ' '))
      .join(' ')
      .trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    statsBadge.textContent = `${words} words • ${currentBlocks.length} blocks`;
  };

  const persist = () => {
    saveLandingDraft({
      title: titleEl?.textContent?.trim() || 'Quick Note',
      blocks: currentBlocks,
      updatedAt: Date.now(),
    });
    updateStats();
  };

  const focusBlockAt = (idx: number) => {
    const rows = blocksContainer.querySelectorAll('[data-sc-editable="true"]');
    const target = rows[idx] as HTMLElement | undefined;
    if (!target) return;
    target.focus();
    const range = document.createRange();
    range.selectNodeContents(target);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const renderBlocks = () => {
    blocksContainer.innerHTML = '';
    const removeBlockAt = (index: number) => {
      pushHistory();
      if (currentBlocks.length <= 1) {
        currentBlocks[0] = { id: createId(), type: 'paragraph', content: '' };
      } else {
        currentBlocks.splice(index, 1);
      }
      persist();
      renderBlocks();
      focusBlockAt(Math.max(0, index - 1));
    };

    const makeDelBtn = (index: number) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Delete block';
      btn.ariaLabel = 'Delete block';
      btn.className = 'w-6 h-6 rounded-md font-mono text-xs opacity-50 hover:opacity-100 hover:bg-white/10 shrink-0 flex items-center justify-center transition-opacity';
      btn.style.color = '#f87171';
      btn.textContent = '×';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeBlockAt(index);
      });
      return btn;
    };

    currentBlocks.forEach((block, idx) => {
      const row = document.createElement('div');
      row.className = 'group flex items-start gap-2.5 py-1 text-sm leading-relaxed';

      if (block.type === 'math') {
        row.className = 'my-2 p-3 rounded-xl border flex flex-col gap-2 relative';
        row.style.background = 'var(--stylus-surface)';
        row.style.borderColor = 'var(--stylus-border)';

        const topRight = document.createElement('div');
        topRight.style.cssText = 'display: flex; justify-content: flex-end; width: 100%;';
        topRight.appendChild(makeDelBtn(idx));
        row.appendChild(topRight);

        const rendered = document.createElement('div');
        rendered.className = 'overflow-x-auto py-1 text-center cursor-pointer';
        try {
          rendered.innerHTML = katex.renderToString(block.content || 'E = mc^2', {
            displayMode: true,
            throwOnError: false,
          });
        } catch {
          rendered.textContent = block.content;
        }

        const texInput = document.createElement('input');
        texInput.type = 'text';
        texInput.value = block.content || '';
        texInput.placeholder = 'LaTeX expression...';
        texInput.className = 'hidden w-full bg-transparent font-mono text-xs outline-none border-t pt-2';
        texInput.style.color = 'var(--stylus-ink-secondary)';
        texInput.style.borderColor = 'var(--stylus-border)';

        rendered.addEventListener('click', () => {
          texInput.classList.toggle('hidden');
          if (!texInput.classList.contains('hidden')) texInput.focus();
        });
        texInput.addEventListener('input', () => {
          block.content = texInput.value;
          try {
            rendered.innerHTML = katex.renderToString(block.content || ' ', {
              displayMode: true,
              throwOnError: false,
            });
          } catch {}
          persist();
        });

        row.appendChild(rendered);
        row.appendChild(texInput);
        blocksContainer.appendChild(row);
        return;
      }

      const editable = document.createElement('div');
      editable.setAttribute('data-sc-editable', 'true');
      editable.contentEditable = 'true';
      editable.innerHTML = block.content || '';
      editable.style.color = 'var(--stylus-ink)';

      if (block.type === 'heading_2') {
        editable.className = 'flex-1 outline-none text-lg sm:text-xl font-bold tracking-tight min-h-[1.4em] pt-2';
      } else if (block.type === 'quote') {
        row.className = 'flex items-start gap-2.5 py-2 pl-3.5 my-1 text-sm italic border-l-2 rounded-r-lg';
        row.style.borderColor = 'var(--stylus-accent)';
        row.style.background = 'var(--stylus-accent-faint)';
        editable.className = 'flex-1 outline-none min-h-[1.4em]';
      } else if (block.type === 'code') {
        row.className = 'my-1.5 p-3 rounded-xl font-mono text-xs border';
        row.style.background = 'var(--stylus-surface)';
        row.style.borderColor = 'var(--stylus-border)';
        editable.className = 'w-full outline-none whitespace-pre-wrap min-h-[1.5em]';
        editable.spellcheck = false;
      } else if (block.type === 'bullet_list') {
        const dot = document.createElement('span');
        dot.className = 'mt-0.5 select-none font-bold';
        dot.style.color = 'var(--stylus-accent)';
        dot.textContent = '•';
        row.appendChild(dot);
        editable.className = 'flex-1 outline-none min-h-[1.4em]';
      } else if (block.type === 'todo') {
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = !!block.properties?.checked;
        chk.className = 'w-4 h-4 mt-1 rounded cursor-pointer accent-amber-600 shrink-0';
        editable.className = `flex-1 outline-none min-h-[1.4em] ${chk.checked ? 'line-through opacity-60' : ''}`;
        chk.addEventListener('change', () => {
          if (!block.properties) block.properties = {};
          block.properties.checked = chk.checked;
          editable.classList.toggle('line-through', chk.checked);
          editable.classList.toggle('opacity-60', chk.checked);
          persist();
        });
        row.appendChild(chk);
      } else {
        editable.className = 'flex-1 outline-none min-h-[1.4em]';
      }

      editable.addEventListener('focus', () => {
        activeBlockEl = editable;
      });
      editable.addEventListener('input', () => {
        if (!typingCheckpointTimer) pushHistory();
        clearTimeout(typingCheckpointTimer);
        typingCheckpointTimer = setTimeout(() => { typingCheckpointTimer = null; }, 900);
        block.content = editable.innerHTML;
        persist();
      });
      editable.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) performRedo();
          else performUndo();
          return;
        }
        if (e.key === 'Enter' && block.type !== 'code' && !e.shiftKey) {
          e.preventDefault();
          pushHistory();
          const nextType: BlockType =
            block.type === 'todo' || block.type === 'bullet_list' ? block.type : 'paragraph';
          currentBlocks.splice(idx + 1, 0, {
            id: createId(),
            type: nextType,
            content: '',
            properties: nextType === 'todo' ? { checked: false } : undefined,
          });
          persist();
          renderBlocks();
          focusBlockAt(idx + 1);
        } else if (
          e.key === 'Backspace' &&
          currentBlocks.length > 1 &&
          (editable.textContent || '') === ''
        ) {
          e.preventDefault();
          pushHistory();
          currentBlocks.splice(idx, 1);
          persist();
          renderBlocks();
          focusBlockAt(Math.max(0, idx - 1));
        }
      });

      row.appendChild(editable);
      row.appendChild(makeDelBtn(idx));
      blocksContainer.appendChild(row);
    });
    updateStats();
  };

  // Prevent mousedown from stealing text selection
  container.querySelectorAll('.sc-tool-btn, .sc-add-btn').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
  });

  // Inline formatting commands
  container.querySelectorAll('.sc-tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = (btn as HTMLElement).dataset.scCmd;
      if (!cmd) return;
      if (!activeBlockEl) focusBlockAt(0);
      else activeBlockEl.focus();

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
      } else {
        document.execCommand(cmd, false);
      }
      persist();
    });
  });

  // Add block commands
  container.querySelectorAll('.sc-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      pushHistory();
      const type = ((btn as HTMLElement).dataset.scAdd as BlockType) || 'paragraph';
      currentBlocks.push({
        id: createId(),
        type,
        content: type === 'code' ? '// snippet' : type === 'math' ? 'a^2 + b^2 = c^2' : '',
        properties: type === 'todo' ? { checked: false } : undefined,
      });
      persist();
      renderBlocks();
      focusBlockAt(currentBlocks.length - 1);
    });
  });

  // Paper surface cycle (Pure -> Dots -> Ruled -> Grid)
  const gridModes = [
    { cls: '', label: 'Pure' },
    { cls: 'canvas-bg-dots', label: 'Dots' },
    { cls: 'canvas-bg-ruled', label: 'Ruled' },
    { cls: 'canvas-bg-grid', label: 'Grid' },
  ];
  let gridIdx = 0;
  const gridBtn = container.querySelector('#scGridCycleBtn');
  gridBtn?.addEventListener('click', () => {
    if (!canvasEl) return;
    gridModes.forEach((m) => m.cls && canvasEl.classList.remove(m.cls));
    gridIdx = (gridIdx + 1) % gridModes.length;
    if (gridModes[gridIdx].cls) canvasEl.classList.add(gridModes[gridIdx].cls);
    gridBtn.textContent = gridModes[gridIdx].label;
  });

  // Typography cycle (Sans -> Serif -> Mono)
  const fonts = [
    { cls: 'font-sans', label: 'Sans' },
    { cls: 'font-serif', label: 'Serif' },
    { cls: 'font-mono', label: 'Mono' },
  ];
  let fontIdx = 0;
  const fontBtn = container.querySelector('#scFontCycleBtn');
  fontBtn?.addEventListener('click', () => {
    if (!canvasEl) return;
    fonts.forEach((f) => canvasEl.classList.remove(f.cls));
    fontIdx = (fontIdx + 1) % fonts.length;
    canvasEl.classList.add(fonts[fontIdx].cls);
    fontBtn.textContent = fonts[fontIdx].label;
  });

  // Copy Markdown
  const copyBtn = container.querySelector('#scCopyBtn');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(toMarkdown());
      copyBtn.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1400);
    } catch {}
  });

  // Download .md
  container.querySelector('#scDownloadMdBtn')?.addEventListener('click', () => {
    const title = (titleEl?.textContent?.trim() || 'quick_note').toLowerCase().replace(/\s+/g, '_');
    const blob = new Blob([toMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });

  // Clear scratchpad
  container.querySelector('#scClearBtn')?.addEventListener('click', () => {
    pushHistory();
    if (titleEl) titleEl.textContent = 'Quick Note';
    currentBlocks = [{ id: createId(), type: 'paragraph', content: '' }];
    persist();
    renderBlocks();
    focusBlockAt(0);
  });

  titleEl?.addEventListener('input', persist);
  syncHistoryBtns();
  renderBlocks();
}
