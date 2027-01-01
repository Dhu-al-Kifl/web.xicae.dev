import {
  FileText,
  Table2,
  Presentation,
  FileCheck2,
  StickyNote,
  FolderLock,
  Search,
  Home,
  Download,
  ChevronLeft,
  createElement,
  type IconNode,
} from 'lucide';
import type { AppId } from './types';
import { db, migrateLegacyStorage } from './storage';

export function iconSvg(node: IconNode, size = 14): string {
  const el = createElement(node);
  el.setAttribute('width', String(size));
  el.setAttribute('height', String(size));
  el.setAttribute('stroke-width', '1.75');
  return el.outerHTML;
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon?: IconNode;
  run: () => void | Promise<void>;
}

const APP_LINKS: Array<{ id: AppId; label: string; href: string; icon: IconNode; external?: boolean }> = [
  { id: 'docs', label: 'Docs', href: '/docs/', icon: FileText },
  { id: 'sheets', label: 'Sheets', href: '/sheets/', icon: Table2 },
  { id: 'slides', label: 'Slides', href: '/slides/', icon: Presentation },
  { id: 'pdf', label: 'PDF', href: '/pdf/', icon: FileCheck2 },
  { id: 'notes', label: 'Stylus', href: 'https://stylus.xicae.dev/', icon: StickyNote, external: true },
  { id: 'vault', label: 'Vault', href: '/vault/', icon: FolderLock },
];

let toastContainer: HTMLElement | null = null;
export function toast(message: string, kind: 'ok' | 'err' | 'info' = 'info'): void {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'wo-toast-stack';
    document.body.appendChild(toastContainer);
  }
  const el = document.createElement('div');
  el.className = `wo-toast ${kind === 'ok' ? 'is-ok' : kind === 'err' ? 'is-err' : ''}`;
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 160ms ease';
    setTimeout(() => el.remove(), 180);
  }, 2400);
}

let activeMenu: HTMLElement | null = null;
export function closeMenus(): void {
  if (activeMenu) {
    activeMenu.remove();
    activeMenu = null;
  }
}

document.addEventListener('click', (e) => {
  if (activeMenu && !activeMenu.contains(e.target as Node)) closeMenus();
});

export interface MenuEntry {
  label?: string;
  heading?: string;
  divider?: boolean;
  hint?: string;
  icon?: IconNode;
  danger?: boolean;
  onClick?: () => void;
}

export function openPopoverMenu(anchor: HTMLElement, entries: MenuEntry[]): void {
  const alreadyOpen = activeMenu?.dataset.anchor === (anchor.id || anchor.textContent || '');
  closeMenus();
  if (alreadyOpen) return;

  const menu = document.createElement('div');
  menu.className = 'wo-menu';
  menu.dataset.anchor = anchor.id || anchor.textContent || '';

  for (const item of entries) {
    if (item.divider) {
      const d = document.createElement('div');
      d.className = 'wo-menu-divider';
      menu.appendChild(d);
      continue;
    }
    if (item.heading) {
      const h = document.createElement('div');
      h.className = 'wo-menu-label';
      h.textContent = item.heading;
      menu.appendChild(h);
      continue;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wo-menu-item';
    if (item.danger) btn.style.color = '#fda4af';
    btn.innerHTML = `<span class="wo-menu-item-left">${item.icon ? iconSvg(item.icon, 13) : ''}<span>${escapeHtml(item.label || '')}</span></span>${item.hint ? `<span class="wo-kbd">${escapeHtml(item.hint)}</span>` : ''}`;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeMenus();
      item.onClick?.();
    });
    menu.appendChild(btn);
  }

  document.body.appendChild(menu);
  const rect = anchor.getBoundingClientRect();
  const mw = menu.offsetWidth;
  const left = Math.max(8, Math.min(window.innerWidth - mw - 8, rect.right - mw));
  const top = Math.min(window.innerHeight - menu.offsetHeight - 8, rect.bottom + 6);
  menu.style.left = `${left}px`;
  menu.style.top = `${Math.max(8, top)}px`;
  activeMenu = menu;
}

