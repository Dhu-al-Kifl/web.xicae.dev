import '../styles/tokens.css';
import '../styles/shell.css';
import {
  Plus,
  Trash2,
  Copy,
  Play,
  ArrowUp,
  ArrowDown,
  PanelRight,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  Printer,
  Upload,
  LayoutGrid,
  FolderOpen,
} from 'lucide';
import { attachMobileNav, escapeHtml, iconSvg, mountShell, registerWebMcpTools, toast } from '../core/ui';
import { db, formatRelTime, safeFilename, triggerDownload, uid } from '../core/storage';
import { exportDeckHtml, exportPptx, importPptx } from '../core/exporters';
import type { DeckRecord, SlideElement, SlideItem, SlideLayout, SlideTheme, SlideTransition } from '../core/types';

const THEME_MAP: Record<SlideTheme, { label: string; bg: string; fg: string; accent: string; muted: string; border: string }> = {
  obsidian: { label: 'Obsidian Chrome', bg: '#050507', fg: '#ffffff', accent: '#e4e4e7', muted: '#a1a1aa', border: 'rgba(255,255,255,0.10)' },
  gold: { label: 'Carbon Matte', bg: '#0a0a0c', fg: '#fafafa', accent: '#d4d4d8', muted: '#a1a1aa', border: 'rgba(255,255,255,0.14)' },
  minimal: { label: 'Pure Black', bg: '#000000', fg: '#ffffff', accent: '#ffffff', muted: '#71717a', border: 'rgba(255,255,255,0.12)' },
  ivory: { label: 'Daylight Paper', bg: '#f8fafc', fg: '#09090b', accent: '#18181b', muted: '#52525b', border: 'rgba(0,0,0,0.10)' },
  slate: { label: 'Midnight Slate', bg: '#090d16', fg: '#f0f6fc', accent: '#38bdf8', muted: '#8b949e', border: 'rgba(56,189,248,0.18)' },
  crimson: { label: 'Crimson Noir', bg: '#090507', fg: '#fff1f2', accent: '#fb7185', muted: '#a1a1aa', border: 'rgba(251,113,133,0.18)' },
};

function isLightColor(hex: string): boolean {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(clean)) return false;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.55;
}

function renderElements(s: SlideItem, accent: string, _fg: string, editable: boolean): string {
  if (!s.elements?.length) return '';
  return s.elements
    .map((el) => {
      const bg = el.kind === 'badge' ? (el.color || accent) : 'rgba(20,20,24,0.9)';
      const col = el.kind === 'badge' ? (isLightColor(bg) ? '#09090b' : '#ffffff') : '#f4f4f6';
      const bdr = el.kind === 'callout' ? `border:1.5px solid ${el.color || accent};` : 'border:1px solid rgba(255,255,255,0.18);';
      const pad = el.kind === 'badge' ? '4px 10px' : '8px 12px';
      const rad = el.kind === 'badge' ? '999px' : '10px';
      const dragCss = editable ? 'cursor:grab;user-select:none;' : 'pointer-events:none;';
      return `<div data-el-id="${escapeHtml(el.id)}" style="position:absolute;left:${el.x}%;top:${el.y}%;z-index:4;background:${bg};color:${col};${bdr}padding:${pad};border-radius:${rad};font-size:clamp(0.65rem,0.9vw,0.82rem);font-weight:700;letter-spacing:0.01em;box-shadow:0 6px 18px rgba(0,0,0,0.4);max-width:44%;${dragCss}">${escapeHtml(el.text)}</div>`;
    })
    .join('');
}

