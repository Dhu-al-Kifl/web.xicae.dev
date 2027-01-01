const escapeHtml = (v: unknown): string => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
import type { Block } from '../../types/workspace';
import katex from 'katex';
import { renderDatabaseBlock } from './database/databaseBlock';
import { renderDiagramSvg } from './diagramRenderer';

export function compressImageToWebp(file: File, maxDim = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result || ''));
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL('image/webp', 0.82);
        resolve(out || String(reader.result || ''));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function createQuickDeleteButton(blockId: string, label = 'Delete block'): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'block-inline-del px-2 py-0.5 rounded-md font-mono text-[11px] hover:bg-white/10 transition-colors shrink-0';
  btn.style.color = '#f87171';
  btn.title = label;
  btn.ariaLabel = label;
  btn.textContent = '×';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    btn.dispatchEvent(new CustomEvent('block-delete', { bubbles: true, detail: { blockId } }));
  });
  return btn;
}

export function renderBlockElement(block: Block, index: number): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'block-wrapper group relative flex items-start gap-1 py-0.5 rounded-lg transition-colors';
  wrapper.dataset.blockId = block.id;
  wrapper.dataset.blockType = block.type;

  // 1. Left Gutter Handle (Drag handle & quick add; visible on hover or keyboard/tap focus)
  const gutter = document.createElement('div');
  gutter.className = 'gutter-handle opacity-35 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-center gap-0.5 select-none pt-1 shrink-0 -ml-2 sm:-ml-8 pr-1 text-ink-muted hover:text-ink-primary dark:hover:text-white cursor-grab';
  gutter.innerHTML = `
    <button type="button" class="quick-add-btn w-5 h-5 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-xs" title="Add block below" aria-label="Add block below">+</button>
    <button type="button" draggable="true" class="drag-menu-btn w-5 h-5 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[10px]" title="Drag to reorder or delete" aria-label="Block menu">⋮⋮</button>
  `;
  wrapper.appendChild(gutter);

  // 2. Block Specific Content Rendering
  const contentEl = createBlockContentElement(block, index);
  wrapper.appendChild(contentEl);

  return wrapper;
}