export function registerWebMcpTools(extraTools: any[] = [], extraResources: any[] = []): void {
  const win = window as unknown as Record<string, any>;
  const baseTools = [
    {
      name: 'weboffice_list_apps',
      description: 'List WebOffice modules and saved documents.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const [docs, workbooks, decks, notes] = await Promise.all([
          db.docs.list(),
          db.workbooks.list(),
          db.decks.list(),
          db.notes.list(),
        ]);
        return {
          apps: ['/docs/', '/sheets/', '/slides/', '/pdf/', '/notes/', '/vault/'],
          counts: { docs: docs.length, workbooks: workbooks.length, decks: decks.length, notes: notes.length },
          documents: docs.slice(0, 20).map((d) => ({ id: d.id, title: d.title, updatedAt: d.updatedAt })),
        };
      },
    },
    {
      name: 'weboffice_open_app',
      description: 'Navigate to a WebOffice module.',
      inputSchema: {
        type: 'object',
        required: ['app'],
        properties: { app: { type: 'string', enum: ['docs', 'sheets', 'slides', 'pdf', 'notes', 'vault'] } },
      },
      execute: (args: Record<string, unknown>) => {
        const app = String(args.app || 'docs');
        if (!['docs', 'sheets', 'slides', 'pdf', 'notes', 'vault'].includes(app)) {
          return { ok: false, error: 'Invalid app' };
        }
        window.location.href = `/${app}/`;
        return { ok: true, navigatingTo: `/${app}/` };
      },
    },
    ...extraTools,
  ];
  const baseResources = [
    {
      uri: 'xicae://weboffice/docs',
      name: 'WebOffice Documents',
      description: 'Workspace documents.',
      mimeType: 'application/json',
      read: async () => JSON.stringify(await db.docs.list(), null, 2),
    },
    ...extraResources,
  ];

  if (win.__XICAE_MCP__?.registerSiteTools) {
    win.__XICAE_MCP__.registerSiteTools(baseTools);
  } else {
    win.__XICAE_PENDING_SITE_TOOLS__ = [...(win.__XICAE_PENDING_SITE_TOOLS__ || []), ...baseTools];
  }
  if (win.__XICAE_MCP__?.registerSiteResources) {
    win.__XICAE_MCP__.registerSiteResources(baseResources);
  } else {
    win.__XICAE_PENDING_SITE_RESOURCES__ = [...(win.__XICAE_PENDING_SITE_RESOURCES__ || []), ...baseResources];
  }
}

export function renderXicaeFooter(): HTMLElement {
  const footer = document.createElement('footer');
  footer.className = 'xicae-footer';
  footer.innerHTML = `
    <div class="xicae-footer-inner">
      <div class="xicae-footer-grid">
        <div>
          <a href="/" class="xicae-footer-brand">
            <img src="/favicon.svg" alt="Xicae" width="24" height="24" />
            <span>XICAE</span>
          </a>
          <p class="xicae-footer-motto">In the name of Allah, the Most Gracious, the Most Merciful.</p>
        </div>
        <div class="xicae-footer-col">
          <h4>Platforms</h4>
          <ul>
            <li><a href="https://xicae.com" target="_blank" rel="noopener">xicae.com &rarr;</a></li>
            <li><a href="https://xicae.org" target="_blank" rel="noopener">xicae.org &rarr;</a></li>
            <li><a href="https://xicae.dev" target="_blank" rel="noopener">xicae.dev &rarr;</a></li>
          </ul>
        </div>
        <div class="xicae-footer-col">
          <h4>Company</h4>
          <ul>
            <li><a href="https://xicae.com/about" target="_blank" rel="noopener">About Us</a></li>
            <li><a href="mailto:care@xicae.com">care@xicae.com</a></li>
          </ul>
        </div>
        <div class="xicae-footer-col">
          <h4>Legal</h4>
          <ul>
            <li><a href="https://xicae.com/privacy" target="_blank" rel="noopener">Privacy Policy</a></li>
            <li><a href="https://xicae.com/terms" target="_blank" rel="noopener">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div class="xicae-footer-bottom">
        <span>&copy; 2026 Xicae. All rights reserved.</span>
        <span>Thanks For your time</span>
      </div>
    </div>
  `;
  return footer;
}

export interface ShellOptions {
  activeApp: AppId;
  title?: string;
  subtitle?: string;
  editableTitle?: boolean;
  onTitleChange?: (newTitle: string) => void;
  exportMenu?: () => MenuEntry[];
  commands?: () => CommandItem[];
  scrollable?: boolean;
  pillNav?: boolean;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  customHeader?: boolean;
}

export interface ShellHandles {
  root: HTMLElement;
  topbarRight: HTMLElement;
  titleInput: HTMLInputElement | null;
  setSaveState: (state: 'saved' | 'saving' | 'error', label?: string) => void;
  openCommandPalette: () => void;
}