function renderSlideHtml(s: SlideItem, theme: SlideTheme, large = false, editable = false): string {
  const base = THEME_MAP[theme];
  const bg = s.customBg || base.bg;
  const bgLight = isLightColor(bg);
  const t = {
    bg,
    fg: bgLight ? '#09090b' : '#ffffff',
    accent: s.customAccent || (bgLight && base.accent === '#ffffff' ? '#18181b' : base.accent),
    muted: bgLight ? '#52525b' : base.muted,
    border: bgLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)',
    cardBg: bgLight ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.025)',
    codeBg: bgLight ? '#f1f5f9' : '#0a0a0d',
  };
  const pad = large ? '7vw 8vw' : '7% 8%';
  const hSize = large ? 'clamp(2rem,5vw,4rem)' : 'clamp(1.3rem,2.4vw,2.2rem)';
  const subSize = large ? 'clamp(1rem,1.9vw,1.35rem)' : 'clamp(0.8rem,1.1vw,1rem)';
  const liSize = large ? 'clamp(1rem,1.8vw,1.3rem)' : 'clamp(0.75rem,1vw,0.95rem)';
  const ed = (field: string) => (editable ? ` contenteditable="true" data-se="${field}" style="outline:none;cursor:text;"` : '');
  const fit = s.imageFit === 'cover' ? 'cover' : 'contain';

  let body = '';
  if (s.layout === 'hero') {
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;background:${t.bg};color:${t.fg};">
      <div style="width:42px;height:3px;background:${t.accent};margin-bottom:18px;border-radius:99px;"></div>
      <h2${ed('title')} style="margin:0 0 12px;font-size:${hSize};font-weight:800;letter-spacing:-0.035em;line-height:1.08;outline:none;">${escapeHtml(s.title)}</h2>
      <p${ed('subtitle')} style="margin:0;font-size:${subSize};color:${t.muted};max-width:72%;outline:none;">${escapeHtml(s.subtitle)}</p>
    </div>`;
  } else if (s.layout === 'quote') {
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:${t.bg};color:${t.fg};">
      <div${ed('title')} style="font-size:${hSize};font-family:var(--font-serif);font-style:italic;max-width:80%;line-height:1.25;outline:none;">${escapeHtml(s.title)}</div>
      <div${ed('subtitle')} style="margin-top:18px;font-size:${subSize};color:${t.accent};font-weight:600;outline:none;">${escapeHtml(s.subtitle)}</div>
    </div>`;
  } else if (s.layout === 'metrics') {
    const metrics = s.metrics?.length ? s.metrics : [{ value: '99.9%', label: 'Uptime' }, { value: '120K', label: 'Active Users' }, { value: '6', label: 'Unified Apps' }];
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;background:${t.bg};color:${t.fg};">
      <h2${ed('title')} style="margin:0 0 6px;font-size:${hSize};font-weight:700;letter-spacing:-0.03em;outline:none;">${escapeHtml(s.title)}</h2>
      <p${ed('subtitle')} style="margin:0 0 24px;font-size:${subSize};color:${t.muted};outline:none;">${escapeHtml(s.subtitle)}</p>
      <div style="display:grid;grid-template-columns:repeat(${Math.min(metrics.length, 3)},1fr);gap:16px;">
        ${metrics.map((m) => `<div style="padding:16px;border-radius:10px;border:1px solid ${t.border};border-top:2px solid ${t.accent};background:${t.cardBg};"><div style="font-size:clamp(1.2rem,2.6vw,2.4rem);font-weight:800;color:${t.accent};letter-spacing:-0.03em;">${escapeHtml(m.value)}</div><div style="font-size:0.8em;color:${t.muted};margin-top:4px;">${escapeHtml(m.label)}</div></div>`).join('')}
      </div>
    </div>`;
  } else if (s.layout === 'columns') {
    const left = s.bullets || [];
    const right = s.rightBullets || [];
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;background:${t.bg};color:${t.fg};">
      <h2${ed('title')} style="margin:0 0 18px;font-size:${hSize};font-weight:700;letter-spacing:-0.03em;outline:none;">${escapeHtml(s.title)}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;font-size:${liSize};">
        <ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${left.map((b, i) => `<li${ed(`bullet-${i}`)} style="outline:none;">${escapeHtml(b)}</li>`).join('')}</ul>
        <ul style="margin:0;padding-left:18px;display:grid;gap:8px;">${right.map((b, i) => `<li${ed(`rbullet-${i}`)} style="outline:none;">${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
    </div>`;
  } else if (s.layout === 'image') {
    body = `<div style="height:100%;padding:${pad};display:grid;grid-template-columns:1.1fr 0.9fr;gap:24px;align-items:center;background:${t.bg};color:${t.fg};">
      <div>
        <h2${ed('title')} style="margin:0 0 10px;font-size:${hSize};font-weight:700;letter-spacing:-0.03em;outline:none;">${escapeHtml(s.title)}</h2>
        <p${ed('subtitle')} style="margin:0;font-size:${subSize};color:${t.muted};outline:none;">${escapeHtml(s.subtitle)}</p>
      </div>
      <div style="height:74%;border-radius:12px;border:1px solid ${t.border};overflow:hidden;display:grid;place-items:center;background:${t.cardBg};padding:6px;">
        ${s.imageUrl ? `<img src="${escapeHtml(s.imageUrl)}" alt="" style="width:100%;height:100%;object-fit:${fit};border-radius:8px;"/>` : `<span style="color:${t.muted};font-size:11px;font-family:var(--font-mono);text-align:center;">Drop image here or set URL in inspector</span>`}
      </div>
    </div>`;
  } else if (s.layout === 'fullimage') {
    body = `<div style="height:100%;padding:${large ? '4vw' : '4%'};display:flex;flex-direction:column;gap:12px;background:${t.bg};color:${t.fg};">
      <div style="flex:1;min-height:0;border-radius:12px;border:1px solid ${t.border};overflow:hidden;display:grid;place-items:center;background:${t.cardBg};padding:4px;">
        ${s.imageUrl ? `<img src="${escapeHtml(s.imageUrl)}" alt="" style="width:100%;height:100%;object-fit:${fit};border-radius:8px;"/>` : `<span style="color:${t.muted};font-size:11px;font-family:var(--font-mono);">Drop image onto canvas</span>`}
      </div>
      <div>
        <h2${ed('title')} style="margin:0 0 4px;font-size:clamp(1rem,1.8vw,1.6rem);font-weight:700;outline:none;">${escapeHtml(s.title)}</h2>
        <p${ed('subtitle')} style="margin:0;font-size:clamp(0.72rem,1vw,0.92rem);color:${t.muted};outline:none;">${escapeHtml(s.subtitle)}</p>
      </div>
    </div>`;
  } else if (s.layout === 'code') {
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;background:${t.bg};color:${t.fg};">
      <h2${ed('title')} style="margin:0 0 12px;font-size:${hSize};font-weight:700;letter-spacing:-0.03em;outline:none;">${escapeHtml(s.title)}</h2>
      <pre style="flex:1;margin:0;padding:16px 18px;border-radius:12px;background:${t.codeBg};border:1px solid ${t.border};font-family:var(--font-mono);font-size:${liSize};color:${t.fg};overflow:auto;white-space:pre-wrap;">${escapeHtml(s.bullets.join('\n') || s.subtitle || '// Add lines in inspector')}</pre>
    </div>`;
  } else {
    body = `<div style="height:100%;padding:${pad};display:flex;flex-direction:column;justify-content:center;background:${t.bg};color:${t.fg};">
      <h2${ed('title')} style="margin:0 0 6px;font-size:${hSize};font-weight:700;letter-spacing:-0.03em;outline:none;">${escapeHtml(s.title)}</h2>
      ${s.subtitle || editable ? `<p${ed('subtitle')} style="margin:0 0 18px;font-size:${subSize};color:${t.muted};outline:none;">${escapeHtml(s.subtitle)}</p>` : ''}
      <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:${liSize};">
        ${s.bullets.map((b, i) => `<li style="display:flex;gap:10px;"><span style="color:${t.accent};font-weight:700;">—</span><span${ed(`bullet-${i}`)} style="outline:none;flex:1;">${escapeHtml(b)}</span></li>`).join('')}
      </ul>
    </div>`;
  }
  return `<div style="position:relative;width:100%;height:100%;overflow:hidden;">${body}${renderElements(s, t.accent, t.fg, editable)}</div>`;
}

