import '../styles/tokens.css';
import '../styles/shell.css';
import {
  Download,
  Upload,
  Trash2,
  Copy,
  FileText,
  Table2,
  Presentation,
  StickyNote,
  Paperclip,
  Search,
  ExternalLink,
  ChevronLeft,
} from 'lucide';
import { attachMobileNav, escapeHtml, iconSvg, mountShell, registerWebMcpTools, renderXicaeFooter, toast } from '../core/ui';
import {
  db,
  deleteOpfsFile,
  exportWorkspaceBackup,
  formatBytes,
  formatRelTime,
  importWorkspaceBackup,
  listOpfsEntries,
  readOpfsFile,
  triggerDownload,
  uid,
} from '../core/storage';
import type { WorkspaceBackup } from '../core/types';

type FilterKind = 'all' | 'docs' | 'workbooks' | 'decks' | 'notes';

async function init() {
  const shell = await mountShell({ activeApp: 'vault', scrollable: true, customHeader: true });

  const style = document.createElement('style');
  style.textContent = `
    .vt-wrap { width: 100%; max-width: 980px; margin: 0 auto; padding: 28px 20px 80px; display: flex; flex-direction: column; gap: 22px; }
    .vt-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .vt-header-left { display: flex; align-items: center; gap: 14px; }
    .vt-h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: var(--ink-bright); line-height: 1.15; }
    .vt-sub { margin: 2px 0 0; font-size: 12.5px; color: var(--ink-muted); }
    .vt-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .vt-search-box { flex: 1; min-width: 200px; display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-pill-grad); box-shadow: var(--border-rim); }
    .vt-search-box input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; font-size: 12.5px; color: var(--ink); }
    .vt-chips { display: flex; align-items: center; gap: 3px; padding: 4px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-pill-grad); box-shadow: var(--border-rim); }
    .vt-chip { height: 28px; padding: 0 13px; border-radius: 999px; font-size: 12px; font-weight: 500; color: var(--ink-secondary); transition: background var(--t-fast), color var(--t-fast); }
    .vt-chip:hover { color: var(--ink-bright); }
    .vt-chip.is-active { background: var(--bg-pill-hover); color: var(--ink-bright); box-shadow: inset 0 0 0 1px var(--border-strong), var(--border-rim); }
    .vt-table { border: 1px solid var(--border); border-radius: 20px; background: var(--bg-surface-grad); box-shadow: var(--shadow-stack); overflow: hidden; }
    .vt-row { display: grid; grid-template-columns: 1fr 96px 104px auto; align-items: center; gap: 12px; padding: 13px 18px; border-bottom: 1px solid var(--border); transition: background var(--t-fast); }
    .vt-row:last-child { border-bottom: none; }
    .vt-row:hover { background: var(--bg-hover); }
    .vt-row-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .vt-row-main svg { color: var(--ink-bright); flex-shrink: 0; }
    .vt-row-title { font-size: 13.5px; font-weight: 600; color: var(--ink-bright); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .vt-row-tag { font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.06em; color: var(--ink-secondary); text-transform: uppercase; }
    .vt-row-time { font-family: var(--font-mono); font-size: 11px; color: var(--ink-muted); }
    .vt-actions { display: flex; align-items: center; gap: 4px; }
    .vt-sec { font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-muted); display: flex; align-items: center; gap: 6px; padding-left: 4px; margin-top: 6px; }
    @media (max-width: 640px) {
      .vt-row { grid-template-columns: 1fr auto; padding: 12px 14px; }
      .vt-row-tag, .vt-row-time { display: none; }
    }
  `;
  document.head.appendChild(style);

  const main = document.createElement('main');
  main.className = 'vt-wrap';
  main.innerHTML = `
    <header class="vt-header">
      <div class="vt-header-left">
        <a href="/" class="wo-back-btn" aria-label="Back to WebOffice">${iconSvg(ChevronLeft, 16)}</a>
        <div>
          <h1 class="vt-h1">Vault</h1>
          <p class="vt-sub" id="vtCount">Documents &amp; Archive</p>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="wo-btn" id="vtRestoreBtn" style="height:34px;padding:0 14px;">${iconSvg(Upload, 13)}<span>Restore</span></button>
        <button type="button" class="wo-btn wo-btn-primary" id="vtBackupBtn" style="height:34px;padding:0 16px;">${iconSvg(Download, 13)}<span>Backup</span></button>
        <input type="file" id="vtRestoreInput" accept=".json,application/json" class="hidden" />
      </div>
    </header>

    <div class="vt-toolbar">
      <div class="vt-search-box">
        <span style="color:var(--ink-muted);display:flex;">${iconSvg(Search, 14)}</span>
        <input type="text" id="vtSearch" placeholder="Search documents, sheets, and decks…" />
      </div>
      <div class="vt-chips" id="vtChips">
        <button type="button" class="vt-chip is-active" data-f="all">All</button>
        <button type="button" class="vt-chip" data-f="docs">Docs</button>
        <button type="button" class="vt-chip" data-f="workbooks">Sheets</button>
        <button type="button" class="vt-chip" data-f="decks">Slides</button>
      </div>
    </div>

    <div class="vt-table" id="vtList"></div>

    <div id="vtAttachWrap" class="hidden" style="display:flex;flex-direction:column;gap:10px;">
      <div class="vt-sec">${iconSvg(Paperclip, 12)}<span>Attachments</span></div>
      <div class="vt-table" id="vtAttach"></div>
    </div>
  `;
  shell.root.appendChild(main);
  shell.root.appendChild(renderXicaeFooter());
  attachMobileNav(shell.root);

  let filter: FilterKind = 'all';
  let query = '';

  const listEl = main.querySelector<HTMLElement>('#vtList')!;
  const attachWrap = main.querySelector<HTMLElement>('#vtAttachWrap')!;
  const attachEl = main.querySelector<HTMLElement>('#vtAttach')!;
  const countEl = main.querySelector<HTMLElement>('#vtCount')!;

  async function renderAll() {
    const [docs, wbs, decks, notes, files] = await Promise.all([
      db.docs.list(),
      db.workbooks.list(),
      db.decks.list(),
      db.notes.list(),
      listOpfsEntries(),
    ]);

    const total = docs.length + wbs.length + decks.length + notes.length;
    countEl.textContent = total ? `${total} ${total === 1 ? 'document' : 'documents'}` : 'Archive';

    const allItems = [
      ...docs.map((d) => ({ id: d.id, kind: 'docs' as const, label: 'Doc', title: d.title, updatedAt: d.updatedAt, href: `/docs/?id=${encodeURIComponent(d.id)}`, icon: FileText, raw: d })),
      ...wbs.map((w) => ({ id: w.id, kind: 'workbooks' as const, label: 'Sheet', title: w.title, updatedAt: w.updatedAt, href: `/sheets/?id=${encodeURIComponent(w.id)}`, icon: Table2, raw: w })),
      ...decks.map((d) => ({ id: d.id, kind: 'decks' as const, label: 'Deck', title: d.title, updatedAt: d.updatedAt, href: `/slides/?id=${encodeURIComponent(d.id)}`, icon: Presentation, raw: d })),
      ...notes.map((n) => ({ id: n.id, kind: 'notes' as const, label: 'Legacy Note', title: n.title, updatedAt: n.updatedAt, href: `/notes/`, icon: StickyNote, raw: n })),
    ]
      .filter((i) => filter === 'all' || i.kind === filter)
      .filter((i) => !query || i.title.toLowerCase().includes(query))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    listEl.innerHTML = allItems.length
      ? allItems
          .map(
            (item) => `
        <div class="vt-row">
          <a class="vt-row-main" href="${item.href}">
            ${iconSvg(item.icon, 15)}
            <span class="vt-row-title">${escapeHtml(item.title)}</span>
          </a>
          <span class="vt-row-tag">${item.label}</span>
          <span class="vt-row-time">${formatRelTime(item.updatedAt)}</span>
          <div class="vt-actions">
            <a class="wo-icon-btn" href="${item.href}" title="Open">${iconSvg(ExternalLink, 13)}</a>
            <button type="button" class="wo-icon-btn" data-dup="${item.kind}:${item.id}" title="Duplicate">${iconSvg(Copy, 13)}</button>
            <button type="button" class="wo-icon-btn" data-del="${item.kind}:${item.id}" title="Delete">${iconSvg(Trash2, 13)}</button>
          </div>
        </div>`
          )
          .join('')
      : `<div style="padding:38px 20px;text-align:center;color:var(--ink-muted);font-size:13px;">No items found.</div>`;

    listEl.querySelectorAll<HTMLButtonElement>('[data-dup]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [kind, id] = (btn.dataset.dup || '').split(':') as [Exclude<FilterKind, 'all'>, string];
        const orig = allItems.find((x) => x.kind === kind && x.id === id);
        if (!orig) return;
        const copy = { ...orig.raw, id: uid(kind.slice(0, 3)), title: `${orig.title} (Copy)`, updatedAt: Date.now() };
        await (db[kind] as any).save(copy);
        toast('Duplicated', 'ok');
        renderAll();
      });
    });

    listEl.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [kind, id] = (btn.dataset.del || '').split(':') as [Exclude<FilterKind, 'all'>, string];
        await db[kind].delete(id);
        toast('Removed', 'ok');
        renderAll();
      });
    });

    if (files.length) {
      attachWrap.classList.remove('hidden');
      attachEl.innerHTML = files
        .map(
          (f) => `
        <div class="vt-row">
          <div class="vt-row-main">
            ${iconSvg(Paperclip, 14)}
            <span class="vt-row-title mono">${escapeHtml(f.name)}</span>
          </div>
          <span class="vt-row-tag">File</span>
          <span class="vt-row-time">${formatBytes(f.size)}</span>
          <div class="vt-actions">
            <button type="button" class="wo-icon-btn" data-att-dl="${escapeHtml(f.name)}" title="Download">${iconSvg(Download, 13)}</button>
            <button type="button" class="wo-icon-btn" data-att-del="${escapeHtml(f.name)}" title="Delete">${iconSvg(Trash2, 13)}</button>
          </div>
        </div>`
        )
        .join('');
      attachEl.querySelectorAll<HTMLButtonElement>('[data-att-dl]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const f = await readOpfsFile(btn.dataset.attDl || '');
          if (f) triggerDownload(f, f.name);
        });
      });
      attachEl.querySelectorAll<HTMLButtonElement>('[data-att-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await deleteOpfsFile(btn.dataset.attDel || '');
          renderAll();
        });
      });
    } else {
      attachWrap.classList.add('hidden');
    }
  }

  main.querySelector('#vtSearch')?.addEventListener('input', (e) => {
    query = (e.target as HTMLInputElement).value.trim().toLowerCase();
    renderAll();
  });

  main.querySelectorAll<HTMLButtonElement>('#vtChips .vt-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      filter = (chip.dataset.f || 'all') as FilterKind;
      main.querySelectorAll('#vtChips .vt-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
      renderAll();
    });
  });

  main.querySelector('#vtBackupBtn')?.addEventListener('click', async () => {
    const backup = await exportWorkspaceBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `weboffice-backup-${new Date().toISOString().slice(0, 10)}.json`);
    toast('Backup exported', 'ok');
  });

  const rBtn = main.querySelector<HTMLButtonElement>('#vtRestoreBtn')!;
  const rInp = main.querySelector<HTMLInputElement>('#vtRestoreInput')!;
  rBtn.addEventListener('click', () => rInp.click());
  rInp.addEventListener('change', async () => {
    const f = rInp.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as WorkspaceBackup;
      const { count, copies, skipped } = await importWorkspaceBackup(parsed, false);
      toast(`Restored ${count} · ${copies} copies · ${skipped} unchanged`, 'ok');
      renderAll();
    } catch {
      toast('Restore failed. Check the backup and available storage.', 'err');
    } finally {
      rInp.value = '';
    }
  });

  registerWebMcpTools([
    {
      name: 'weboffice_vault_stats',
      description: 'Get workspace document counts.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const [d, w, dk, n] = await Promise.all([
          db.docs.list(),
          db.workbooks.list(),
          db.decks.list(),
          db.notes.list(),
        ]);
        return { docs: d.length, workbooks: w.length, decks: dk.length, notes: n.length };
      },
    },
  ]);

  await renderAll();
}

init();