function createBlockContentElement(block: Block, index: number): HTMLElement {
  const container = document.createElement('div');
  container.className = 'w-full flex items-start gap-2 min-w-0';

  switch (block.type) {
    case 'heading_1': {
      const h1 = document.createElement('h1');
      h1.className = 'block-content flex-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary dark:text-white outline-none mt-4 mb-1 min-h-[1.5em]';
      h1.contentEditable = 'true';
      h1.innerHTML = block.content || '';
      h1.dataset.placeholder = 'Heading 1';
      container.appendChild(h1);
      break;
    }

    case 'heading_2': {
      const h2 = document.createElement('h2');
      h2.className = 'block-content flex-1 text-xl sm:text-2xl font-bold tracking-tight text-ink-primary dark:text-white outline-none mt-3 mb-1 min-h-[1.4em]';
      h2.contentEditable = 'true';
      h2.innerHTML = block.content || '';
      h2.dataset.placeholder = 'Heading 2';
      container.appendChild(h2);
      break;
    }

    case 'heading_3': {
      const h3 = document.createElement('h3');
      h3.className = 'block-content flex-1 text-lg sm:text-xl font-semibold text-ink-primary dark:text-white outline-none mt-2 mb-0.5 min-h-[1.3em]';
      h3.contentEditable = 'true';
      h3.innerHTML = block.content || '';
      h3.dataset.placeholder = 'Heading 3';
      container.appendChild(h3);
      break;
    }

    case 'todo': {
      const isChecked = !!block.properties?.checked;
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = isChecked;
      checkbox.className = 'todo-checkbox mt-1.5 w-4 h-4 rounded text-ruby-core cursor-pointer accent-ruby-core';

      const text = document.createElement('div');
      text.className = `block-content flex-1 text-sm outline-none min-h-[1.5em] text-ink-primary dark:text-gray-200 ${isChecked ? 'line-through text-ink-muted dark:text-gray-400' : ''}`;
      text.contentEditable = 'true';
      text.innerHTML = block.content || '';
      text.dataset.placeholder = 'To-do item';

      checkbox.addEventListener('change', () => {
        const checked = checkbox.checked;
        if (!block.properties) block.properties = {};
        block.properties.checked = checked;

        text.classList.toggle('line-through', checked);
        text.classList.toggle('text-ink-muted', checked);
        text.classList.toggle('dark:text-gray-400', checked);

        checkbox.dispatchEvent(
          new CustomEvent('block-update', {
            bubbles: true,
            detail: { blockId: block.id, properties: { checked } },
          })
        );
      });

      container.appendChild(checkbox);
      container.appendChild(text);
      break;
    }

    case 'bullet_list': {
      const bullet = document.createElement('span');
      bullet.className = 'bullet-disc select-none text-ink-secondary dark:text-gray-400 text-lg leading-5 px-1 shrink-0';
      bullet.innerHTML = '&bull;';

      const text = document.createElement('div');
      text.className = 'block-content flex-1 text-sm text-ink-primary dark:text-gray-200 outline-none min-h-[1.5em]';
      text.contentEditable = 'true';
      text.innerHTML = block.content || '';
      text.dataset.placeholder = 'List item';

      container.appendChild(bullet);
      container.appendChild(text);
      break;
    }

    case 'numbered_list': {
      const num = document.createElement('span');
      num.className = 'number-idx select-none font-mono text-xs text-ink-secondary dark:text-gray-400 pt-0.5 w-5 shrink-0';
      num.textContent = `${index + 1}.`;

      const text = document.createElement('div');
      text.className = 'block-content flex-1 text-sm text-ink-primary dark:text-gray-200 outline-none min-h-[1.5em]';
      text.contentEditable = 'true';
      text.innerHTML = block.content || '';
      text.dataset.placeholder = 'Numbered item';

      container.appendChild(num);
      container.appendChild(text);
      break;
    }

    case 'quote': {
      const bar = document.createElement('div');
      bar.className = 'w-1 self-stretch bg-ruby-core/70 rounded-full shrink-0 mr-1';

      const quote = document.createElement('div');
      quote.className = 'block-content flex-1 text-sm italic text-ink-primary dark:text-gray-200 outline-none pl-2 min-h-[1.5em]';
      quote.contentEditable = 'true';
      quote.innerHTML = block.content || '';
      quote.dataset.placeholder = 'Empty quote';

      container.appendChild(bar);
      container.appendChild(quote);
      break;
    }

    case 'callout': {
      const box = document.createElement('div');
      box.className = 'w-full p-3 sm:p-4 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] flex items-start gap-3';
      const icon = document.createElement('span');
      icon.className = 'callout-icon text-lg select-none shrink-0 pt-0.5';
      icon.textContent = block.properties?.icon || '💡';

      const text = document.createElement('div');
      text.className = 'block-content flex-1 text-sm text-ink-primary dark:text-gray-200 outline-none min-h-[1.5em]';
      text.contentEditable = 'true';
      text.innerHTML = block.content || '';
      text.dataset.placeholder = 'Type your callout note...';

      box.appendChild(icon);
      box.appendChild(text);
      container.appendChild(box);
      break;
    }

    case 'code': {
      const codeWrapper = document.createElement('div');
      codeWrapper.className = 'w-full rounded-xl border border-black/10 dark:border-white/10 bg-[#16171d] text-gray-200 font-mono text-xs overflow-hidden my-1 shadow-sm';

      const bar = document.createElement('div');
      bar.className = 'flex items-center justify-between px-3 py-1.5 bg-[#121316] border-b border-white/5 select-none text-[11px] text-gray-400';
      bar.innerHTML = `
        <span>${escapeHtml(block.properties?.language || 'code')}</span>
        <div class="flex items-center gap-2">
          <button type="button" class="copy-code-btn hover:text-white transition-colors">Copy</button>
        </div>
      `;
      bar.querySelector('div')?.appendChild(createQuickDeleteButton(block.id));

      const pre = document.createElement('pre');
      pre.className = 'block-content p-3 overflow-x-auto outline-none min-h-[2.5em] font-mono leading-relaxed';
      pre.contentEditable = 'true';
      pre.textContent = block.content || '';

      const copyBtn = bar.querySelector('.copy-code-btn');
      copyBtn?.addEventListener('click', () => {
        if (!navigator.clipboard) { if (copyBtn) copyBtn.textContent = 'Copy failed'; setTimeout(() => { if (copyBtn) copyBtn.textContent = 'Copy'; }, 1500); return; }
        navigator.clipboard.writeText(pre.textContent || '').then(() => {
          if (copyBtn) copyBtn.textContent = 'Copied!';
          setTimeout(() => { if (copyBtn) copyBtn.textContent = 'Copy'; }, 1500);
        }).catch(() => {
          if (copyBtn) copyBtn.textContent = 'Copy failed';
          setTimeout(() => { if (copyBtn) copyBtn.textContent = 'Copy'; }, 1500);
        });
      });

      codeWrapper.appendChild(bar);
      codeWrapper.appendChild(pre);
      container.appendChild(codeWrapper);
      break;
    }

    case 'math': {
      const mathBox = document.createElement('div');
      mathBox.className = 'w-full p-3 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.01] dark:bg-white/[0.02] my-1 flex flex-col gap-2';

      const mathHeader = document.createElement('div');
      mathHeader.className = 'flex items-center justify-between text-[11px] font-mono';
      mathHeader.style.color = 'var(--stylus-ink-muted)';
      mathHeader.innerHTML = '<span>LaTeX</span>';
      mathHeader.appendChild(createQuickDeleteButton(block.id));
      mathBox.appendChild(mathHeader);

      const rendered = document.createElement('div');
      rendered.className = 'math-rendered text-center py-2 overflow-x-auto select-none';
      const rawText = block.content || 'E = mc^2';
      try {
        katex.render(rawText, rendered, { displayMode: true, throwOnError: false });
      } catch {
        rendered.textContent = rawText;
      }

      const rawInput = document.createElement('div');
      rawInput.className = 'block-content font-mono text-xs text-ink-secondary dark:text-gray-400 p-2 rounded-lg bg-black/5 dark:bg-white/5 outline-none';
      rawInput.contentEditable = 'true';
      rawInput.textContent = rawText;

      rawInput.addEventListener('input', () => {
        try {
          katex.render(rawInput.textContent || '', rendered, { displayMode: true, throwOnError: false });
        } catch {}
      });

      mathBox.appendChild(rendered);
      mathBox.appendChild(rawInput);
      container.appendChild(mathBox);
      break;
    }

    case 'diagram': {
      const box = document.createElement('div');
      box.className = 'w-full p-3 rounded-xl border my-1 flex flex-col gap-2';
      box.style.cssText = 'background: #09090b; border-color: rgba(235, 227, 213, 0.12);';

      const topBar = document.createElement('div');
      topBar.className = 'flex items-center justify-between text-[11px] font-mono';
      topBar.style.color = 'var(--stylus-ink-muted)';
      topBar.innerHTML = '<span>Flow Diagram</span>';
      topBar.appendChild(createQuickDeleteButton(block.id));

      const preview = document.createElement('div');
      preview.className = 'w-full overflow-x-auto py-1';
      const src = block.content || 'Draft -> Review -> Ship';
      preview.innerHTML = renderDiagramSvg(src);

      const editor = document.createElement('div');
      editor.className = 'block-content font-mono text-xs p-2 rounded-lg outline-none whitespace-pre-wrap';
      editor.style.cssText = 'background: #111114; color: var(--stylus-ink-secondary); border: 1px solid rgba(235, 227, 213, 0.08);';
      editor.contentEditable = 'true';
      editor.textContent = src;
      editor.addEventListener('input', () => {
        preview.innerHTML = renderDiagramSvg(editor.textContent || '');
      });

      box.appendChild(topBar);
      box.appendChild(preview);
      box.appendChild(editor);
      container.appendChild(box);
      break;
    }

    case 'image': {
      const box = document.createElement('div');
      box.className = 'w-full p-3 rounded-xl border my-1 flex flex-col gap-2.5';
      box.style.cssText = 'background: #09090b; border-color: rgba(235, 227, 213, 0.12);';

      const topBar = document.createElement('div');
      topBar.className = 'flex items-center justify-between text-[11px] font-mono';
      topBar.style.color = 'var(--stylus-ink-muted)';
      const leftCtrl = document.createElement('div');
      leftCtrl.className = 'flex items-center gap-2';
      const labelEl = document.createElement('span');
      labelEl.textContent = 'Image';
      const pickLabel = document.createElement('label');
      pickLabel.className = 'px-2 py-0.5 rounded-md cursor-pointer hover:bg-white/10 transition-colors';
      pickLabel.style.cssText = 'background: #141418; color: var(--stylus-ink); border: 1px solid rgba(235,227,213,0.12);';
      pickLabel.textContent = block.properties?.imageData ? 'Replace' : 'Choose Image';
      const fileInp = document.createElement('input');
      fileInp.type = 'file';
      fileInp.accept = 'image/*';
      fileInp.className = 'hidden';
      pickLabel.appendChild(fileInp);
      leftCtrl.appendChild(labelEl);
      leftCtrl.appendChild(pickLabel);
      topBar.appendChild(leftCtrl);
      topBar.appendChild(createQuickDeleteButton(block.id));
      box.appendChild(topBar);

      const previewHost = document.createElement('div');
      previewHost.className = 'w-full flex justify-center';
      if (block.properties?.imageData) {
        const img = document.createElement('img');
        img.src = block.properties.imageData;
        img.alt = block.properties?.caption || 'Embedded image';
        img.className = 'max-h-96 w-auto rounded-lg object-contain';
        previewHost.appendChild(img);
      } else {
        const empty = document.createElement('div');
        empty.className = 'w-full py-6 text-center text-xs font-mono rounded-lg border border-dashed';
        empty.style.cssText = 'border-color: rgba(235,227,213,0.16); color: var(--stylus-ink-muted);';
        empty.textContent = 'Choose an image file or paste from clipboard';
        previewHost.appendChild(empty);
      }

      fileInp.addEventListener('change', async () => {
        const f = fileInp.files?.[0];
        if (!f) return;
        const dataUrl = await compressImageToWebp(f);
        if (!block.properties) block.properties = {};
        block.properties.imageData = dataUrl;
        box.dispatchEvent(new CustomEvent('block-update', { bubbles: true, detail: { blockId: block.id, properties: { imageData: dataUrl } } }));
        previewHost.innerHTML = '';
        const img = document.createElement('img');
        img.src = dataUrl;
        img.alt = block.properties?.caption || 'Embedded image';
        img.className = 'max-h-96 w-auto rounded-lg object-contain';
        previewHost.appendChild(img);
        pickLabel.childNodes[0].textContent = 'Replace';
      });

      const caption = document.createElement('div');
      caption.className = 'block-content text-xs font-mono outline-none text-center';
      caption.style.color = 'var(--stylus-ink-secondary)';
      caption.contentEditable = 'true';
      caption.dataset.placeholder = 'Optional image caption...';
      caption.textContent = block.properties?.caption || block.content || '';
      caption.addEventListener('input', () => {
        if (!block.properties) block.properties = {};
        block.properties.caption = caption.textContent || '';
      });

      box.appendChild(previewHost);
      box.appendChild(caption);
      container.appendChild(box);
      break;
    }

    case 'table': {
      const tableWrapper = document.createElement('div');
      tableWrapper.className = 'table-block w-full overflow-x-auto my-2 border border-black/10 dark:border-white/10 rounded-xl';
      const tbl = document.createElement('table');
      tbl.className = 'w-full text-xs border-collapse text-left';
      const data: string[][] = block.properties?.tableData || [['Column 1', 'Column 2'], ['Value 1', 'Value 2']];

      const tbody = document.createElement('tbody');
      data.forEach((row: string[], rIdx: number) => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-black/10 dark:border-white/10 hover:bg-black/[0.01]';
        row.forEach((cell: string, cIdx: number) => {
          const td = document.createElement('td');
          td.className = 'p-2.5 border-r border-black/10 dark:border-white/10 outline-none min-w-[100px]';
          td.contentEditable = 'true';
          td.textContent = cell;
          td.addEventListener('input', () => {
            if (!block.properties) block.properties = {};
            if (!block.properties.tableData) block.properties.tableData = data;
            block.properties.tableData[rIdx][cIdx] = td.textContent || '';
            td.dispatchEvent(
              new CustomEvent('block-update', {
                bubbles: true,
                detail: { blockId: block.id, properties: { tableData: block.properties.tableData } },
              })
            );
          });
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tableWrapper.appendChild(tbl);
      container.appendChild(tableWrapper);
      break;
    }

    case 'database': {
      const dbEl = renderDatabaseBlock(block);
      container.appendChild(dbEl);
      break;
    }

    case 'divider': {
      const hr = document.createElement('hr');
      hr.className = 'w-full my-4 border-t border-black/10 dark:border-white/10';
      container.appendChild(hr);
      break;
    }

    case 'toggle': {
      const details = document.createElement('details');
      details.className = 'toggle-block group my-1.5 pl-2 border-l-2 border-black/10 dark:border-white/10 w-full';
      if (!block.properties?.collapsed) {
        details.open = true;
      }
      details.addEventListener('toggle', () => {
        if (!block.properties) block.properties = {};
        block.properties.collapsed = !details.open;
        details.dispatchEvent(
          new CustomEvent('block-update', {
            bubbles: true,
            detail: { blockId: block.id, properties: { collapsed: !details.open } },
          })
        );
      });

      const summary = document.createElement('summary');
      summary.className = 'cursor-pointer font-medium select-none outline-none text-sm text-ink-primary dark:text-gray-200 py-0.5 list-none flex items-center gap-1.5';

      const arrow = document.createElement('span');
      arrow.className = 'toggle-arrow text-[10px] text-ink-muted transition-transform group-open:rotate-90 inline-block w-3 text-center';
      arrow.textContent = '▶';

      const title = document.createElement('span');
      title.className = 'block-content flex-1 outline-none text-sm text-ink-primary dark:text-gray-200 min-h-[1.4em]';
      title.contentEditable = 'true';
      title.innerHTML = block.content || '';
      title.dataset.placeholder = 'Toggle heading...';

      title.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      summary.appendChild(arrow);
      summary.appendChild(title);
      details.appendChild(summary);

      const body = document.createElement('div');
      body.className = 'toggle-content pl-4 pt-1 pb-0.5 text-sm text-ink-secondary dark:text-gray-300 outline-none min-h-[1.5em]';
      body.contentEditable = 'true';
      body.innerHTML = (block.properties as any)?.body || '';
      body.dataset.placeholder = 'Collapsible content...';

      body.addEventListener('input', () => {
        if (!block.properties) block.properties = {};
        (block.properties as any).body = body.innerHTML;
        body.dispatchEvent(
          new CustomEvent('block-update', {
            bubbles: true,
            detail: { blockId: block.id, properties: { body: body.innerHTML } },
          })
        );
      });

      details.appendChild(body);
      container.appendChild(details);
      break;
    }

    default: {
      // Standard Paragraph
      const p = document.createElement('div');
      p.className = 'block-content flex-1 text-sm text-ink-primary dark:text-gray-200 outline-none leading-relaxed min-h-[1.5em]';
      p.contentEditable = 'true';
      p.innerHTML = block.content || '';
      p.dataset.placeholder = "Type '/' for commands or start writing...";
      container.appendChild(p);
      break;
    }
  }

  return container;
}