async function init() {
  const all = await db.decks.list();
  const paramId = new URLSearchParams(window.location.search).get('id');
  let deck: DeckRecord = (paramId && all.find((x) => x.id === paramId)) || all[0] || {
    id: uid('deck'),
    title: 'Product Deck',
    theme: 'obsidian',
    aspect: '16:9',
    transition: 'fade',
    slides: [
      { id: uid('sl'), layout: 'hero', title: 'Quarterly Review', subtitle: 'Strategy, execution, and next milestones.', bullets: [], notes: 'Open with the key objective for this quarter.' },
      { id: uid('sl'), layout: 'bullets', title: 'Key Priorities', subtitle: 'Focused roadmap across teams', bullets: ['Deliver consistent product polish across all modules', 'Streamline document, spreadsheet, and deck workflows', 'Expand export fidelity for enterprise formats'], notes: 'Highlight progress across each pillar.' },
      { id: uid('sl'), layout: 'metrics', title: 'Highlights', subtitle: 'Snapshot of current performance', bullets: [], metrics: [{ value: '50+', label: 'Formulas' }, { value: '10+', label: 'Export Formats' }, { value: '6', label: 'Unified Tools' }], notes: 'Walk through the core numbers.' },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  if (!all.length) await db.decks.save(deck);

  let activeIdx = 0;
  let inspectorOpen = window.innerWidth >= 900;
  let gridOverview = false;
  let filesMode = false;
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  const activeSlide = () => deck.slides[activeIdx] || deck.slides[0];

  const style = document.createElement('style');
  style.textContent = `
    .sl-strip { width: 176px; flex-shrink: 0; background: var(--bg-chrome); border-right: 1px solid var(--border); overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .sl-thumb { border-radius: 7px; border: 1.5px solid var(--border); overflow: hidden; cursor: pointer; background: var(--bg-surface); transition: border-color var(--t-fast); text-align: left; padding: 0; width: 100%; }
    .sl-thumb:hover { border-color: var(--border-strong); }
    .sl-thumb.is-active { border-color: #ffffff; box-shadow: 0 0 0 1px rgba(255,255,255,0.4); }
    .sl-thumb-inner { position: relative; width: 100%; aspect-ratio: 16/9; overflow: hidden; pointer-events: none; background: #000; }
    .sl-thumb-scale { position: absolute; top: 0; left: 0; width: 640px; height: 360px; transform: scale(0.242); transform-origin: top left; }
    .sl-thumb-foot { padding: 4px 6px; font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-muted); display: flex; justify-content: space-between; border-top: 1px solid var(--border); background: var(--bg-chrome); }
    .sl-stage { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; background: var(--bg-void); overflow: auto; gap: 14px; }
    .sl-canvas { width: 100%; max-width: 920px; aspect-ratio: 16/9; border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-sheet); border: 1px solid var(--border); position: relative; }
    .sl-canvas.is-43 { aspect-ratio: 4/3; max-width: 720px; }
    .sl-canvas.is-over { outline: 2px dashed rgba(255,255,255,0.65); }
    .sl-grid { width: 100%; max-width: 1080px; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; align-self: flex-start; margin: auto 0; }
    .sl-grid-card { border-radius: 14px; border: 1.5px solid var(--border); background: var(--bg-surface-grad); overflow: hidden; cursor: pointer; text-align: left; padding: 0; transition: border-color var(--t-fast), transform var(--t-fast); }
    .sl-grid-card:hover { border-color: var(--border-strong); transform: translateY(-2px); }
    .sl-grid-card.is-active { border-color: #ffffff; }
    .sl-grid-scale { position: relative; width: 100%; aspect-ratio: 16/9; overflow: hidden; pointer-events: none; background: #000; }
    .sl-grid-inner { position: absolute; top: 0; left: 0; width: 640px; height: 360px; transform: scale(0.36); transform-origin: top left; }
    .sl-present { position: fixed; inset: 0; z-index: 400; background: #000; display: flex; flex-direction: column; }
    .sl-present-stage { flex: 1; position: relative; overflow: hidden; }
    .sl-anim-fade { animation: slFade 260ms var(--ease); }
    .sl-anim-slide { animation: slSlide 260ms var(--ease); }
    @keyframes slFade { from { opacity: 0.25; } to { opacity: 1; } }
    @keyframes slSlide { from { opacity: 0.4; transform: translateX(36px); } to { opacity: 1; transform: translateX(0); } }
    .sl-laser { position: fixed; width: 10px; height: 10px; border-radius: 50%; background: #f43f5e; box-shadow: 0 0 12px #f43f5e; pointer-events: none; transform: translate(-50%,-50%); z-index: 450; display: none; }
    .sl-present-hud { height: 44px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; background: rgba(7,7,9,0.92); border-top: 1px solid var(--border); font-family: var(--font-mono); font-size: 11px; color: var(--ink-secondary); gap: 8px; }
    .sl-file-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-surface-grad); font-size: 12px; cursor: pointer; }
    .sl-file-item.is-cur { border-color: rgba(255,255,255,0.45); background: var(--bg-elevated); }
    @media (max-width: 780px) { .sl-strip { display: none; } .sl-stage { padding: 12px; } }
  `;
  document.head.appendChild(style);

  const shell = await mountShell({
    activeApp: 'slides',
    title: deck.title,
    editableTitle: true,
    onTitleChange: (t) => {
      deck.title = t || 'Untitled Deck';
      scheduleSave();
    },
    exportMenu: () => [
      { heading: 'Export Presentation' },
      { label: 'PowerPoint (.pptx)', onClick: async () => { const b = await exportPptx(deck.title, deck.slides, deck.theme, deck.aspect); triggerDownload(b, safeFilename(deck.title, 'pptx')); toast('Exported .pptx', 'ok'); } },
      { label: 'Standalone HTML Deck (.html)', onClick: () => { triggerDownload(exportDeckHtml(deck.title, deck.slides, deck.theme), safeFilename(deck.title, 'html')); toast('Exported .html deck', 'ok'); } },
      { label: 'Markdown Outline (.md)', icon: FileText, onClick: () => triggerDownload(new Blob([deckToMarkdown(deck)], { type: 'text/markdown' }), safeFilename(deck.title, 'md')) },
      { label: 'Print / PDF', icon: Printer, onClick: () => window.print() },
      { divider: true },
      { label: 'Import PowerPoint (.pptx) or Markdown (.md)', icon: Upload, onClick: () => mdInp.click() },
    ],
    commands: () => [
      { id: 'sl-present', group: 'Slides', label: 'Start Presenter Mode', icon: Play, run: startPresent },
      { id: 'sl-grid', group: 'Slides', label: 'Toggle Slide Sorter Grid', icon: LayoutGrid, run: toggleGridOverview },
      { id: 'sl-add', group: 'Slides', label: 'Add New Slide', icon: Plus, run: addSlide },
      { id: 'sl-dup', group: 'Slides', label: 'Duplicate Slide', icon: Copy, run: dupSlide },
      { id: 'sl-del', group: 'Slides', label: 'Delete Slide', icon: Trash2, run: delSlide },
    ],
  });

  const ribbon = document.createElement('div');
  ribbon.className = 'wo-ribbon';
  ribbon.innerHTML = `
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="slFilesBtn" title="Decks">${iconSvg(FolderOpen, 13)}</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-btn" id="slAdd" style="border:none;background:transparent;height:26px;">${iconSvg(Plus, 13)}<span>Slide</span></button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-icon-btn" id="slDup" title="Duplicate">${iconSvg(Copy, 13)}</button>
      <button type="button" class="wo-icon-btn" id="slUp" title="Move up">${iconSvg(ArrowUp, 13)}</button>
      <button type="button" class="wo-icon-btn" id="slDown" title="Move down">${iconSvg(ArrowDown, 13)}</button>
      <button type="button" class="wo-icon-btn" id="slDel" title="Delete slide">${iconSvg(Trash2, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <select class="wo-select" id="slTheme" title="Theme" style="border:none;background:transparent;height:26px;">${Object.entries(THEME_MAP).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="slLayout" title="Layout" style="border:none;background:transparent;height:26px;">
        <option value="hero">Hero Title</option>
        <option value="bullets">Bullets</option>
        <option value="columns">Two Column</option>
        <option value="metrics">KPI Metrics</option>
        <option value="quote">Quote</option>
        <option value="image">Image Split</option>
        <option value="fullimage">Visual Full</option>
        <option value="code">Code Block</option>
      </select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="slTrans" title="Slide transition" style="border:none;background:transparent;height:26px;">
        <option value="fade">Fade</option>
        <option value="slide">Slide</option>
        <option value="none">Instant</option>
      </select>
      <div class="wo-sep"></div>
      <button type="button" class="wo-btn" id="slAspect" style="height:26px;border:none;background:transparent;">${deck.aspect}</button>
    </div>
    <div style="flex:1;"></div>
    <button type="button" class="wo-icon-btn" id="slGridBtn" title="Slide Sorter Grid">${iconSvg(LayoutGrid, 13)}</button>
    <button type="button" class="wo-btn wo-btn-accent" id="slPresent" style="height:30px;">${iconSvg(Play, 13)}<span>Present</span></button>
    <button type="button" class="wo-icon-btn ${inspectorOpen ? 'is-active' : ''}" id="slInspToggle" title="Toggle inspector">${iconSvg(PanelRight, 13)}</button>
  `;
  shell.root.appendChild(ribbon);

  const ws = document.createElement('div');
  ws.className = 'wo-workspace';
  ws.innerHTML = `
    <aside class="sl-strip" id="slStrip"></aside>
    <main class="sl-stage">
      <h1 class="sr-only">Slides</h1>
      <div class="sl-canvas ${deck.aspect === '4:3' ? 'is-43' : ''}" id="slCanvas"></div>
      <div class="sl-grid hidden" id="slGridHost"></div>
    </main>
    <aside class="wo-drawer ${inspectorOpen ? '' : 'hidden'}" id="slInsp">
      <div class="wo-drawer-head"><span id="slInspHead">Slide Inspector</span><button type="button" class="wo-icon-btn" id="slInspClose">${iconSvg(X, 13)}</button></div>
      <div class="wo-drawer-body" id="slInspBody"></div>
    </aside>
  `;
  shell.root.appendChild(ws);

  const status = document.createElement('footer');
  status.className = 'wo-statusbar';
  status.innerHTML = `<div class="wo-status-group"><span id="slStatus">Slide 1 / ${deck.slides.length}</span></div><div class="wo-status-group"><span>PPTX · HTML · MD</span></div>`;
  shell.root.appendChild(status);
  attachMobileNav(shell.root);

  const mdInp = document.createElement('input');
  mdInp.type = 'file';
  mdInp.accept = '.pptx,.md,.txt';
  mdInp.className = 'hidden';
  document.body.appendChild(mdInp);

  const stripEl = ws.querySelector<HTMLElement>('#slStrip')!;
  const canvasEl = ws.querySelector<HTMLElement>('#slCanvas')!;
  const gridHostEl = ws.querySelector<HTMLElement>('#slGridHost')!;
  const inspEl = ws.querySelector<HTMLElement>('#slInsp')!;
  const inspHead = ws.querySelector<HTMLElement>('#slInspHead')!;
  const inspBody = ws.querySelector<HTMLElement>('#slInspBody')!;
  const statusEl = status.querySelector<HTMLElement>('#slStatus')!;
  const themeSel = ribbon.querySelector<HTMLSelectElement>('#slTheme')!;
  const layoutSel = ribbon.querySelector<HTMLSelectElement>('#slLayout')!;
  const transSel = ribbon.querySelector<HTMLSelectElement>('#slTrans')!;

  function scheduleSave() {
    shell.setSaveState('saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await db.decks.save(deck);
        shell.setSaveState('saved');
      } catch {
        shell.setSaveState('error');
      }
    }, 300);
  }

  function deckToMarkdown(d: DeckRecord): string {
    return d.slides
      .map((s) => [`# ${s.title}`, s.subtitle, ...s.bullets.map((b) => `- ${b}`), s.notes ? `> Notes: ${s.notes}` : ''].filter(Boolean).join('\n'))
      .join('\n\n---\n\n');
  }

  async function renderDecksDrawer() {
    inspHead.textContent = 'Decks';
    const decks = await db.decks.list();
    inspBody.innerHTML = `
      <button type="button" class="wo-btn wo-btn-primary" id="slNewDeck" style="width:100%;height:32px;">${iconSvg(Plus, 13)}<span>New Deck</span></button>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
        ${decks.map((d) => `
          <div class="sl-file-item ${d.id === deck.id ? 'is-cur' : ''}" data-open-deck="${d.id}">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:600;color:var(--ink-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(d.title || 'Untitled Deck')}</div>
              <div class="mono" style="font-size:10px;color:var(--ink-muted);">${d.slides.length} slides · ${formatRelTime(d.updatedAt)}</div>
            </div>
            ${decks.length > 1 && d.id !== deck.id ? `<button type="button" class="wo-icon-btn" data-del-deck="${d.id}" title="Delete" style="width:24px;height:24px;">${iconSvg(X, 11)}</button>` : ''}
          </div>
        `).join('')}
      </div>
    `;
    inspBody.querySelector('#slNewDeck')?.addEventListener('click', async () => {
      await db.decks.save(deck);
      deck = {
        id: uid('deck'),
        title: 'New Presentation',
        theme: 'obsidian',
        aspect: '16:9',
        transition: 'fade',
        slides: [{ id: uid('sl'), layout: 'hero', title: 'Presentation Title', subtitle: 'Subtitle & speaker', bullets: [], notes: '' }],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      activeIdx = 0;
      filesMode = false;
      if (shell.titleInput) shell.titleInput.value = deck.title;
      await db.decks.save(deck);
      renderAll();
    });
    inspBody.querySelectorAll<HTMLElement>('[data-open-deck]').forEach((el) => {
      el.addEventListener('click', async (ev) => {
        if ((ev.target as HTMLElement).closest('[data-del-deck]')) return;
        const picked = decks.find((x) => x.id === el.dataset.openDeck);
        if (!picked) return;
        await db.decks.save(deck);
        deck = picked;
        activeIdx = 0;
        filesMode = false;
        if (shell.titleInput) shell.titleInput.value = deck.title;
        renderAll();
      });
    });
    inspBody.querySelectorAll<HTMLButtonElement>('[data-del-deck]').forEach((b) => {
      b.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        await db.decks.delete(b.dataset.delDeck!);
        renderDecksDrawer();
      });
    });
  }

  function renderInspector() {
    if (filesMode) { void renderDecksDrawer(); return; }
    inspHead.textContent = 'Slide Inspector';
    const s = activeSlide();
    const hasImg = s.layout === 'image' || s.layout === 'fullimage';
    const hasLines = s.layout === 'bullets' || s.layout === 'columns' || s.layout === 'code';
    inspBody.innerHTML = `
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Title</label>
      <input class="wo-input" id="siTitle" value="${escapeHtml(s.title)}" />
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Subtitle / Attribution</label>
      <input class="wo-input" id="siSub" value="${escapeHtml(s.subtitle)}" />
      ${hasImg ? `
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Image (URL, Drop, or Upload)</label>
        <input class="wo-input" id="siImg" value="${escapeHtml(s.imageUrl || '')}" placeholder="https://..." />
        <div style="display:grid;grid-template-columns:1fr 90px;gap:6px;">
          <input class="wo-input" id="siImgFile" type="file" accept="image/png,image/jpeg,image/webp" style="height:32px;padding:4px;" />
          <select class="wo-select" id="siImgFit" style="height:32px;">
            <option value="contain" ${(s.imageFit || 'contain') === 'contain' ? 'selected' : ''}>Contain</option>
            <option value="cover" ${s.imageFit === 'cover' ? 'selected' : ''}>Cover</option>
          </select>
        </div>` : ''}
      ${hasLines ? `<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">${s.layout === 'code' ? 'Code Lines' : 'Bullets (one per line)'}</label><textarea class="wo-input" id="siBullets" style="height:120px;padding:8px;resize:vertical;${s.layout === 'code' ? 'font-family:var(--font-mono);font-size:11.5px;' : ''}">${escapeHtml(s.bullets.join('\n'))}</textarea>` : ''}
      ${s.layout === 'columns' ? `<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Right Column Bullets</label><textarea class="wo-input" id="siRight" style="height:100px;padding:8px;resize:vertical;">${escapeHtml((s.rightBullets || []).join('\n'))}</textarea>` : ''}
      ${s.layout === 'metrics' ? `<label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Metrics (Value|Label per line)</label><textarea class="wo-input" id="siMetrics" style="height:100px;padding:8px;resize:vertical;font-family:var(--font-mono);font-size:11px;">${escapeHtml((s.metrics || []).map((m) => `${m.value}|${m.label}`).join('\n'))}</textarea>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Background<input class="wo-input" id="siBg" type="color" value="${s.customBg || THEME_MAP[deck.theme].bg}" style="height:32px;padding:3px;width:100%;" /></label>
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Accent<input class="wo-input" id="siAcc" type="color" value="${s.customAccent || THEME_MAP[deck.theme].accent}" style="height:32px;padding:3px;width:100%;" /></label>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
        <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Floating Badges &amp; Callouts</label>
        <div style="display:flex;gap:4px;">
          <button type="button" class="wo-btn" id="siAddBadge" style="height:22px;font-size:10.5px;">+ Badge</button>
          <button type="button" class="wo-btn" id="siAddCallout" style="height:22px;font-size:10.5px;">+ Callout</button>
        </div>
      </div>
      ${(s.elements?.length) ? `<div style="display:grid;gap:4px;">${s.elements.map((el, ei) => `<div style="display:flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--border);border-radius:8px;background:rgba(255,255,255,0.03);font-size:11px;"><span class="mono" style="color:var(--ink-muted);text-transform:uppercase;font-size:9.5px;">${escapeHtml(el.kind)}</span><input class="wo-input" data-el-txt="${ei}" value="${escapeHtml(el.text)}" style="height:24px;flex:1;min-width:0;font-size:11px;"/><button type="button" class="wo-icon-btn" data-el-del="${ei}" style="width:22px;height:22px;" title="Remove">×</button></div>`).join('')}</div>` : ''}
      <label style="font-size:10.5px;color:var(--ink-muted);text-transform:uppercase;">Speaker Notes</label>
      <textarea class="wo-input" id="siNotes" style="height:90px;padding:8px;resize:vertical;">${escapeHtml(s.notes || '')}</textarea>
    `;
    const refresh = () => {
      canvasEl.innerHTML = renderSlideHtml(s, deck.theme, false, true);
      renderStrip();
      scheduleSave();
    };
    const addFloating = (kind: SlideElement['kind']) => {
      s.elements = s.elements || [];
      s.elements.push({
        id: uid('el'),
        kind,
        text: kind === 'badge' ? 'KEY METRIC' : 'Key takeaway callout',
        x: 72,
        y: kind === 'badge' ? 8 : 76,
      });
      refresh();
      renderInspector();
    };
    inspBody.querySelector('#siAddBadge')?.addEventListener('click', () => addFloating('badge'));
    inspBody.querySelector('#siAddCallout')?.addEventListener('click', () => addFloating('callout'));
    inspBody.querySelectorAll<HTMLInputElement>('[data-el-txt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const ei = Number(inp.dataset.elTxt);
        if (s.elements?.[ei]) { s.elements[ei].text = inp.value; refresh(); }
      });
    });
    inspBody.querySelectorAll<HTMLButtonElement>('[data-el-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ei = Number(btn.dataset.elDel);
        s.elements?.splice(ei, 1);
        refresh();
        renderInspector();
      });
    });
    inspBody.querySelector('#siTitle')?.addEventListener('input', (e) => { s.title = (e.target as HTMLInputElement).value; refresh(); });
    inspBody.querySelector('#siSub')?.addEventListener('input', (e) => { s.subtitle = (e.target as HTMLInputElement).value; refresh(); });
    inspBody.querySelector('#siImg')?.addEventListener('input', (e) => { s.imageUrl = (e.target as HTMLInputElement).value; refresh(); });
    inspBody.querySelector('#siImgFit')?.addEventListener('change', (e) => { s.imageFit = (e.target as HTMLSelectElement).value as 'contain' | 'cover'; refresh(); });
    inspBody.querySelector<HTMLInputElement>('#siImgFile')?.addEventListener('change', (e) => {
      const f = (e.target as HTMLInputElement).files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { s.imageUrl = String(r.result || ''); refresh(); toast('Image embedded', 'ok'); };
      r.readAsDataURL(f);
    });
    inspBody.querySelector('#siBg')?.addEventListener('input', (e) => { s.customBg = (e.target as HTMLInputElement).value; refresh(); });
    inspBody.querySelector('#siAcc')?.addEventListener('input', (e) => { s.customAccent = (e.target as HTMLInputElement).value; refresh(); });
    inspBody.querySelector('#siBullets')?.addEventListener('input', (e) => {
      s.bullets = (e.target as HTMLTextAreaElement).value.split(/\r?\n/).filter((x) => x.trim());
      refresh();
    });
    inspBody.querySelector('#siRight')?.addEventListener('input', (e) => {
      s.rightBullets = (e.target as HTMLTextAreaElement).value.split(/\r?\n/).filter((x) => x.trim());
      refresh();
    });
    inspBody.querySelector('#siMetrics')?.addEventListener('input', (e) => {
      s.metrics = (e.target as HTMLTextAreaElement).value
        .split(/\r?\n/)
        .map((line) => line.split('|'))
        .filter((p) => p[0]?.trim())
        .map((p) => ({ value: p[0].trim(), label: (p[1] || '').trim() }));
      refresh();
    });
    inspBody.querySelector('#siNotes')?.addEventListener('input', (e) => {
      s.notes = (e.target as HTMLTextAreaElement).value;
      scheduleSave();
    });
  }

  let dragElId: string | null = null;
  let dragOffset = { dx: 0, dy: 0 };
  canvasEl.addEventListener('pointerdown', (e) => {
    const badge = (e.target as HTMLElement).closest<HTMLElement>('[data-el-id]');
    if (!badge) return;
    e.preventDefault();
    dragElId = badge.dataset.elId!;
    const rect = canvasEl.getBoundingClientRect();
    const item = activeSlide().elements?.find((x) => x.id === dragElId);
    if (!item) { dragElId = null; return; }
    dragOffset = { dx: ((e.clientX - rect.left) / rect.width) * 100 - item.x, dy: ((e.clientY - rect.top) / rect.height) * 100 - item.y };
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragElId) return;
    const item = activeSlide().elements?.find((x) => x.id === dragElId);
    if (!item) return;
    const rect = canvasEl.getBoundingClientRect();
    item.x = Math.max(2, Math.min(86, Math.round(((e.clientX - rect.left) / rect.width) * 100 - dragOffset.dx)));
    item.y = Math.max(2, Math.min(88, Math.round(((e.clientY - rect.top) / rect.height) * 100 - dragOffset.dy)));
    const dom = canvasEl.querySelector<HTMLElement>(`[data-el-id="${dragElId}"]`);
    if (dom) { dom.style.left = `${item.x}%`; dom.style.top = `${item.y}%`; }
  });
  window.addEventListener('pointerup', () => {
    if (dragElId) { dragElId = null; renderStrip(); scheduleSave(); }
  });

  // Direct On-Canvas Editing + Image Drag & Drop onto Slide Canvas
  canvasEl.addEventListener('input', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-se]');
    if (!el) return;
    const key = el.dataset.se!;
    const txt = el.textContent || '';
    const s = activeSlide();
    if (key === 'title') {
      s.title = txt;
      const inp = inspBody.querySelector<HTMLInputElement>('#siTitle');
      if (inp) inp.value = txt;
    } else if (key === 'subtitle') {
      s.subtitle = txt;
      const inp = inspBody.querySelector<HTMLInputElement>('#siSub');
      if (inp) inp.value = txt;
    } else if (key.startsWith('bullet-')) {
      s.bullets[Number(key.slice(7))] = txt;
      const ta = inspBody.querySelector<HTMLTextAreaElement>('#siBullets');
      if (ta) ta.value = s.bullets.join('\n');
    } else if (key.startsWith('rbullet-')) {
      s.rightBullets = s.rightBullets || [];
      s.rightBullets[Number(key.slice(8))] = txt;
      const ta = inspBody.querySelector<HTMLTextAreaElement>('#siRight');
      if (ta) ta.value = s.rightBullets.join('\n');
    }
    renderStrip();
    scheduleSave();
  });
  canvasEl.addEventListener('dragover', (e) => { e.preventDefault(); canvasEl.classList.add('is-over'); });
  canvasEl.addEventListener('dragleave', () => canvasEl.classList.remove('is-over'));
  canvasEl.addEventListener('drop', (e) => {
    e.preventDefault();
    canvasEl.classList.remove('is-over');
    const f = e.dataTransfer?.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = () => {
      const s = activeSlide();
      s.imageUrl = String(r.result || '');
      if (s.layout !== 'image' && s.layout !== 'fullimage') s.layout = 'image';
      renderAll();
      scheduleSave();
      toast('Image embedded onto slide', 'ok');
    };
    r.readAsDataURL(f);
  });

  function renderGridOverview() {
    gridHostEl.innerHTML = deck.slides
      .map(
        (s, i) => `
      <button type="button" class="sl-grid-card ${i === activeIdx ? 'is-active' : ''}" data-gidx="${i}">
        <div class="sl-grid-scale"><div class="sl-grid-inner">${renderSlideHtml(s, deck.theme, false)}</div></div>
        <div class="sl-thumb-foot"><span>${String(i + 1).padStart(2, '0')} · ${escapeHtml(s.title.slice(0, 22) || 'Slide')}</span><span>${escapeHtml(s.layout)}</span></div>
      </button>`
      )
      .join('');
    gridHostEl.querySelectorAll<HTMLButtonElement>('[data-gidx]').forEach((b) => {
      b.addEventListener('click', () => {
        activeIdx = Number(b.dataset.gidx);
        gridOverview = false;
        renderAll();
      });
    });
  }

  function toggleGridOverview() {
    gridOverview = !gridOverview;
    renderAll();
  }

  function renderStrip() {
    stripEl.innerHTML = deck.slides
      .map(
        (s, i) => `
      <button type="button" class="sl-thumb ${i === activeIdx ? 'is-active' : ''}" data-idx="${i}">
        <div class="sl-thumb-inner"><div class="sl-thumb-scale">${renderSlideHtml(s, deck.theme, false)}</div></div>
        <div class="sl-thumb-foot"><span>${String(i + 1).padStart(2, '0')}</span><span>${escapeHtml(s.layout)}</span></div>
      </button>`
      )
      .join('');
    stripEl.querySelectorAll<HTMLButtonElement>('[data-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        activeIdx = Number(b.dataset.idx);
        gridOverview = false;
        renderAll();
      });
    });
  }

  function renderAll() {
    const s = activeSlide();
    themeSel.value = deck.theme;
    layoutSel.value = s.layout;
    transSel.value = deck.transition || 'fade';
    canvasEl.classList.toggle('is-43', deck.aspect === '4:3');
    canvasEl.classList.toggle('hidden', gridOverview);
    gridHostEl.classList.toggle('hidden', !gridOverview);
    ribbon.querySelector('#slGridBtn')?.classList.toggle('is-active', gridOverview);
    ribbon.querySelector('#slFilesBtn')?.classList.toggle('is-active', filesMode && inspectorOpen);
    if (gridOverview) renderGridOverview();
    else canvasEl.innerHTML = renderSlideHtml(s, deck.theme, false, true);
    statusEl.textContent = `Slide ${activeIdx + 1} / ${deck.slides.length}`;
    renderStrip();
    renderInspector();
  }

  function addSlide() {
    const s: SlideItem = { id: uid('sl'), layout: 'bullets', title: 'New Slide', subtitle: '', bullets: ['Point one', 'Point two'], notes: '' };
    deck.slides.splice(activeIdx + 1, 0, s);
    activeIdx++;
    gridOverview = false;
    renderAll();
    scheduleSave();
  }
  function dupSlide() {
    const copy: SlideItem = { ...JSON.parse(JSON.stringify(activeSlide())), id: uid('sl') };
    deck.slides.splice(activeIdx + 1, 0, copy);
    activeIdx++;
    gridOverview = false;
    renderAll();
    scheduleSave();
  }
  function delSlide() {
    if (deck.slides.length <= 1) return;
    deck.slides.splice(activeIdx, 1);
    activeIdx = Math.max(0, activeIdx - 1);
    renderAll();
    scheduleSave();
  }
  function moveSlide(delta: number) {
    const ni = activeIdx + delta;
    if (ni < 0 || ni >= deck.slides.length) return;
    const [item] = deck.slides.splice(activeIdx, 1);
    deck.slides.splice(ni, 0, item);
    activeIdx = ni;
    renderAll();
    scheduleSave();
  }

  function startPresent() {
    let idx = activeIdx;
    const startMs = Date.now();
    let showNotes = false;
    let laser = false;
    let speakerWin: Window | null = null;

    const ov = document.createElement('div');
    ov.className = 'sl-present';
    ov.innerHTML = `
      <div class="sl-present-stage" id="pStage"></div>
      <div id="pNotes" class="hidden" style="padding:10px 18px;background:#0a0a0d;border-top:1px solid var(--border);font-size:12.5px;color:var(--ink-secondary);max-height:110px;overflow-y:auto;"></div>
      <div class="sl-present-hud">
        <span id="pCounter"></span>
        <span id="pNextLbl" style="color:var(--ink-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:40vw;"></span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="wo-btn" id="pNotesBtn" style="height:24px;">Notes (N)</button>
          <button type="button" class="wo-btn" id="pSpeakerBtn" style="height:24px;">Console (W)</button>
          <button type="button" class="wo-btn" id="pLaserBtn" style="height:24px;">Laser (L)</button>
          <button type="button" class="wo-icon-btn" id="pPrev">${iconSvg(ChevronLeft, 14)}</button>
          <button type="button" class="wo-icon-btn" id="pNext">${iconSvg(ChevronRight, 14)}</button>
          <button type="button" class="wo-icon-btn" id="pExit">${iconSvg(X, 14)}</button>
        </div>
      </div>
      <div class="sl-laser" id="pLaser"></div>
    `;
    document.body.appendChild(ov);
    const stage = ov.querySelector<HTMLElement>('#pStage')!;
    const notesEl = ov.querySelector<HTMLElement>('#pNotes')!;
    const ctr = ov.querySelector<HTMLElement>('#pCounter')!;
    const nextLbl = ov.querySelector<HTMLElement>('#pNextLbl')!;
    const dot = ov.querySelector<HTMLElement>('#pLaser')!;

    const updateSpeakerConsole = () => {
      if (!speakerWin || speakerWin.closed) return;
      const s = deck.slides[idx];
      const nxt = deck.slides[idx + 1];
      const sec = Math.floor((Date.now() - startMs) / 1000);
      const clock = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      const doc = speakerWin.document;
      const body = doc.body;
      if (!body) return;
      const cEl = doc.getElementById('spClock');
      const sEl = doc.getElementById('spSlide');
      const nEl = doc.getElementById('spNotes');
      const nxEl = doc.getElementById('spNext');
      if (cEl) cEl.textContent = clock;
      if (sEl) sEl.textContent = `Slide ${idx + 1} / ${deck.slides.length} — ${s.title || 'Untitled'}`;
      if (nEl) nEl.textContent = s.notes || 'No speaker notes for this slide.';
      if (nxEl) nxEl.textContent = nxt ? `Up Next: ${nxt.title || 'Untitled'}` : 'End of Presentation';
    };

    const openSpeakerConsole = () => {
      const w = window.open('', 'weboffice_speaker', 'width=560,height=440');
      if (!w) { toast('Allow pop-ups to open Speaker Console', 'err'); return; }
      speakerWin = w;
      w.document.open();
      w.document.write(`<!doctype html><html><head><title>Speaker Console — ${escapeHtml(deck.title)}</title><style>body{margin:0;padding:20px;background:#050507;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;display:flex;flex-direction:column;gap:14px;height:100vh;box-sizing:border-box;}.top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:10px;}.clock{font-family:monospace;font-size:24px;font-weight:700;color:#fff;}.slide{font-size:13px;color:#a1a1aa;}.notes{flex:1;overflow:auto;font-size:18px;line-height:1.55;white-space:pre-wrap;background:#0d0d10;border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:16px;}.next{font-size:13px;color:#a1a1aa;padding:10px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);}</style></head><body><div class="top"><div class="slide" id="spSlide"></div><div class="clock" id="spClock">00:00</div></div><div class="notes" id="spNotes"></div><div class="next" id="spNext"></div></body></html>`);
      w.document.close();
      updateSpeakerConsole();
    };

    const drawClock = () => {
      const sec = Math.floor((Date.now() - startMs) / 1000);
      ctr.textContent = `${idx + 1} / ${deck.slides.length} · ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      updateSpeakerConsole();
    };
    const drawSlide = () => {
      const s = deck.slides[idx];
      const animCls = deck.transition === 'slide' ? 'sl-anim-slide' : deck.transition === 'fade' ? 'sl-anim-fade' : '';
      stage.innerHTML = `<div class="${animCls}" style="height:100%;">${renderSlideHtml(s, deck.theme, true, false)}</div>`;
      notesEl.textContent = s.notes || 'No speaker notes for this slide.';
      const nxt = deck.slides[idx + 1];
      nextLbl.textContent = nxt ? `Next: ${nxt.title || 'Untitled'}` : 'End of deck';
      drawClock();
    };
    const timer = setInterval(drawClock, 1000);
    const cleanup = () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
      try { speakerWin?.close(); } catch { /* ignore */ }
      ov.remove();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cleanup();
      else if (e.key === 'ArrowRight' || e.key === ' ') { idx = Math.min(deck.slides.length - 1, idx + 1); drawSlide(); }
      else if (e.key === 'ArrowLeft') { idx = Math.max(0, idx - 1); drawSlide(); }
      else if (e.key.toLowerCase() === 'n') { showNotes = !showNotes; notesEl.classList.toggle('hidden', !showNotes); }
      else if (e.key.toLowerCase() === 'w') { openSpeakerConsole(); }
      else if (e.key.toLowerCase() === 'l') { laser = !laser; dot.style.display = laser ? 'block' : 'none'; }
    };
    ov.addEventListener('mousemove', (e) => { if (laser) { dot.style.left = `${e.clientX}px`; dot.style.top = `${e.clientY}px`; } });
    ov.querySelector('#pPrev')?.addEventListener('click', () => { idx = Math.max(0, idx - 1); drawSlide(); });
    ov.querySelector('#pNext')?.addEventListener('click', () => { idx = Math.min(deck.slides.length - 1, idx + 1); drawSlide(); });
    ov.querySelector('#pNotesBtn')?.addEventListener('click', () => { showNotes = !showNotes; notesEl.classList.toggle('hidden', !showNotes); });
    ov.querySelector('#pSpeakerBtn')?.addEventListener('click', openSpeakerConsole);
    ov.querySelector('#pLaserBtn')?.addEventListener('click', () => { laser = !laser; dot.style.display = laser ? 'block' : 'none'; });
    ov.querySelector('#pExit')?.addEventListener('click', cleanup);
    window.addEventListener('keydown', onKey);
    drawSlide();
  }

  ribbon.querySelector('#slFilesBtn')?.addEventListener('click', () => {
    if (!inspectorOpen) { inspectorOpen = true; filesMode = true; inspEl.classList.remove('hidden'); }
    else { filesMode = !filesMode; }
    renderAll();
  });
  ribbon.querySelector('#slGridBtn')?.addEventListener('click', toggleGridOverview);
  ribbon.querySelector('#slAdd')?.addEventListener('click', addSlide);
  ribbon.querySelector('#slDup')?.addEventListener('click', dupSlide);
  ribbon.querySelector('#slUp')?.addEventListener('click', () => moveSlide(-1));
  ribbon.querySelector('#slDown')?.addEventListener('click', () => moveSlide(1));
  ribbon.querySelector('#slDel')?.addEventListener('click', delSlide);
  ribbon.querySelector('#slPresent')?.addEventListener('click', startPresent);
  ribbon.querySelector('#slAspect')?.addEventListener('click', (e) => {
    deck.aspect = deck.aspect === '16:9' ? '4:3' : '16:9';
    (e.currentTarget as HTMLButtonElement).textContent = deck.aspect;
    renderAll();
    scheduleSave();
  });
  themeSel.addEventListener('change', () => { deck.theme = themeSel.value as SlideTheme; renderAll(); scheduleSave(); });
  layoutSel.addEventListener('change', () => { activeSlide().layout = layoutSel.value as SlideLayout; gridOverview = false; renderAll(); scheduleSave(); });
  transSel.addEventListener('change', () => { deck.transition = transSel.value as SlideTransition; scheduleSave(); });
  ribbon.querySelector('#slInspToggle')?.addEventListener('click', (e) => {
    filesMode = false;
    inspectorOpen = !inspectorOpen;
    inspEl.classList.toggle('hidden', !inspectorOpen);
    (e.currentTarget as HTMLElement).classList.toggle('is-active', inspectorOpen);
    renderInspector();
  });
  ws.querySelector('#slInspClose')?.addEventListener('click', () => {
    inspectorOpen = false;
    filesMode = false;
    inspEl.classList.add('hidden');
    ribbon.querySelector('#slInspToggle')?.classList.remove('is-active');
  });

  mdInp.addEventListener('change', async () => {
    const f = mdInp.files?.[0];
    if (!f) return;
    if (f.name.toLowerCase().endsWith('.pptx')) {
      try {
        const imported = await importPptx(f);
        if (imported.length) {
          deck.slides = imported;
          if (!deck.title || deck.title === 'Untitled Deck') deck.title = f.name.replace(/\.pptx$/i, '');
          activeIdx = 0;
          renderAll();
          scheduleSave();
          toast(`Imported ${deck.slides.length} slide(s) from .pptx`, 'ok');
        }
      } catch (err: any) {
        toast(err?.message || 'Could not import .pptx', 'err');
      }
      mdInp.value = '';
      return;
    }
    const raw = await f.text();
    const blocks = raw.split(/\n---+\n/).map((b) => b.trim()).filter(Boolean);
    deck.slides = blocks.map((b, i) => {
      const lines = b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const title = (lines[0] || `Slide ${i + 1}`).replace(/^#+\s*/, '');
      const bullets = lines.slice(1).filter((l) => /^[-*]\s+/.test(l)).map((l) => l.replace(/^[-*]\s+/, ''));
      const sub = lines.slice(1).find((l) => !/^[-*]\s+/.test(l) && !l.startsWith('>')) || '';
      return { id: uid('sl'), layout: i === 0 ? 'hero' : bullets.length ? 'bullets' : 'hero', title, subtitle: sub, bullets, notes: '' };
    });
    activeIdx = 0;
    renderAll();
    scheduleSave();
    toast(`Imported ${deck.slides.length} slides`, 'ok');
    mdInp.value = '';
  });

  renderAll();
  registerWebMcpTools();
}

init();
