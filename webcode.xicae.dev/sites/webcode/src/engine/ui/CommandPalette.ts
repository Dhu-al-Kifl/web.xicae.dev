import { vfs } from '../state/vfs';
import { workbenchStore } from '../state/workbenchStore';
import { getLanguageById } from '../../data/languages';
import { getFileIcon } from './utils';
import { SoundManager } from './SoundManager';
import { FileSystemAccessManager } from './FileSystemAccess';
import { HistoryManager } from './HistoryManager';
import { DocumentOutlineExtractor } from '../editor/outline';
import { escapeHtml } from './historyDiff';

export function setupCommandPalette() {
  const backdrop = document.getElementById('command-palette-backdrop');
  const modal = document.getElementById('command-palette-modal');
  const input = document.getElementById('palette-search-input') as HTMLInputElement;
  const results = document.getElementById('palette-results-list');
  const triggerBtn = document.getElementById('topbar-command-palette-btn');
  const statusLangPicker = document.getElementById('status-lang-label');
  let isOpen = false;

  const openPalette = (initialText = '') => {
    if (isOpen) return;
    isOpen = true;
    SoundManager.playPop();
    backdrop?.classList.remove('hidden');

    if (backdrop) backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
    if (modal) {
      modal.animate(
        [
          { opacity: 0, transform: 'translateY(8px) scale(0.96)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
    }

    if (input) {
      input.value = initialText;
      input.focus();
      renderPaletteResults(initialText);
    }
  };

  const closePalette = () => {
    if (!isOpen) return;
    isOpen = false;

    if (modal) {
      modal.animate(
        [
          { opacity: 1, transform: 'translateY(0) scale(1)' },
          { opacity: 0, transform: 'translateY(5px) scale(0.96)' },
        ],
        { duration: 110, easing: 'ease-in', fill: 'forwards' }
      );
    }
    if (backdrop) {
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
        backdrop.classList.add('hidden');
      });
    }

    if (input) input.value = '';
  };

  triggerBtn?.addEventListener('click', () => openPalette(''));
  window.addEventListener('webcode:open-palette', (e: any) => openPalette(e.detail?.query || ''));
  document.getElementById('menu-open-palette')?.addEventListener('click', () => openPalette(''));
  statusLangPicker?.addEventListener('click', () => openPalette('> Switch Language: '));

  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closePalette();
  });

  const wbEl = document.getElementById('desktop-workbench');
  const projId = wbEl?.dataset.project || 'webcode';
  const isUniversalIde = !projId || projId === 'webcode' || projId === 'default';

  const commands = [
    { id: 'cmd_run', title: 'Run', shortcut: '⌘↵', tag: 'RUN', action: () => window.dispatchEvent(new CustomEvent('webcode:run-code')) },
    { id: 'cmd_new_proj', title: 'New project', shortcut: '', tag: 'PROJ', action: () => window.dispatchEvent(new CustomEvent('webcode:prompt-new-project')) },
    { id: 'cmd_open_folder', title: 'Link folder', shortcut: '⌘O', tag: 'FS', action: () => FileSystemAccessManager.openLocalFolder() },
    { id: 'cmd_sync_folder', title: 'Sync folder', shortcut: '⌘S', tag: 'FS', action: () => FileSystemAccessManager.syncToLinkedFolder() },
    { id: 'cmd_history', title: 'File history', shortcut: '⌘H', tag: 'HIST', action: () => HistoryManager.openHistoryModal() },
    { id: 'cmd_symbols', title: 'Go to Symbol in File', shortcut: '@', tag: 'SYM', action: () => openPalette('@') },
    { id: 'cmd_search', title: 'Search Text Across Files', shortcut: '?', tag: 'FIND', action: () => openPalette('?') },
    { id: 'cmd_format', title: 'Format Code', shortcut: '⌥⇧F', tag: 'FMT', action: () => document.dispatchEvent(new CustomEvent('webcode:format-document')) },
    { id: 'cmd_new', title: 'New File', shortcut: '⌘N', tag: 'FILE', action: () => window.dispatchEvent(new CustomEvent('webcode:prompt-new-file')) },
    { id: 'cmd_folder', title: 'New Folder', shortcut: '', tag: 'DIR', action: () => window.dispatchEvent(new CustomEvent('webcode:prompt-new-folder')) },
    { id: 'cmd_zip', title: 'Export Project .ZIP', shortcut: '', tag: 'ZIP', action: () => document.getElementById('desktop-export-btn')?.click() },
    { id: 'cmd_share', title: 'Share Code URL', shortcut: '', tag: 'URL', action: () => document.getElementById('desktop-share-btn')?.click() },
    { id: 'cmd_sidebar', title: 'Files', shortcut: '⌘B', tag: 'UI', action: () => workbenchStore.toggleTool('explorer') },
    { id: 'cmd_terminal', title: 'Console', shortcut: '⌘J', tag: 'UI', action: () => workbenchStore.toggleTool('terminal') },
    { id: 'cmd_preview', title: 'Open Live Preview', shortcut: '', tag: 'UI', action: () => workbenchStore.openTool('terminal', 'preview') },
    { id: 'cmd_customize', title: 'Editor settings', shortcut: '', tag: 'UI', action: () => workbenchStore.openTool('settings', 'customize') },
    ...(isUniversalIde ? [
      { id: 'lang_js', title: 'Open JavaScript (app.js)', shortcut: '', tag: 'JS', action: () => switchToLanguage('javascript', 'app.js') },
      { id: 'lang_ts', title: 'Open TypeScript (main.ts)', shortcut: '', tag: 'TS', action: () => switchToLanguage('typescript', 'main.ts') },
      { id: 'lang_py', title: 'Open Python (main.py)', shortcut: '', tag: 'PY', action: () => switchToLanguage('python', 'main.py') },
      { id: 'lang_html', title: 'Open Web App (index.html)', shortcut: '', tag: 'HTML', action: () => switchToLanguage('html', 'index.html') },
      { id: 'lang_cpp', title: 'Open C++ (main.cpp)', shortcut: '', tag: 'C++', action: () => switchToLanguage('cpp', 'main.cpp') },
      { id: 'lang_go', title: 'Open Go (main.go)', shortcut: '', tag: 'GO', action: () => switchToLanguage('go', 'main.go') },
      { id: 'lang_rust', title: 'Open Rust (main.rs)', shortcut: '', tag: 'RS', action: () => switchToLanguage('rust', 'main.rs') },
      { id: 'lang_sql', title: 'Open SQLite (query.sql)', shortcut: '', tag: 'SQL', action: () => switchToLanguage('sqlite', 'query.sql') }
    ] : []),
    { id: 'cmd_reset', title: 'Reset Workspace', shortcut: '', tag: 'RST', action: () => document.getElementById('settings-reset-btn')?.click() }
  ];

  async function switchToLanguage(langId: string, filename: string) {
    const allFiles = vfs.getFiles();
    let match = allFiles.find(f => f.name === filename || f.languageId === langId);
    if (!match) {
      const langConfig = getLanguageById(langId);
      match = (await vfs.createFile(filename, langId, langConfig.defaultCode)) ?? undefined;
    }
    if (match) {
      vfs.setActiveFile(match.id);
      window.dispatchEvent(new CustomEvent('webcode:tab-switch', { detail: { fileId: match.id, filename: match.name } }));
    }
    if (langId === 'html' || langId === 'markdown') {
      workbenchStore.openTool('terminal', 'preview');
    }
  }

  function renderPaletteResults(query: string) {
    if (!results) return;
    results.innerHTML = '';
    const q = query.trim().toLowerCase();

    if (q.startsWith('?')) {
      const term = q.slice(1).trim();
      const files = vfs.getUserFiles();
      const matches: { fileId: string; fileName: string; line: number; preview: string }[] = [];
      if (term) {
        for (const f of files) {
          const lines = (f.content || '').split('\n');
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].toLowerCase().includes(term)) {
              matches.push({ fileId: f.id, fileName: f.name, line: i + 1, preview: lines[i].trim().slice(0, 90) });
              if (matches.length >= 40) break;
            }
          }
          if (matches.length >= 40) break;
        }
      }
      if (!term) {
        results.innerHTML = `<div class="p-4 text-xs text-zinc-500 text-center font-mono">Search across files</div>`;
        return;
      }
      if (matches.length === 0) {
        results.innerHTML = `<div class="p-4 text-xs text-zinc-500 text-center font-mono">No matches for "${escapeHtml(term)}"</div>`;
        return;
      }
      matches.forEach((m) => {
        const item = document.createElement('div');
        item.className = 'palette-item px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-200 hover:text-white cursor-pointer flex items-center justify-between gap-2 transition-colors';
        item.innerHTML = `
          <div class="flex flex-col min-w-0">
            <span class="font-mono text-[11px] text-emerald-400 truncate">/${escapeHtml(m.fileName)}:${m.line}</span>
            <span class="font-mono text-[11px] text-zinc-400 truncate">${escapeHtml(m.preview)}</span>
          </div>
          <span class="text-[10px] font-mono text-zinc-500 shrink-0">OPEN</span>
        `;
        item.onclick = () => {
          closePalette();
          vfs.setActiveFile(m.fileId);
          window.dispatchEvent(new CustomEvent('webcode:tab-switch', { detail: { fileId: m.fileId, filename: m.fileName } }));
        };
        results.appendChild(item);
      });
      return;
    }

    if (q.startsWith('@')) {
      const symQ = q.slice(1).trim().toLowerCase();
      const active = vfs.getActiveFile();
      if (!active) {
        results.innerHTML = `<div class="p-4 text-xs text-zinc-500 text-center font-mono">No active file open</div>`;
        return;
      }
      const symbols = DocumentOutlineExtractor.extractSymbols(active.content, active.languageId);
      const filtered = symbols.filter(s => s.name.toLowerCase().includes(symQ));
      if (filtered.length === 0) {
        results.innerHTML = `<div class="p-4 text-xs text-zinc-500 text-center font-mono">No matching symbols</div>`;
        return;
      }

      const header = document.createElement('div');
      header.className = 'px-3 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center justify-between';
      header.innerHTML = `<span>Symbols in /${escapeHtml(active.name)}</span><span>${filtered.length}</span>`;
      results.appendChild(header);

      filtered.forEach(s => {
        const item = document.createElement('div');
        item.className = 'palette-item px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-200 hover:text-white cursor-pointer flex items-center justify-between transition-colors';
        item.innerHTML = `
          <div class="flex items-center gap-2 truncate">
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-emerald-400 font-mono">SYM</span>
            <span class="font-medium font-mono text-xs truncate">${escapeHtml(s.name)}</span>
            ${s.detail ? `<span class="text-[11px] text-zinc-500 truncate">${escapeHtml(s.detail)}</span>` : ''}
          </div>
          <span class="text-[10px] font-mono text-zinc-500">:${s.line}</span>
        `;
        item.onclick = () => {
          closePalette();
          window.dispatchEvent(new CustomEvent('webcode:goto-line', { detail: { line: s.line } }));
        };
        results.appendChild(item);
      });
      return;
    }

    if (q.startsWith('>')) {
      const cmdQ = q.slice(1).trim();
      const filtered = commands.filter(c => c.title.toLowerCase().includes(cmdQ));
      filtered.forEach((cmd) => {
        const item = document.createElement('div');
        item.className = 'palette-item px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-200 hover:text-white cursor-pointer flex items-center justify-between transition-colors';
        item.innerHTML = `
          <div class="flex items-center gap-2.5">
            <span class="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-zinc-400">${escapeHtml(cmd.tag)}</span>
            <span class="font-medium text-xs">${escapeHtml(cmd.title)}</span>
          </div>
          ${cmd.shortcut ? `<kbd class="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-zinc-400">${escapeHtml(cmd.shortcut)}</kbd>` : ''}
        `;
        item.onclick = () => {
          closePalette();
          cmd.action();
        };
        results.appendChild(item);
      });
      return;
    }

    const allFiles = vfs.getUserFiles();
    const matchingFiles = allFiles.filter(f => f.name.toLowerCase().includes(q));

    if (matchingFiles.length > 0) {
      const header = document.createElement('div');
      header.className = 'px-3 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center justify-between';
      header.innerHTML = `<span>Files</span><span>${matchingFiles.length}</span>`;
      results.appendChild(header);

      matchingFiles.forEach(file => {
        const item = document.createElement('div');
        item.className = 'palette-item px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-200 hover:text-white cursor-pointer flex items-center justify-between transition-colors';
        const icon = getFileIcon(file.name);
        item.innerHTML = `
          <div class="flex items-center gap-2 font-mono text-xs truncate">
            <span>${icon}</span>
            <span class="truncate">/${escapeHtml(file.name)}</span>
          </div>
          <span class="text-[10px] text-zinc-500 font-mono shrink-0">${escapeHtml(file.languageId)}</span>
        `;
        item.onclick = () => {
          closePalette();
          vfs.setActiveFile(file.id);
          window.dispatchEvent(new CustomEvent('webcode:tab-switch', { detail: { fileId: file.id, filename: file.name } }));
        };
        results.appendChild(item);
      });
    }

    const matchingCmds = commands.filter(c => c.title.toLowerCase().includes(q)).slice(0, matchingFiles.length > 2 ? 4 : 7);
    if (matchingCmds.length > 0) {
      const header = document.createElement('div');
      header.className = 'px-3 py-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-2';
      header.textContent = 'Commands';
      results.appendChild(header);

      matchingCmds.forEach(cmd => {
        const item = document.createElement('div');
        item.className = 'palette-item px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-200 hover:text-white cursor-pointer flex items-center justify-between transition-colors';
        item.innerHTML = `
          <div class="flex items-center gap-2.5">
            <span class="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-zinc-400">${escapeHtml(cmd.tag)}</span>
            <span class="font-medium text-xs">${escapeHtml(cmd.title)}</span>
          </div>
          ${cmd.shortcut ? `<kbd class="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-zinc-400">${escapeHtml(cmd.shortcut)}</kbd>` : ''}
        `;
        item.onclick = () => {
          closePalette();
          cmd.action();
        };
        results.appendChild(item);
      });
    }
  }

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const first = results?.querySelector('.palette-item') as HTMLElement | null;
      first?.click();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const first = results?.querySelector('.palette-item') as HTMLElement | null;
      first?.click();
    }
  });

  input?.addEventListener('input', (e) => {
    renderPaletteResults((e.target as HTMLInputElement).value);
  });
}
