import '../styles/tokens.css';
import '../styles/shell.css';
import {
  FileText,
  Table2,
  Presentation,
  FileCheck2,
  StickyNote,
  FolderLock,
  Upload,
  Clock,
  Plus,
} from 'lucide';
import {
  escapeHtml,
  iconSvg,
  mountShell,
  registerWebMcpTools,
  renderXicaeFooter,
  toast,
} from '../core/ui';
import { colLetter, db, formatRelTime, savePendingPdf, uid } from '../core/storage';
import { importDocxToHtml, importOdtToHtml, importPptx, importXlsx, markdownToHtml } from '../core/exporters';
import { parseDelimited } from '../core/formulas';

async function routeUploadedFile(file: File): Promise<void> {
  const name = file.name.toLowerCase();
  const baseTitle = file.name.replace(/\.[^.]+$/, '') || 'Imported File';
  try {
    if (name.endsWith('.docx') || name.endsWith('.odt')) {
      const { html, markdown } = name.endsWith('.odt') ? await importOdtToHtml(file) : await importDocxToHtml(file);
      const doc = await db.docs.save({
        id: uid('doc'),
        title: baseTitle,
        html,
        markdown,
        pageSize: 'a4',
        fontFamily: 'sans',
        comments: [],
        snapshots: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      window.location.href = `/docs/?id=${encodeURIComponent(doc.id)}`;
      return;
    }
    if (name.endsWith('.pptx')) {
      const slides = await importPptx(file);
      const deck = await db.decks.save({
        id: uid('deck'),
        title: baseTitle,
        theme: 'obsidian',
        aspect: '16:9',
        transition: 'fade',
        slides,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      window.location.href = `/slides/?id=${encodeURIComponent(deck.id)}`;
      return;
    }
    if (name.endsWith('.xlsx')) {
      const sheets = await importXlsx(file);
      const wb = await db.workbooks.save({
        id: uid('wb'),
        title: baseTitle,
        activeSheetId: sheets[0].id,
        sheets,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      window.location.href = `/sheets/?id=${encodeURIComponent(wb.id)}`;
      return;
    }
    if (name.endsWith('.csv') || name.endsWith('.tsv')) {
      const text = await file.text();
      const rows = parseDelimited(text, name.endsWith('.tsv') ? '\t' : undefined);
      const cells: Record<string, string> = {};
      rows.forEach((row, r) => row.forEach((val, c) => {
        if (val !== '') cells[`${colLetter(c)}${r + 1}`] = val;
      }));
      const wb = await db.workbooks.save({
        id: uid('wb'),
        title: baseTitle,
        activeSheetId: 'sheet-1',
        sheets: [{
          id: 'sheet-1',
          name: 'Sheet 1',
          rows: Math.max(40, rows.length + 10),
          cols: Math.max(16, (rows[0]?.length || 0) + 4),
          cells,
          styles: {},
          colWidths: {},
          freezeRow: true,
          freezeCol: false,
          rules: [],
        }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      window.location.href = `/sheets/?id=${encodeURIComponent(wb.id)}`;
      return;
    }
    if (name.endsWith('.pdf')) {
      await savePendingPdf(file);
      window.location.href = '/pdf/';
      return;
    }
    if (name.endsWith('.md') || name.endsWith('.txt') || name.endsWith('.rtf')) {
      const text = await file.text();
      const doc = await db.docs.save({
        id: uid('doc'),
        title: baseTitle,
        html: name.endsWith('.md') ? markdownToHtml(text) : `<p>${escapeHtml(text).replace(/\n/g, '<br/>')}</p>`,
        markdown: text,
        pageSize: 'a4',
        fontFamily: 'sans',
        comments: [],
        snapshots: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      window.location.href = `/docs/?id=${encodeURIComponent(doc.id)}`;
      return;
    }
    toast(`Unsupported file: ${file.name}`, 'err');
  } catch (err: any) {
    toast(err?.message || 'Could not open file', 'err');
  }
}

async function init() {
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.docx,.odt,.xlsx,.csv,.tsv,.pptx,.md,.txt,.rtf,.pdf';
  fileInput.className = 'hidden';

  const shell = await mountShell({
    activeApp: 'home',
    scrollable: true,
    pillNav: true,
    primaryActionLabel: 'Open',
    onPrimaryAction: () => fileInput.click(),
    commands: () => [
      { id: 'hub-new-doc', group: 'Create', label: 'New Document', icon: Plus, run: () => { window.location.href = '/docs/'; } },
      { id: 'hub-new-sheet', group: 'Create', label: 'New Spreadsheet', icon: Table2, run: () => { window.location.href = '/sheets/'; } },
      { id: 'hub-new-deck', group: 'Create', label: 'New Presentation', icon: Presentation, run: () => { window.location.href = '/slides/'; } },
      { id: 'hub-open-stylus', group: 'Workspace', label: 'Open Stylus', icon: StickyNote, run: () => { window.location.href = 'https://stylus.xicae.dev/'; } },
      { id: 'hub-open-file', group: 'File', label: 'Open File…', icon: Upload, run: () => fileInput.click() },
    ],
  });
  document.body.appendChild(fileInput);
  registerWebMcpTools();

  const style = document.createElement('style');
  style.textContent = `
    .hub-wrap {
      width: 100%;
      max-width: 1040px;
      margin: 0 auto;
      padding: clamp(44px, 7vh, 76px) 20px clamp(64px, 9vh, 92px);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 42px;
    }
    .hub-hero {
      text-align: center;
      max-width: 640px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .hub-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 28px;
      padding: 0 13px;
      border-radius: 999px;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--ink-secondary);
    }
    .hub-title {
      margin: 0;
      font-size: clamp(2.8rem, 6.2vw, 4.4rem);
      font-weight: 800;
      letter-spacing: -0.045em;
      line-height: 1.02;
      background: linear-gradient(180deg, #ffffff 0%, #a1a1aa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hub-sub {
      margin: 0;
      font-size: 15.5px;
      line-height: 1.55;
      color: var(--ink-secondary);
    }
    .hub-quick-pills {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 4px;
    }
    .hub-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }
    .hub-stack {
      position: relative;
      display: block;
    }
    .hub-stack::before {
      content: '';
      position: absolute;
      inset: 6px 10px -7px 10px;
      border-radius: 22px;
      background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(10,10,12,0.8) 100%);
      border: 1px solid rgba(255,255,255,0.06);
      z-index: 0;
      transition: transform var(--t-med), opacity var(--t-med);
    }
    .hub-card {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      min-height: 184px;
      padding: 24px 24px 22px;
      border-radius: 22px;
      border: 1px solid var(--border);
      background: var(--bg-surface-grad);
      box-shadow: var(--shadow-stack);
      transition: transform var(--t-med), border-color var(--t-med), background var(--t-med);
      text-align: left;
    }
    .hub-stack:hover .hub-card {
      transform: translateY(-3px);
      border-color: var(--border-strong);
      background: linear-gradient(168deg, rgba(36, 36, 42, 0.94) 0%, rgba(14, 14, 17, 0.98) 60%, #050507 100%);
    }
    .hub-stack:hover::before {
      transform: translateY(3px);
    }
    .hub-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 24px;
    }
    .hub-card-ico {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      color: var(--ink-bright);
    }
    .hub-card-badge {
      display: inline-flex;
      align-items: center;
      height: 24px;
      padding: 0 11px;
      border-radius: 999px;
      background: var(--bg-pill-grad);
      border: 1px solid var(--border);
      box-shadow: var(--border-rim);
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.08em;
      color: var(--ink-secondary);
      text-transform: uppercase;
    }
    .hub-stack:hover .hub-card-badge {
      border-color: var(--border-strong);
      color: var(--ink-bright);
    }
    .hub-card-name {
      margin: 0 0 7px;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--ink-bright);
      line-height: 1.2;
    }
    .hub-card-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
      color: var(--ink-secondary);
    }
    .hub-resume {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hub-resume-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px;
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ink-muted);
    }
    .hub-resume-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
      gap: 10px;
    }
    .hub-resume-pill {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 15px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-pill-grad);
      box-shadow: var(--border-rim);
      transition: border-color var(--t-fast), background var(--t-fast);
      min-width: 0;
    }
    .hub-resume-pill:hover {
      border-color: var(--border-strong);
      background: var(--bg-pill-hover);
    }
    .hub-resume-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .hub-resume-left svg {
      color: var(--ink-bright);
      flex-shrink: 0;
    }
    .hub-resume-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink-bright);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hub-resume-meta {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-muted);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hub-drop-overlay {
      position: fixed;
      inset: 0;
      z-index: 300;
      background: rgba(0, 0, 0, 0.86);
      backdrop-filter: blur(14px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .hub-drop-overlay.is-visible { display: flex; }
    .hub-drop-box {
      padding: 40px 56px;
      border-radius: 24px;
      border: 1px dashed var(--border-strong);
      background: var(--bg-surface-grad);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    @media (max-width: 900px) {
      .hub-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) {
      .hub-grid { grid-template-columns: 1fr; }
      .hub-card { min-height: 150px; padding: 20px; }
    }
  `;
  document.head.appendChild(style);

  const main = document.createElement('main');
  main.className = 'hub-wrap';

  const modules = [
    { href: '/docs/', badge: '.DOCX', name: 'Docs', icon: FileText, desc: 'Document writer with full Word fidelity, tables, images, and PDF export', ext: false },
    { href: '/sheets/', badge: '.XLSX', name: 'Sheets', icon: Table2, desc: 'Spreadsheet workspace with formulas, charts, styles, and Excel export', ext: false },
    { href: '/slides/', badge: '.PPTX', name: 'Slides', icon: Presentation, desc: 'Presentation deck studio with shapes, images, speaker notes, and PPTX export', ext: false },
    { href: '/pdf/', badge: '.PDF', name: 'PDF Studio', icon: FileCheck2, desc: 'Visual PDF page workbench to merge, split, rotate, watermark, and sign', ext: false },
    { href: 'https://stylus.xicae.dev/', badge: 'STYLUS ↗', name: 'Stylus', icon: StickyNote, desc: 'Structured notes, blocks, equations, and nested outlines', ext: true },
    { href: '/vault/', badge: 'ARCHIVE', name: 'Vault', icon: FolderLock, desc: 'Unified document archive, search, and portable backups', ext: false },
  ];

  const [docs, workbooks, decks] = await Promise.all([
    db.docs.list(),
    db.workbooks.list(),
    db.decks.list(),
  ]);

  const recent = [
    ...docs.map((d) => ({ icon: FileText, title: d.title, updatedAt: d.updatedAt, href: `/docs/?id=${encodeURIComponent(d.id)}` })),
    ...workbooks.map((w) => ({ icon: Table2, title: w.title, updatedAt: w.updatedAt, href: `/sheets/?id=${encodeURIComponent(w.id)}` })),
    ...decks.map((d) => ({ icon: Presentation, title: d.title, updatedAt: d.updatedAt, href: `/slides/?id=${encodeURIComponent(d.id)}` })),
  ]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 4);

  main.innerHTML = `
    <div class="hub-hero">
      <div class="hub-kicker">Xicae Productivity Suite</div>
      <h1 class="hub-title">WebOffice</h1>
      <p class="hub-sub">Documents, spreadsheets, presentations, and PDFs in one workspace.</p>
      <div class="hub-quick-pills">
        <a href="/docs/" class="wo-btn wo-btn-primary" style="height:36px;padding:0 18px;">New Document</a>
        <a href="/sheets/" class="wo-btn" style="height:36px;padding:0 16px;">New Sheet</a>
        <a href="/slides/" class="wo-btn" style="height:36px;padding:0 16px;">New Deck</a>
        <button type="button" class="wo-btn" id="hubOpenBtn" style="height:36px;padding:0 16px;">${iconSvg(Upload, 13)}<span>Open File</span></button>
      </div>
    </div>

    <section class="hub-grid" aria-label="Workspace modules">
      ${modules
        .map(
          (m) => `
        <a class="hub-stack" href="${m.href}"${m.ext ? ' target="_blank" rel="noopener"' : ''}>
          <div class="hub-card">
            <div class="hub-card-top">
              <span class="hub-card-ico">${iconSvg(m.icon, 16)}</span>
              <span class="hub-card-badge">${m.badge}</span>
            </div>
            <div>
              <h2 class="hub-card-name">${m.name}</h2>
              <p class="hub-card-desc">${m.desc}</p>
            </div>
          </div>
        </a>`
        )
        .join('')}
    </section>

    ${
      recent.length
        ? `<section class="hub-resume" aria-label="Recent items">
            <div class="hub-resume-head">
              <span style="display:inline-flex;align-items:center;gap:6px;">${iconSvg(Clock, 12)} Resume</span>
              <a href="/vault/" style="color:var(--ink-secondary);">View archive &rarr;</a>
            </div>
            <div class="hub-resume-row">
              ${recent
                .map(
                  (r) => `
                <a class="hub-resume-pill" href="${r.href}">
                  <span class="hub-resume-left">
                    ${iconSvg(r.icon, 14)}
                    <span class="hub-resume-title">${escapeHtml(r.title)}</span>
                  </span>
                  <span class="hub-resume-meta">${formatRelTime(r.updatedAt)}</span>
                </a>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }
  `;

  shell.root.appendChild(main);
  shell.root.appendChild(renderXicaeFooter());

  main.querySelector('#hubOpenBtn')?.addEventListener('click', () => fileInput.click());

  const overlay = document.createElement('div');
  overlay.className = 'hub-drop-overlay';
  overlay.innerHTML = `
    <div class="hub-drop-box">
      <span style="color:var(--ink-bright);">${iconSvg(Upload, 28)}</span>
      <div style="font-size:17px;font-weight:700;color:var(--ink-bright);">Drop file to open</div>
      <div style="font-size:12.5px;color:var(--ink-secondary);">.docx, .xlsx, .csv, .md, .txt, .pdf</div>
    </div>
  `;
  document.body.appendChild(overlay);

  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (f) routeUploadedFile(f);
    fileInput.value = '';
  });

  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    dragDepth++;
    overlay.classList.add('is-visible');
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) overlay.classList.remove('is-visible');
  });
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    overlay.classList.remove('is-visible');
    const f = e.dataTransfer?.files?.[0];
    if (f) routeUploadedFile(f);
  });
}

init();