export async function mountShell(opts: ShellOptions): Promise<ShellHandles> {
  await migrateLegacyStorage();
  const root = document.createElement('div');
  root.className = opts.scrollable ? 'wo-app-scroll' : 'wo-app';
  document.body.innerHTML = '';
  document.body.appendChild(root);

  const openCommandPalette = () => {
    const existing = document.querySelector('.wo-modal-backdrop[data-kind="cmd"]');
    if (existing) {
      existing.remove();
      return;
    }
    const navCommands: CommandItem[] = APP_LINKS.map((a) => ({
      id: `nav-${a.id}`,
      group: 'Workspace',
      label: `Open ${a.label}`,
      icon: a.icon,
      run: () => {
        window.location.href = a.href;
      },
    }));
    navCommands.unshift({
      id: 'nav-home',
      group: 'Workspace',
      label: 'WebOffice Hub',
      icon: Home,
      run: () => {
        window.location.href = '/';
      },
    });
    const allItems = [...(opts.commands?.() || []), ...navCommands];

    const backdrop = document.createElement('div');
    backdrop.className = 'wo-modal-backdrop';
    backdrop.dataset.kind = 'cmd';
    backdrop.innerHTML = `
      <div class="wo-modal" role="dialog" aria-label="Command palette">
        <div class="wo-cmd-input-row">
          ${iconSvg(Search, 16)}
          <input class="wo-cmd-input" id="woCmdInput" type="text" placeholder="Search commands, templates, or apps..." autocomplete="off" />
          <span class="wo-kbd">Esc</span>
        </div>
        <div class="wo-cmd-list" id="woCmdList"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector<HTMLInputElement>('#woCmdInput')!;
    const list = backdrop.querySelector<HTMLElement>('#woCmdList')!;
    let filtered = allItems;
    let selected = 0;

    const render = () => {
      list.innerHTML = filtered.length
        ? filtered
            .slice(0, 40)
            .map(
              (c, i) => `
          <button type="button" class="wo-cmd-row ${i === selected ? 'is-selected' : ''}" data-idx="${i}">
            <span class="wo-cmd-row-main">
              ${c.icon ? iconSvg(c.icon, 14) : ''}
              <span>
                <span style="display:block;font-size:12.5px;font-weight:500;">${escapeHtml(c.label)}</span>
                <span class="wo-cmd-row-sub">${escapeHtml(c.group)}</span>
              </span>
            </span>
            ${c.hint ? `<span class="wo-kbd">${escapeHtml(c.hint)}</span>` : ''}
          </button>`
            )
            .join('')
        : `<div style="padding:22px;text-align:center;color:var(--ink-muted);font-size:12.5px;">No matching commands</div>`;

      list.querySelectorAll<HTMLButtonElement>('.wo-cmd-row').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = filtered[Number(btn.dataset.idx)];
          backdrop.remove();
          item?.run();
        });
      });
    };

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? allItems.filter((c) => `${c.label} ${c.group} ${c.hint || ''}`.toLowerCase().includes(q))
        : allItems;
      selected = 0;
      render();
    });

    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        backdrop.remove();
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        selected = Math.min(filtered.length - 1, selected + 1);
        render();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        selected = Math.max(0, selected - 1);
        render();
      } else if (ev.key === 'Enter' && filtered[selected]) {
        ev.preventDefault();
        const item = filtered[selected];
        backdrop.remove();
        item.run();
      }
    });

    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) backdrop.remove();
    });

    render();
    setTimeout(() => input.focus(), 10);
  };

  let headerRightEl: HTMLElement = document.createElement('div');
  let titleInput: HTMLInputElement | null = null;
  let setSaveState: (state: 'saved' | 'saving' | 'error', label?: string) => void = () => {};

  if (opts.pillNav) {
    const wrap = document.createElement('div');
    wrap.className = 'wo-pill-nav-wrap';
    wrap.innerHTML = `
      <header class="wo-pill-nav">
        <a href="/" class="wo-pill-brand">
          <span class="wo-pill-brand-mark">${iconSvg(FileText, 14)}</span>
          <span><strong>weboffice</strong><span class="dim">.xicae</span></span>
        </a>
        <nav class="wo-pill-links" aria-label="Suite">
          ${APP_LINKS.map((a) => `<a href="${a.href}"${a.external ? ' target="_blank" rel="noopener"' : ''} class="wo-pill-link ${opts.activeApp === a.id ? 'is-active' : ''}">${a.label}</a>`).join('')}
        </nav>
        <div class="wo-pill-actions" id="woTopbarRight">
          <button type="button" class="wo-icon-btn" id="woCmdBtn" title="Search (Ctrl+K)" aria-label="Command palette" style="border-radius:50%;">${iconSvg(Search, 14)}</button>
          <button type="button" class="wo-btn wo-btn-primary" id="woPrimaryCta">${escapeHtml(opts.primaryActionLabel || 'Open')}</button>
        </div>
      </header>
    `;
    root.appendChild(wrap);
    headerRightEl = wrap.querySelector<HTMLElement>('#woTopbarRight')!;
    wrap.querySelector('#woCmdBtn')?.addEventListener('click', openCommandPalette);
    wrap.querySelector('#woPrimaryCta')?.addEventListener('click', () => {
      if (opts.onPrimaryAction) opts.onPrimaryAction();
      else window.location.href = '/docs/';
    });
  } else if (!opts.customHeader) {
    const topbar = document.createElement('header');
    topbar.className = 'wo-topbar';
    const moduleLabel = APP_LINKS.find((a) => a.id === opts.activeApp)?.label || '';

    topbar.innerHTML = `
      <div class="wo-topbar-left">
        <a href="/" class="wo-back-btn" title="Back to WebOffice" aria-label="Back to WebOffice">${iconSvg(ChevronLeft, 16)}</a>
        ${
          opts.editableTitle
            ? `<input id="woDocTitle" class="wo-doc-title" type="text" value="${escapeHtml(opts.title || 'Untitled')}" aria-label="Document title" />
               ${moduleLabel ? `<span class="wo-module-badge">${escapeHtml(moduleLabel)}</span>` : ''}`
            : `<div style="min-width:0;">
                 <div style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:var(--ink-bright);line-height:1.15;">${escapeHtml(opts.title || 'WebOffice')}</div>
                 ${opts.subtitle ? `<div style="font-size:11.5px;color:var(--ink-muted);line-height:1.2;">${escapeHtml(opts.subtitle)}</div>` : ''}
               </div>`
        }
      </div>
      <div class="wo-topbar-right" id="woTopbarRight">
        ${
          opts.editableTitle
            ? `<span class="wo-save-pill" id="woSavePill"><span class="wo-save-dot"></span><span class="wo-save-text" id="woSaveText">Saved</span></span>`
            : ''
        }
        <button type="button" class="wo-cmd-trigger" id="woCmdBtn" title="Command Palette (Ctrl+K)">
          ${iconSvg(Search, 12)}
          <span class="wo-kbd">⌘K</span>
        </button>
        ${
          opts.exportMenu
            ? `<button type="button" class="wo-btn wo-btn-primary" id="woExportBtn">${iconSvg(Download, 13)}<span>Export</span></button>`
            : ''
        }
      </div>
    `;
    root.appendChild(topbar);
    headerRightEl = topbar.querySelector<HTMLElement>('#woTopbarRight')!;
    titleInput = topbar.querySelector<HTMLInputElement>('#woDocTitle');
    if (titleInput && opts.onTitleChange) {
      titleInput.addEventListener('input', () => opts.onTitleChange?.(titleInput!.value));
    }
    const exportBtn = topbar.querySelector<HTMLButtonElement>('#woExportBtn');
    if (exportBtn && opts.exportMenu) {
      exportBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPopoverMenu(exportBtn, opts.exportMenu!());
      });
    }
    topbar.querySelector('#woCmdBtn')?.addEventListener('click', openCommandPalette);
    setSaveState = (state, label) => {
      const pill = topbar.querySelector<HTMLElement>('#woSavePill');
      const txt = topbar.querySelector<HTMLElement>('#woSaveText');
      if (!pill || !txt) return;
      pill.classList.remove('is-saving', 'is-error');
      if (state === 'saving') pill.classList.add('is-saving');
      if (state === 'error') pill.classList.add('is-error');
      txt.textContent = label || (state === 'saving' ? 'Saving...' : state === 'error' ? 'Error' : 'Saved');
    };
  }

  window.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      openCommandPalette();
    } else if (ev.key === 'Escape') {
      closeMenus();
    }
  });

  return {
    root,
    topbarRight: headerRightEl,
    titleInput,
    setSaveState,
    openCommandPalette,
  };
}

export function attachMobileNav(_root: HTMLElement): void {
  // Removed intentionally: maximize screen height on smartphones without a bottom bar
}
