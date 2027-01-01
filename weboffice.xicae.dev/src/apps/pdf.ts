import '../styles/tokens.css';
import '../styles/shell.css';
import { PDFDocument, PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup, rgb, degrees, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Layers,
  Scissors,
  RotateCw,
  Stamp,
  PenTool,
  Image as ImageIcon,
  Hash,
  FileSearch,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  ChevronLeft,
  AlignCenter,
  Sparkles,
  Highlighter,
  CheckSquare,
  GitCompare,
} from 'lucide';
import { escapeHtml, iconSvg, mountShell, registerWebMcpTools, toast } from '../core/ui';
import { consumePendingPdf, formatBytes, safeFilename, triggerDownload } from '../core/storage';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type PdfTool = 'merge' | 'organize' | 'split' | 'rotate' | 'watermark' | 'sign' | 'redact' | 'forms' | 'extract' | 'images' | 'header' | 'numbers' | 'optimize' | 'compare' | 'inspect';

const TOOL_META: Record<PdfTool, { label: string; title: string; desc: string; cta: string; icon: any }> = {
  merge: { label: 'Merge', title: 'Merge Multiple PDFs', desc: 'Combine multiple PDF documents into a single organized file in any order.', cta: 'Merge & Download', icon: Layers },
  organize: { label: 'Organize', title: 'Visual Page Organizer', desc: 'Reorder, rotate individual pages, or remove unwanted pages visually.', cta: 'Export Organized PDF', icon: Layers },
  split: { label: 'Split', title: 'Split, Extract or Delete Pages', desc: 'Extract ranges, remove pages, or burst individual pages out separately.', cta: 'Export PDF', icon: Scissors },
  rotate: { label: 'Rotate', title: 'Rotate Pages', desc: 'Rotate specific pages or the entire document in 90-degree increments.', cta: 'Apply Rotation', icon: RotateCw },
  watermark: { label: 'Watermark', title: 'Text or Image Watermark', desc: 'Stamp a custom text watermark or PNG/JPG logo across every page.', cta: 'Apply Watermark', icon: Stamp },
  sign: { label: 'Sign', title: 'Sign & Annotate Page', desc: 'Draw, type, or upload a signature or text note and click the page preview to place it anywhere.', cta: 'Place Signature', icon: PenTool },
  redact: { label: 'Redact & Draw', title: 'Redact, Highlight & Markup', desc: 'Drag blackout boxes over sensitive areas, add yellow highlights, or draw freehand ink baked into the PDF.', cta: 'Apply & Export PDF', icon: Highlighter },
  forms: { label: 'Fill Forms', title: 'Fill Interactive PDF Forms', desc: 'Inspect fillable text fields, checkboxes, dropdowns, and radio groups directly in your PDF.', cta: 'Save Filled PDF', icon: CheckSquare },
  extract: { label: 'PDF → PNG/Text', title: 'Export PDF Pages as Images or Text', desc: 'Render crisp PNG/JPG pages or extract clean readable text directly from a PDF.', cta: 'Export Pages', icon: ImageIcon },
  images: { label: 'Images → PDF', title: 'Convert Images to PDF', desc: 'Bundle PNG, JPEG, or WebP images into a print-ready PDF.', cta: 'Create PDF', icon: ImageIcon },
  header: { label: 'Header', title: 'Stamp Header & Footer', desc: 'Add clean running header and footer text across every page.', cta: 'Apply Stamp', icon: AlignCenter },
  numbers: { label: 'Numbers', title: 'Add Page Numbers', desc: 'Insert crisp page numbering with custom format and starting number.', cta: 'Add Numbers', icon: Hash },
  optimize: { label: 'Optimize', title: 'Compress & Optimize PDF', desc: 'Flatten forms, recompress heavy embedded raster pages, and compact stream structure.', cta: 'Compress & Save PDF', icon: Sparkles },
  compare: { label: 'Compare', title: 'Compare Two PDFs', desc: 'Diff extracted text page-by-page across two PDF revisions cleanly.', cta: 'Compare PDFs', icon: GitCompare },
  inspect: { label: 'Metadata', title: 'Metadata & Properties', desc: 'Inspect page sizes and update title, author, subject, and keywords.', cta: 'Save Metadata', icon: FileSearch },
};

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

async function fileToPngBytes(file: File): Promise<ArrayBuffer> {
  if (file.type === 'image/png') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d')!.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob((blob) => {
        if (!blob) reject(new Error('Image conversion failed'));
        else blob.arrayBuffer().then(resolve);
      }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not decode image')); };
    img.src = url;
  });
}

function parsePageRanges(spec: string, totalPages: number): number[] {
  const out = new Set<number>();
  for (const part of spec.split(',')) {
    const t = part.trim();
    if (!t) continue;
    const m = t.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Math.max(1, Math.min(totalPages, Number(m[1])));
      const b = Math.max(1, Math.min(totalPages, Number(m[2])));
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.add(i - 1);
    } else if (/^\d+$/.test(t)) {
      const n = Number(t);
      if (n >= 1 && n <= totalPages) out.add(n - 1);
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

async function init() {
  const shell = await mountShell({ activeApp: 'pdf', scrollable: true, customHeader: true });
  registerWebMcpTools();

  const style = document.createElement('style');
  style.textContent = `
    .pf-wrap { width: 100%; max-width: 1060px; margin: 0 auto; padding: 24px 18px 48px; display: flex; flex-direction: column; gap: 18px; }
    .pf-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .pf-header-left { display: flex; align-items: center; gap: 14px; }
    .pf-h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: var(--ink-bright); line-height: 1.15; }
    .pf-sub { margin: 2px 0 0; font-size: 12.5px; color: var(--ink-muted); }
    .pf-tabs { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
    .pf-tabs::-webkit-scrollbar { display: none; }
    .pf-tab {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      height: 36px; padding: 0 13px; flex: 1 0 auto; border-radius: 999px;
      border: 1px solid var(--border); background: var(--bg-pill-grad);
      font-size: 12px; font-weight: 500; color: var(--ink-secondary); white-space: nowrap;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 12px rgba(0,0,0,0.45);
      transition: border-color var(--t-fast), color var(--t-fast), background var(--t-fast), transform var(--t-fast);
    }
    .pf-tab svg { width: 13px; height: 13px; opacity: 0.78; }
    .pf-tab:hover { color: var(--ink-bright); border-color: var(--border-strong); background: var(--bg-pill-hover); transform: translateY(-1px); }
    .pf-tab.is-active { color: #050507; background: var(--cta-bg); border-color: rgba(255,255,255,0.85); font-weight: 700; box-shadow: 0 6px 20px rgba(255,255,255,0.12), inset 0 1px 0 #ffffff; }
    .pf-tab.is-active svg { color: #050507; opacity: 1; }
    .pf-stack { position: relative; }
    .pf-stack::before { content: ""; position: absolute; inset: 8px 16px -8px; border-radius: 22px; background: var(--bg-surface); border: 1px solid var(--border); opacity: 0.52; pointer-events: none; }
    .pf-card { position: relative; z-index: 1; padding: 26px; border-radius: 22px; border: 1px solid var(--border-strong); border-top-color: rgba(255,255,255,0.18); background: var(--bg-surface-grad); box-shadow: var(--shadow-stack); display: flex; flex-direction: column; gap: 18px; }
    .pf-card-h { margin: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.02em; color: var(--ink-bright); }
    .pf-card-p { margin: 3px 0 0; font-size: 12.5px; color: var(--ink-secondary); }
    .pf-drop { border: 1.5px dashed var(--border-strong); border-radius: 16px; padding: 34px 20px; text-align: center; cursor: pointer; background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.005)); display: flex; flex-direction: column; align-items: center; gap: 9px; transition: border-color var(--t-fast), background var(--t-fast); }
    .pf-drop:hover, .pf-drop.is-over { border-color: rgba(255,255,255,0.45); background: rgba(255,255,255,0.05); }
    .pf-drop-icon { width: 44px; height: 44px; border-radius: 13px; border: 1px solid var(--border-strong); background: var(--bg-pill-grad); display: grid; place-items: center; color: var(--ink-bright); box-shadow: inset 0 1px 0 rgba(255,255,255,0.1); }
    .pf-drop-title { font-size: 13.5px; font-weight: 600; color: var(--ink-bright); }
    .pf-drop-link { color: var(--ink-bright); text-decoration: underline; text-underline-offset: 3px; }
    .pf-drop-hint { font-size: 12px; color: var(--ink-muted); }
    .pf-list-box { border: 1px solid var(--border); border-radius: 14px; background: rgba(0, 0, 0, 0.55); overflow: hidden; }
    .pf-empty-row { padding: 20px; text-align: center; font-size: 12.5px; color: var(--ink-muted); }
    .pf-file-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--border); font-size: 12.5px; }
    .pf-file-row:last-child { border-bottom: none; }
    .pf-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
    .pf-field { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--ink-secondary); }
    .pf-sig-pad { width: 100%; height: 150px; background: #ffffff; border: 1px solid var(--border-strong); border-radius: 12px; cursor: crosshair; touch-action: none; }
    .pf-mode-row { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: var(--bg-pill-grad); border: 1px solid var(--border); width: fit-content; flex-wrap: wrap; }
    .pf-mode-btn { height: 28px; padding: 0 13px; border-radius: 999px; font-size: 12px; color: var(--ink-secondary); transition: background var(--t-fast), color var(--t-fast); }
    .pf-mode-btn.is-active { background: var(--cta-bg); color: #050507; font-weight: 700; }
    .pf-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 10px; padding: 12px; border-radius: 14px; border: 1px solid var(--border); background: rgba(0, 0, 0, 0.55); max-height: 360px; overflow-y: auto; }
    .pf-thumb-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 7px; border-radius: 11px; border: 1px solid var(--border); background: var(--bg-surface); cursor: pointer; transition: border-color var(--t-fast), transform var(--t-fast); }
    .pf-thumb-card:hover { border-color: var(--border-strong); transform: translateY(-1px); }
    .pf-thumb-card.is-sel { border-color: #ffffff; box-shadow: 0 0 0 1px rgba(255,255,255,0.45); background: var(--bg-elevated); }
    .pf-thumb-card canvas { width: 100%; height: auto; border-radius: 6px; background: #ffffff; display: block; transition: transform 150ms ease; }
    .pf-thumb-num { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-secondary); }
    .pf-org-acts { display: flex; gap: 3px; width: 100%; justify-content: center; }
    .pf-org-btn { height: 22px; padding: 0 5px; border-radius: 6px; border: 1px solid var(--border); background: rgba(255,255,255,0.04); color: var(--ink-secondary); font-size: 10.5px; }
    .pf-org-btn:hover { background: var(--bg-active); color: var(--ink-bright); }
    .pf-sign-stage { position: relative; width: 100%; max-width: 440px; margin: 0 auto; border-radius: 12px; overflow: hidden; border: 1px solid var(--border-strong); cursor: crosshair; background: #ffffff; }
    .pf-sign-stage canvas { width: 100%; height: auto; display: block; }
    .pf-sign-pin { position: absolute; width: 18px; height: 18px; border-radius: 50%; border: 2px solid #050507; background: rgba(255,255,255,0.92); box-shadow: 0 0 0 2px rgba(255,255,255,0.55); transform: translate(-50%,-50%); pointer-events: none; }
    .pf-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-top: 14px; border-top: 1px solid var(--border); }
    @media (max-width: 640px) {
      .pf-card { padding: 18px; border-radius: 18px; }
      .pf-drop { padding: 26px 16px; }
    }
  `;
  document.head.appendChild(style);

  const main = document.createElement('main');
  main.className = 'pf-wrap';
  main.innerHTML = `
    <header class="pf-header">
      <div class="pf-header-left">
        <a href="/" class="wo-back-btn" aria-label="Back to WebOffice">${iconSvg(ChevronLeft, 16)}</a>
        <div>
          <h1 class="pf-h1">PDF Studio</h1>
          <p class="pf-sub">Assemble, Sign &amp; Transform Documents</p>
        </div>
      </div>
      <a href="/" class="wo-btn" style="height:32px;border-radius:999px;">Suite</a>
    </header>
    <nav class="pf-tabs" id="pfTabs" aria-label="PDF tools"></nav>
    <div class="pf-stack"><section class="pf-card" id="pfPanel"></section></div>
  `;
  shell.root.appendChild(main);

  const toolKeys: PdfTool[] = ['merge', 'organize', 'split', 'rotate', 'watermark', 'sign', 'redact', 'forms', 'extract', 'images', 'header', 'numbers', 'optimize', 'compare', 'inspect'];
  const pendingFromHome = await consumePendingPdf();
  let sharedPdfFile: File | null = pendingFromHome;
  let activeTool: PdfTool = pendingFromHome ? 'organize' : 'merge';
  const mergeFiles: File[] = [];
  const imageFiles: File[] = [];

  const tabsEl = main.querySelector<HTMLElement>('#pfTabs')!;
  const panelEl = main.querySelector<HTMLElement>('#pfPanel')!;

  const bindDrop = (zone: HTMLElement, onFiles: (files: FileList) => void) => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('is-over');
      if (e.dataTransfer?.files?.length) onFiles(e.dataTransfer.files);
    });
  };

  const renderTabs = () => {
    tabsEl.innerHTML = toolKeys
      .map((k) => {
        const m = TOOL_META[k];
        return `<button type="button" class="pf-tab ${activeTool === k ? 'is-active' : ''}" data-t="${k}">${iconSvg(m.icon, 13)}<span>${m.label}</span></button>`;
      })
      .join('');
    tabsEl.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) =>
      b.addEventListener('click', () => {
        activeTool = b.dataset.t as PdfTool;
        renderTabs();
        renderPanel();
      })
    );
  };

  const renderPanel = () => {
    const meta = TOOL_META[activeTool];
    const headerHtml = `<div><h2 class="pf-card-h">${meta.title}</h2><p class="pf-card-p">${meta.desc}</p></div>`;

    if (activeTool === 'merge') {
      panelEl.innerHTML = `
        ${headerHtml}
        <div class="pf-drop" id="mDrop">
          <div class="pf-drop-icon">${iconSvg(Plus, 20)}</div>
          <div class="pf-drop-title">Drop PDF files here, or <span class="pf-drop-link">tap to browse</span></div>
          <div class="pf-drop-hint">Select 2 or more PDFs to combine</div>
          <input type="file" id="mInp" accept=".pdf,application/pdf" multiple class="hidden"/>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div id="mCount" class="mono" style="font-size:11px;color:var(--ink-muted);">0 files added</div>
          <div class="pf-list-box" id="mList"></div>
        </div>
        <div class="pf-foot">
          <input class="wo-input" id="mOut" value="merged_document.pdf" style="width:210px;border-radius:999px;padding:0 14px;"/>
          <button type="button" class="wo-btn wo-btn-primary" id="mGo" style="height:36px;padding:0 18px;">${iconSvg(Download, 13)}<span>${meta.cta}</span></button>
        </div>
      `;
      const drawList = () => {
        panelEl.querySelector('#mCount')!.textContent = `${mergeFiles.length} ${mergeFiles.length === 1 ? 'file' : 'files'} added`;
        panelEl.querySelector('#mList')!.innerHTML = mergeFiles.length
          ? mergeFiles.map((f, i) => `<div class="pf-file-row"><span>${escapeHtml(f.name)} <span class="mono" style="color:var(--ink-muted);font-size:11px;">(${formatBytes(f.size)})</span></span><div style="display:flex;gap:3px;"><button class="wo-icon-btn" data-up="${i}">${iconSvg(ArrowUp, 12)}</button><button class="wo-icon-btn" data-dn="${i}">${iconSvg(ArrowDown, 12)}</button><button class="wo-icon-btn" data-rm="${i}">${iconSvg(Trash2, 12)}</button></div></div>`).join('')
          : `<div class="pf-empty-row">No PDF files selected yet.</div>`;
        panelEl.querySelectorAll<HTMLButtonElement>('[data-up]').forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.dataset.up); if (i > 0) { [mergeFiles[i - 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i - 1]]; drawList(); }
        }));
        panelEl.querySelectorAll<HTMLButtonElement>('[data-dn]').forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.dataset.dn); if (i < mergeFiles.length - 1) { [mergeFiles[i + 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i + 1]]; drawList(); }
        }));
        panelEl.querySelectorAll<HTMLButtonElement>('[data-rm]').forEach((b) => b.addEventListener('click', () => { mergeFiles.splice(Number(b.dataset.rm), 1); drawList(); }));
      };
      const inp = panelEl.querySelector<HTMLInputElement>('#mInp')!;
      const drop = panelEl.querySelector<HTMLElement>('#mDrop')!;
      drop.addEventListener('click', () => inp.click());
      bindDrop(drop, (files) => { mergeFiles.push(...Array.from(files)); drawList(); });
      inp.addEventListener('change', () => { if (inp.files) mergeFiles.push(...Array.from(inp.files)); inp.value = ''; drawList(); });
      panelEl.querySelector('#mGo')?.addEventListener('click', async () => {
        if (mergeFiles.length < 2) { toast('Add at least 2 PDFs', 'err'); return; }
        try {
          const out = await PDFDocument.create();
          for (const f of mergeFiles) {
            const src = await PDFDocument.load(await f.arrayBuffer());
            (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
          }
          const bytes = await out.save();
          triggerDownload(new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }), safeFilename((panelEl.querySelector('#mOut') as HTMLInputElement).value, 'pdf'));
          toast(`Merged ${mergeFiles.length} PDFs (${out.getPageCount()} pages)`, 'ok');
        } catch (err: any) { toast(err?.message || 'Merge failed', 'err'); }
      });
      drawList();
      return;
    }

    if (activeTool === 'images') {
      panelEl.innerHTML = `
        ${headerHtml}
        <div class="pf-drop" id="iDrop">
          <div class="pf-drop-icon">${iconSvg(ImageIcon, 20)}</div>
          <div class="pf-drop-title">Drop PNG, JPG, or WebP images here, or <span class="pf-drop-link">tap to browse</span></div>
          <div class="pf-drop-hint">Automatically fitted and centered onto each page</div>
          <input type="file" id="iInp" accept="image/png,image/jpeg,image/webp" multiple class="hidden"/>
        </div>
        <div class="pf-grid">
          <label class="pf-field">Page Size<select class="wo-select" id="iSize" style="border-radius:10px;height:36px;"><option value="A4">A4</option><option value="Letter">Letter</option><option value="Fit">Fit to Image</option></select></label>
          <label class="pf-field">Orientation<select class="wo-select" id="iOrient" style="border-radius:10px;height:36px;"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
          <label class="pf-field">Margin (pt)<input class="wo-input mono" id="iMargin" type="number" min="0" max="100" value="28" style="height:36px;"/></label>
          <label class="pf-field">Output Filename<input class="wo-input" id="iOut" value="images.pdf" style="height:36px;"/></label>
        </div>
        <div class="pf-list-box" id="iList"></div>
        <div class="pf-foot" style="justify-content:flex-end;">
          <button type="button" class="wo-btn wo-btn-primary" id="iGo" style="height:36px;padding:0 18px;">${iconSvg(Download, 13)}<span>${meta.cta}</span></button>
        </div>
      `;
      const drawList = () => {
        panelEl.querySelector('#iList')!.innerHTML = imageFiles.length
          ? imageFiles.map((f, i) => `<div class="pf-file-row"><span>${escapeHtml(f.name)} <span class="mono" style="color:var(--ink-muted);font-size:11px;">(${formatBytes(f.size)})</span></span><button class="wo-icon-btn" data-irm="${i}">${iconSvg(Trash2, 12)}</button></div>`).join('')
          : `<div class="pf-empty-row">No images selected yet.</div>`;
        panelEl.querySelectorAll<HTMLButtonElement>('[data-irm]').forEach((b) => b.addEventListener('click', () => { imageFiles.splice(Number(b.dataset.irm), 1); drawList(); }));
      };
      const inp = panelEl.querySelector<HTMLInputElement>('#iInp')!;
      const drop = panelEl.querySelector<HTMLElement>('#iDrop')!;
      drop.addEventListener('click', () => inp.click());
      bindDrop(drop, (files) => { imageFiles.push(...Array.from(files)); drawList(); });
      inp.addEventListener('change', () => { if (inp.files) imageFiles.push(...Array.from(inp.files)); inp.value = ''; drawList(); });
      panelEl.querySelector('#iGo')?.addEventListener('click', async () => {
        if (!imageFiles.length) { toast('Select at least 1 image', 'err'); return; }
        try {
          const doc = await PDFDocument.create();
          const sz = (panelEl.querySelector('#iSize') as HTMLSelectElement).value;
          const land = (panelEl.querySelector('#iOrient') as HTMLSelectElement).value === 'landscape';
          const margin = Math.max(0, Number((panelEl.querySelector('#iMargin') as HTMLInputElement).value) || 0);
          for (const f of imageFiles) {
            const img = f.type === 'image/jpeg'
              ? await doc.embedJpg(await f.arrayBuffer())
              : await doc.embedPng(await fileToPngBytes(f));
            if (sz === 'Fit') {
              const p = doc.addPage([img.width, img.height]);
              p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
            } else {
              let [pw, ph] = sz === 'Letter' ? [612, 792] : [595.28, 841.89];
              if (land) [pw, ph] = [ph, pw];
              const p = doc.addPage([pw, ph]);
              const scale = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
              const w = img.width * scale;
              const h = img.height * scale;
              p.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
            }
          }
          const pdfBytes = await doc.save();
          triggerDownload(new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' }), safeFilename((panelEl.querySelector('#iOut') as HTMLInputElement).value, 'pdf'));
          toast(`Created ${doc.getPageCount()}-page PDF`, 'ok');
        } catch (err: any) { toast(err?.message || 'Conversion failed', 'err'); }
      });
      drawList();
      return;
    }

    if (activeTool === 'compare') {
      let fileA: File | null = sharedPdfFile;
      let fileB: File | null = null;
      panelEl.innerHTML = `
        ${headerHtml}
        <div class="pf-grid">
          <div class="pf-drop" id="cmpDropA" style="padding:18px 12px;">
            <div class="pf-drop-title" style="font-size:13px;">PDF A (Original)</div>
            <div class="pf-drop-hint" id="cmpHintA">${fileA ? escapeHtml(`${fileA.name} (${formatBytes(fileA.size)})`) : 'Drop or tap to select'}</div>
            <input type="file" id="cmpInpA" accept=".pdf,application/pdf" class="hidden"/>
          </div>
          <div class="pf-drop" id="cmpDropB" style="padding:18px 12px;">
            <div class="pf-drop-title" style="font-size:13px;">PDF B (Revised)</div>
            <div class="pf-drop-hint" id="cmpHintB">Drop or tap to select</div>
            <input type="file" id="cmpInpB" accept=".pdf,application/pdf" class="hidden"/>
          </div>
        </div>
        <div id="cmpOut" class="pf-list-box" style="padding:12px;max-height:360px;font-family:var(--font-mono);font-size:11.5px;display:grid;gap:8px;">
          <div class="pf-empty-row">Load two PDFs above and click Compare PDFs.</div>
        </div>
        <div class="pf-foot" style="justify-content:flex-end;">
          <button type="button" class="wo-btn wo-btn-primary" id="cmpGo" style="height:36px;padding:0 18px;">${iconSvg(GitCompare, 13)}<span>${meta.cta}</span></button>
        </div>
      `;
      const bindPick = (dropId: string, inpId: string, hintId: string, setter: (f: File) => void) => {
        const drop = panelEl.querySelector<HTMLElement>(dropId)!;
        const inp = panelEl.querySelector<HTMLInputElement>(inpId)!;
        const hint = panelEl.querySelector<HTMLElement>(hintId)!;
        const take = (f?: File) => { if (!f) return; setter(f); hint.textContent = `${f.name} (${formatBytes(f.size)})`; hint.style.color = 'var(--ink-bright)'; };
        drop.addEventListener('click', () => inp.click());
        bindDrop(drop, (files) => take(files[0]));
        inp.addEventListener('change', () => take(inp.files?.[0]));
      };
      bindPick('#cmpDropA', '#cmpInpA', '#cmpHintA', (f) => { fileA = f; sharedPdfFile = f; });
      bindPick('#cmpDropB', '#cmpInpB', '#cmpHintB', (f) => { fileB = f; });
      const extractPages = async (f: File): Promise<string[]> => {
        const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
        const pages: string[] = [];
        for (let p = 1; p <= doc.numPages; p++) {
          const pg = await doc.getPage(p);
          const tc = await pg.getTextContent();
          pages.push(tc.items.map((it: any) => it.str || '').join(' ').replace(/\s+/g, ' ').trim());
        }
        return pages;
      };
      panelEl.querySelector('#cmpGo')?.addEventListener('click', async () => {
        if (!fileA || !fileB) { toast('Select both PDF A and PDF B', 'err'); return; }
        const out = panelEl.querySelector<HTMLElement>('#cmpOut')!;
        out.innerHTML = `<div class="pf-empty-row">Comparing text across pages…</div>`;
        try {
          const [pagesA, pagesB] = await Promise.all([extractPages(fileA), extractPages(fileB)]);
          const maxP = Math.max(pagesA.length, pagesB.length);
          const cards: string[] = [];
          let diffCount = 0;
          for (let i = 0; i < maxP; i++) {
            const a = pagesA[i] || '';
            const b = pagesB[i] || '';
            if (a === b) continue;
            diffCount++;
            const wordsA = a.split(/(?<=[.!?])\s+/);
            const wordsB = b.split(/(?<=[.!?])\s+/);
            const setA = new Set(wordsA);
            const setB = new Set(wordsB);
            const removed = wordsA.filter((s) => s && !setB.has(s)).slice(0, 6);
            const added = wordsB.filter((s) => s && !setA.has(s)).slice(0, 6);
            cards.push(`
              <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid var(--border);display:grid;gap:5px;">
                <strong style="color:var(--ink-bright);">Page ${i + 1} changed</strong>
                ${removed.map((s) => `<div style="color:#fda4af;background:rgba(244,63,94,0.12);padding:3px 6px;border-radius:6px;">- ${escapeHtml(s)}</div>`).join('')}
                ${added.map((s) => `<div style="color:#6ee7b7;background:rgba(16,185,129,0.12);padding:3px 6px;border-radius:6px;">+ ${escapeHtml(s)}</div>`).join('')}
              </div>
            `);
          }
          out.innerHTML = cards.length
            ? `<div style="color:var(--ink-secondary);">${diffCount} of ${maxP} page(s) differ (${pagesA.length} vs ${pagesB.length} pages).</div>${cards.join('')}`
            : `<div style="color:#6ee7b7;padding:8px;">Identical extracted text across all ${maxP} page(s).</div>`;
        } catch (err: any) { toast(err?.message || 'Comparison failed', 'err'); }
      });
      return;
    }

    type RedMark = { kind: 'redact' | 'highlight' | 'pen'; pageIdx: number; xPct: number; yPct: number; wPct: number; hPct: number; pts?: Array<{ xPct: number; yPct: number }> };
    type FormEntry = { name: string; kind: 'text' | 'check' | 'dropdown' | 'radio'; value: string | boolean; options?: string[] };

    let selectedFile: File | null = null;
    let wmImgFile: File | null = null;
    let sigMode: 'draw' | 'type' | 'upload' | 'note' = 'draw';
    let sigUploadFile: File | null = null;
    let orgPlan: Array<{ srcIndex: number; rot: number; thumbDataUrl?: string }> = [];
    let signClickPos: { xPct: number; yPct: number } | null = null;
    let loadedBuf: ArrayBuffer | null = null;
    let redMode: RedMark['kind'] = 'redact';
    let redPage = 1;
    const redMarks: RedMark[] = [];
    let redBgImg: ImageData | null = null;
    let formEntries: FormEntry[] = [];

    const controlsHtml =
      activeTool === 'organize'
        ? `<div class="mono" style="font-size:11.5px;color:var(--ink-secondary);">Use ← → to reorder pages, ↻ to rotate 90°, or × to delete pages before exporting.</div>`
        : activeTool === 'redact'
          ? `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <div class="pf-mode-row" id="redModes">
                <button type="button" class="pf-mode-btn is-active" data-rm="redact">Blackout Redact</button>
                <button type="button" class="pf-mode-btn" data-rm="highlight">Yellow Highlight</button>
                <button type="button" class="pf-mode-btn" data-rm="pen">Freehand Ink</button>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <label style="display:flex;align-items:center;gap:5px;font-size:11.5px;color:var(--ink-secondary);">Page <input class="wo-input mono" id="pRedPage" type="number" min="1" value="1" style="width:62px;height:30px;"/></label>
                <button type="button" class="wo-btn" id="pRedUndo" style="height:30px;">Undo</button>
                <button type="button" class="wo-btn" id="pRedClear" style="height:30px;">Clear</button>
              </div>
            </div>
            <div id="pRedStageWrap" class="hidden pf-field">
              <span class="mono" style="font-size:10.5px;color:var(--ink-muted);" id="pRedHint">Drag across the page to place blackout redactions, highlights, or ink strokes.</span>
              <div class="pf-sign-stage" id="pRedStage" style="max-width:620px;touch-action:none;"><canvas id="pRedCanvas"></canvas></div>
            </div>`
          : activeTool === 'forms'
            ? `<div id="pFormWrap" class="pf-list-box" style="padding:12px 14px;display:grid;gap:10px;">
                <div class="pf-empty-row">Drop a fillable PDF above to inspect and fill its form fields.</div>
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink-secondary);">
                <input type="checkbox" id="pFormFlatten"/> Flatten filled form fields into static PDF text on export
              </label>`
        : activeTool === 'extract'
          ? `<div class="pf-grid">
              <label class="pf-field">Export Format<select class="wo-select" id="exFmt" style="border-radius:10px;height:36px;"><option value="png">PNG Images (per page)</option><option value="jpg">JPEG Images (per page)</option><option value="txt">Plain Text (.txt)</option></select></label>
              <label class="pf-field">Page range (blank = all)<input class="wo-input mono" id="pRange" placeholder="e.g. 1-3" style="height:36px;"/></label>
            </div>
            <textarea id="exTextOut" class="wo-input hidden" style="height:160px;padding:10px;font-family:var(--font-mono);font-size:11.5px;resize:vertical;" readonly></textarea>`
          : activeTool === 'split'
            ? `<div class="pf-grid">
                <label class="pf-field">Mode<select class="wo-select" id="pMode" style="border-radius:10px;height:36px;"><option value="extract">Extract pages</option><option value="delete">Delete pages</option><option value="burst">Burst each page</option></select></label>
                <label class="pf-field">Page range (e.g. 1-3, 5)<input class="wo-input mono" id="pRange" value="1" style="height:36px;"/></label>
              </div>`
            : activeTool === 'rotate'
              ? `<div class="pf-grid">
                  <label class="pf-field">Angle<select class="wo-select" id="pAngle" style="border-radius:10px;height:36px;"><option value="90">90° CW</option><option value="180">180°</option><option value="270">270° CW</option></select></label>
                  <label class="pf-field">Pages (blank = all)<input class="wo-input mono" id="pRange" placeholder="e.g. 1-2, 4" style="height:36px;"/></label>
                </div>`
              : activeTool === 'watermark'
                ? `<div class="pf-grid">
                    <label class="pf-field">Watermark text<input class="wo-input" id="pWm" value="CONFIDENTIAL" style="height:36px;"/></label>
                    <label class="pf-field">Opacity (0.05–0.9)<input class="wo-input mono" id="pOp" type="number" step="0.05" min="0.05" max="0.9" value="0.22" style="height:36px;"/></label>
                    <label class="pf-field">Font size<input class="wo-input mono" id="pSize" type="number" value="48" style="height:36px;"/></label>
                    <label class="pf-field">Angle (°)<input class="wo-input mono" id="pWmAngle" type="number" value="35" style="height:36px;"/></label>
                    <label class="pf-field">Color<input class="wo-input" id="pWmColor" type="color" value="#6b7280" style="height:36px;padding:3px;"/></label>
                    <label class="pf-field">Or image stamp (PNG/JPG)<input class="wo-input" id="pWmImg" type="file" accept="image/png,image/jpeg" style="height:36px;padding:5px;"/></label>
                  </div>`
                : activeTool === 'sign'
                  ? `<div class="pf-mode-row" id="sigModes">
                      <button type="button" class="pf-mode-btn is-active" data-sm="draw">Draw</button>
                      <button type="button" class="pf-mode-btn" data-sm="type">Type</button>
                      <button type="button" class="pf-mode-btn" data-sm="upload">Upload PNG</button>
                      <button type="button" class="pf-mode-btn" data-sm="note">Text Note</button>
                    </div>
                    <div id="sigDrawWrap" class="pf-field">
                      <canvas class="pf-sig-pad" id="pSigCanvas" width="760" height="150"></canvas>
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:8px;">
                        <div style="display:flex;align-items:center;gap:6px;">
                          <span style="font-size:11px;color:var(--ink-muted);">Ink:</span>
                          <button type="button" data-ink="#111114" style="width:20px;height:20px;border-radius:50%;background:#111114;border:1px solid var(--border-strong);"></button>
                          <button type="button" data-ink="#1d4ed8" style="width:20px;height:20px;border-radius:50%;background:#1d4ed8;border:1px solid var(--border-strong);"></button>
                          <button type="button" data-ink="#3f3f46" style="width:20px;height:20px;border-radius:50%;background:#3f3f46;border:1px solid var(--border-strong);"></button>
                        </div>
                        <button type="button" class="wo-btn" id="pSigClear" style="height:26px;">Clear</button>
                      </div>
                    </div>
                    <div id="sigTypeWrap" class="hidden pf-field">
                      <input class="wo-input" id="pSigTyped" placeholder="Type full name…" style="height:44px;font-family:Georgia,serif;font-style:italic;font-size:22px;"/>
                    </div>
                    <div id="sigUpWrap" class="hidden pf-field">
                      <input class="wo-input" id="pSigFile" type="file" accept="image/png,image/jpeg" style="height:38px;padding:6px;"/>
                    </div>
                    <div id="sigNoteWrap" class="hidden pf-field">
                      <input class="wo-input" id="pSigNote" placeholder="Annotation text (e.g. Approved 2026-12-22)…" style="height:40px;"/>
                    </div>
                    <div id="pSignStageWrap" class="hidden pf-field">
                      <span class="mono" style="font-size:10.5px;color:var(--ink-muted);">Click anywhere on the page below to set exact placement:</span>
                      <div class="pf-sign-stage" id="pSignStage"><canvas id="pSignStageCanvas"></canvas><div class="pf-sign-pin hidden" id="pSignPin"></div></div>
                    </div>
                    <div class="pf-grid">
                      <label class="pf-field">Page number<input class="wo-input mono" id="pSigPage" type="number" value="1" min="1" style="height:36px;"/></label>
                      <label class="pf-field">Fallback Position<select class="wo-select" id="pSigCorner" style="border-radius:10px;height:36px;"><option value="br">Bottom Right</option><option value="bl">Bottom Left</option><option value="bc">Bottom Center</option></select></label>
                      <label class="pf-field">Width (pt)<input class="wo-input mono" id="pSigW" type="number" value="160" style="height:36px;"/></label>
                    </div>`
                  : activeTool === 'header'
                    ? `<div class="pf-grid">
                        <label class="pf-field">Header text<input class="wo-input" id="pHdrTxt" placeholder="e.g. Company Confidential" style="height:36px;"/></label>
                        <label class="pf-field">Footer text<input class="wo-input" id="pFtrTxt" placeholder="e.g. Prepared 2026" style="height:36px;"/></label>
                        <label class="pf-field">Alignment<select class="wo-select" id="pHfAlign" style="border-radius:10px;height:36px;"><option value="center">Center</option><option value="right">Right</option><option value="left">Left</option></select></label>
                      </div>`
                    : activeTool === 'numbers'
                      ? `<div class="pf-grid">
                          <label class="pf-field">Format<select class="wo-select" id="pNumFmt" style="border-radius:10px;height:36px;"><option value="xofy">Page X of Y</option><option value="x">X</option></select></label>
                          <label class="pf-field">Position<select class="wo-select" id="pNumPos" style="border-radius:10px;height:36px;"><option value="center">Bottom Center</option><option value="right">Bottom Right</option><option value="left">Bottom Left</option></select></label>
                          <label class="pf-field">Start at<input class="wo-input mono" id="pNumStart" type="number" value="1" min="1" style="height:36px;"/></label>
                        </div>`
                      : activeTool === 'optimize'
                        ? `<div class="pf-grid">
                            <label class="pf-field">Compression Mode
                              <select class="wo-select" id="pOptMode" style="border-radius:10px;height:36px;">
                                <option value="balanced">Balanced Compact (150 DPI JPEG + Object Streams)</option>
                                <option value="max">Max Compact (100 DPI JPEG Recompression)</option>
                                <option value="lossless">Lossless Structure Only (Flatten Forms)</option>
                              </select>
                            </label>
                            <div class="pf-field">Output Size<div id="pOptStats" class="mono" style="height:36px;display:flex;align-items:center;padding:0 12px;border-radius:10px;background:rgba(0,0,0,0.45);border:1px solid var(--border);color:var(--ink-secondary);font-size:12px;">Compacts automatically &amp; keeps smaller result</div></div>
                          </div>`
                        : `<div class="pf-grid">
                            <label class="pf-field">Title<input class="wo-input" id="mTitle" style="height:36px;"/></label>
                            <label class="pf-field">Author<input class="wo-input" id="mAuthor" style="height:36px;"/></label>
                            <label class="pf-field">Subject<input class="wo-input" id="mSubj" style="height:36px;"/></label>
                            <label class="pf-field">Keywords<input class="wo-input" id="mKeys" placeholder="comma, separated" style="height:36px;"/></label>
                          </div>
                          <div id="pMetaInfo" class="mono" style="font-size:11.5px;color:var(--ink-muted);"></div>`;

    panelEl.innerHTML = `
      ${headerHtml}
      <div class="pf-drop" id="sDrop">
        <div class="pf-drop-icon">${iconSvg(meta.icon, 20)}</div>
        <div class="pf-drop-title">Drop a PDF file here, or <span class="pf-drop-link">tap to browse</span></div>
        <div class="pf-drop-hint" id="sFileInfo">Select a document to configure options</div>
        <input type="file" id="sInp" accept=".pdf,application/pdf" class="hidden"/>
      </div>
      <div class="pf-thumbs hidden" id="pfThumbs" aria-label="PDF page previews"></div>
      ${controlsHtml}
      <div class="pf-foot" style="justify-content:flex-end;">
        <button type="button" class="wo-btn wo-btn-primary" id="sGo" style="height:36px;padding:0 18px;">${iconSvg(Download, 13)}<span>${meta.cta}</span></button>
      </div>
    `;

    const inp = panelEl.querySelector<HTMLInputElement>('#sInp')!;
    const drop = panelEl.querySelector<HTMLElement>('#sDrop')!;
    const info = panelEl.querySelector<HTMLElement>('#sFileInfo')!;
    const thumbsEl = panelEl.querySelector<HTMLElement>('#pfThumbs')!;
    const selectedThumbPages = new Set<number>();

    const redrawRedactOverlay = (draft?: RedMark) => {
      const cv = panelEl.querySelector<HTMLCanvasElement>('#pRedCanvas');
      if (!cv || !redBgImg) return;
      const ctx = cv.getContext('2d')!;
      ctx.putImageData(redBgImg, 0, 0);
      const list = [...redMarks.filter((m) => m.pageIdx === redPage - 1), ...(draft ? [draft] : [])];
      for (const m of list) {
        if (m.kind === 'redact') {
          ctx.fillStyle = '#000000';
          ctx.fillRect(m.xPct * cv.width, m.yPct * cv.height, m.wPct * cv.width, m.hPct * cv.height);
        } else if (m.kind === 'highlight') {
          ctx.fillStyle = 'rgba(250, 217, 38, 0.38)';
          ctx.fillRect(m.xPct * cv.width, m.yPct * cv.height, m.wPct * cv.width, m.hPct * cv.height);
        } else if (m.kind === 'pen' && m.pts && m.pts.length > 1) {
          ctx.strokeStyle = '#111114';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(m.pts[0].xPct * cv.width, m.pts[0].yPct * cv.height);
          for (let i = 1; i < m.pts.length; i++) ctx.lineTo(m.pts[i].xPct * cv.width, m.pts[i].yPct * cv.height);
          ctx.stroke();
        }
      }
      const hint = panelEl.querySelector<HTMLElement>('#pRedHint');
      if (hint) hint.textContent = `Page ${redPage} · ${redMarks.length} mark(s) queued — drag to add more`;
    };

    const renderRedactStage = async (pageNo: number) => {
      if (!loadedBuf || activeTool !== 'redact') return;
      const wrap = panelEl.querySelector<HTMLElement>('#pRedStageWrap');
      const cv = panelEl.querySelector<HTMLCanvasElement>('#pRedCanvas');
      if (!wrap || !cv) return;
      try {
        const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(loadedBuf.slice(0)) }).promise;
        const clamped = Math.max(1, Math.min(pdfDoc.numPages, pageNo));
        redPage = clamped;
        const pageInp = panelEl.querySelector<HTMLInputElement>('#pRedPage');
        if (pageInp) pageInp.value = String(clamped);
        const page = await pdfDoc.getPage(clamped);
        const vp = page.getViewport({ scale: 1.25 });
        cv.width = Math.max(1, Math.floor(vp.width));
        cv.height = Math.max(1, Math.floor(vp.height));
        const ctx = cv.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport: vp, canvas: cv }).promise;
        redBgImg = ctx.getImageData(0, 0, cv.width, cv.height);
        wrap.classList.remove('hidden');
        redrawRedactOverlay();
      } catch { /* ignore */ }
    };

    const renderFormInspector = () => {
      const wrap = panelEl.querySelector<HTMLElement>('#pFormWrap');
      if (!wrap) return;
      if (!formEntries.length) {
        wrap.innerHTML = `<div class="pf-empty-row">No interactive AcroForm fields detected in this PDF.</div>`;
        return;
      }
      wrap.innerHTML = formEntries
        .map((fe, idx) => {
          if (fe.kind === 'check') {
            return `<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;padding:6px 4px;border-bottom:1px solid var(--border);"><span class="mono" style="color:var(--ink-secondary);">${escapeHtml(fe.name)}</span><input type="checkbox" data-ff-idx="${idx}" ${fe.value ? 'checked' : ''}/></label>`;
          }
          if ((fe.kind === 'dropdown' || fe.kind === 'radio') && fe.options?.length) {
            return `<label class="pf-field"><span class="mono">${escapeHtml(fe.name)}</span><select class="wo-select" data-ff-idx="${idx}" style="height:34px;border-radius:8px;">${fe.options.map((o) => `<option value="${escapeHtml(o)}" ${fe.value === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}</select></label>`;
          }
          return `<label class="pf-field"><span class="mono">${escapeHtml(fe.name)}</span><input class="wo-input" data-ff-idx="${idx}" value="${escapeHtml(String(fe.value || ''))}" style="height:34px;"/></label>`;
        })
        .join('');
      wrap.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-ff-idx]').forEach((el) => {
        el.addEventListener('change', () => {
          const i = Number(el.dataset.ffIdx);
          const entry = formEntries[i];
          if (!entry) return;
          entry.value = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el.value;
        });
      });
    };

    const renderSignStage = async (pageNo: number) => {
      if (!loadedBuf || activeTool !== 'sign') return;
      const stageWrap = panelEl.querySelector<HTMLElement>('#pSignStageWrap');
      const stageCv = panelEl.querySelector<HTMLCanvasElement>('#pSignStageCanvas');
      if (!stageWrap || !stageCv) return;
      try {
        const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(loadedBuf.slice(0)) }).promise;
        const clamped = Math.max(1, Math.min(pdfDoc.numPages, pageNo));
        const page = await pdfDoc.getPage(clamped);
        const vp = page.getViewport({ scale: 1.1 });
        stageCv.width = Math.max(1, Math.floor(vp.width));
        stageCv.height = Math.max(1, Math.floor(vp.height));
        await page.render({ canvasContext: stageCv.getContext('2d')!, viewport: vp, canvas: stageCv }).promise;
        stageWrap.classList.remove('hidden');
      } catch { /* ignore */ }
    };

    const drawOrganizeThumbs = () => {
      thumbsEl.innerHTML = '';
      thumbsEl.classList.toggle('hidden', !orgPlan.length);
      orgPlan.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'pf-thumb-card';
        card.innerHTML = `
          ${item.thumbDataUrl ? `<img src="${item.thumbDataUrl}" alt="" style="width:100%;border-radius:6px;background:#fff;display:block;transform:rotate(${item.rot}deg);"/>` : ''}
          <span class="pf-thumb-num">Orig p${item.srcIndex + 1}</span>
          <div class="pf-org-acts">
            <button type="button" class="pf-org-btn" data-ol="${idx}" title="Move left">←</button>
            <button type="button" class="pf-org-btn" data-orot="${idx}" title="Rotate 90°">↻</button>
            <button type="button" class="pf-org-btn" data-or="${idx}" title="Move right">→</button>
            <button type="button" class="pf-org-btn" data-odel="${idx}" title="Remove" style="color:#fb7185;">×</button>
          </div>
        `;
        card.querySelector('[data-ol]')?.addEventListener('click', () => { if (idx > 0) { [orgPlan[idx - 1], orgPlan[idx]] = [orgPlan[idx], orgPlan[idx - 1]]; drawOrganizeThumbs(); } });
        card.querySelector('[data-or]')?.addEventListener('click', () => { if (idx < orgPlan.length - 1) { [orgPlan[idx + 1], orgPlan[idx]] = [orgPlan[idx], orgPlan[idx + 1]]; drawOrganizeThumbs(); } });
        card.querySelector('[data-orot]')?.addEventListener('click', () => { item.rot = (item.rot + 90) % 360; drawOrganizeThumbs(); });
        card.querySelector('[data-odel]')?.addEventListener('click', () => { if (orgPlan.length > 1) { orgPlan.splice(idx, 1); drawOrganizeThumbs(); } });
        thumbsEl.appendChild(card);
      });
    };

    const renderPdfThumbnails = async (buf: ArrayBuffer) => {
      thumbsEl.innerHTML = '';
      thumbsEl.classList.remove('hidden');
      try {
        const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
        if (activeTool === 'organize') {
          orgPlan = [];
          const limit = Math.min(pdfDoc.numPages, 32);
          for (let pageNo = 1; pageNo <= limit; pageNo++) {
            const page = await pdfDoc.getPage(pageNo);
            const vp = page.getViewport({ scale: 0.25 });
            const cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.floor(vp.width));
            cv.height = Math.max(1, Math.floor(vp.height));
            await page.render({ canvasContext: cv.getContext('2d')!, viewport: vp, canvas: cv }).promise;
            orgPlan.push({ srcIndex: pageNo - 1, rot: 0, thumbDataUrl: cv.toDataURL('image/png') });
          }
          drawOrganizeThumbs();
          return;
        }
        const limit = Math.min(pdfDoc.numPages, 24);
        for (let pageNo = 1; pageNo <= limit; pageNo++) {
          const page = await pdfDoc.getPage(pageNo);
          const vp = page.getViewport({ scale: 0.28 });
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'pf-thumb-card';
          card.dataset.page = String(pageNo);
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.floor(vp.width));
          cv.height = Math.max(1, Math.floor(vp.height));
          await page.render({ canvasContext: cv.getContext('2d')!, viewport: vp, canvas: cv }).promise;
          const lbl = document.createElement('span');
          lbl.className = 'pf-thumb-num';
          lbl.textContent = `Page ${pageNo}`;
          card.append(cv, lbl);
          card.addEventListener('click', () => {
            const sigPg = panelEl.querySelector<HTMLInputElement>('#pSigPage');
            const redPg = panelEl.querySelector<HTMLInputElement>('#pRedPage');
            const rangeInp = panelEl.querySelector<HTMLInputElement>('#pRange');
            if (redPg) {
              redPg.value = String(pageNo);
              thumbsEl.querySelectorAll('.pf-thumb-card').forEach((c) => c.classList.remove('is-sel'));
              card.classList.add('is-sel');
              void renderRedactStage(pageNo);
            } else if (sigPg) {
              sigPg.value = String(pageNo);
              thumbsEl.querySelectorAll('.pf-thumb-card').forEach((c) => c.classList.remove('is-sel'));
              card.classList.add('is-sel');
              void renderSignStage(pageNo);
            } else if (rangeInp) {
              if (selectedThumbPages.has(pageNo)) selectedThumbPages.delete(pageNo);
              else selectedThumbPages.add(pageNo);
              card.classList.toggle('is-sel', selectedThumbPages.has(pageNo));
              rangeInp.value = Array.from(selectedThumbPages).sort((a, b) => a - b).join(', ');
            }
          });
          thumbsEl.appendChild(card);
        }
        if (pdfDoc.numPages > limit) {
          const note = document.createElement('div');
          note.className = 'pf-thumb-num';
          note.style.cssText = 'grid-column:1/-1;text-align:center;padding:6px;';
          note.textContent = `Showing first ${limit} of ${pdfDoc.numPages} pages`;
          thumbsEl.appendChild(note);
        }
      } catch {
        thumbsEl.classList.add('hidden');
      }
    };

    const loadSingleFile = async (file: File) => {
      sharedPdfFile = file;
      selectedFile = file;
      selectedThumbPages.clear();
      signClickPos = null;
      redMarks.length = 0;
      formEntries = [];
      try {
        const buf = await file.arrayBuffer();
        loadedBuf = buf;
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        info.style.color = 'var(--ink-bright)';
        info.textContent = `${file.name} · ${doc.getPageCount()} pages · ${formatBytes(file.size)}`;
        if (activeTool === 'inspect') {
          (panelEl.querySelector('#mTitle') as HTMLInputElement).value = doc.getTitle() || '';
          (panelEl.querySelector('#mAuthor') as HTMLInputElement).value = doc.getAuthor() || '';
          (panelEl.querySelector('#mSubj') as HTMLInputElement).value = doc.getSubject() || '';
          (panelEl.querySelector('#mKeys') as HTMLInputElement).value = doc.getKeywords() || '';
          const p0 = doc.getPage(0).getSize();
          panelEl.querySelector('#pMetaInfo')!.textContent = `Page 1 size: ${Math.round(p0.width)}×${Math.round(p0.height)} pt · ${doc.getPageCount()} pages`;
        } else if (activeTool === 'forms') {
          try {
            const fields = doc.getForm().getFields();
            for (const f of fields) {
              if (f instanceof PDFTextField) formEntries.push({ name: f.getName(), kind: 'text', value: f.getText() || '' });
              else if (f instanceof PDFCheckBox) formEntries.push({ name: f.getName(), kind: 'check', value: f.isChecked() });
              else if (f instanceof PDFDropdown) formEntries.push({ name: f.getName(), kind: 'dropdown', value: f.getSelected()[0] || '', options: f.getOptions() });
              else if (f instanceof PDFRadioGroup) formEntries.push({ name: f.getName(), kind: 'radio', value: f.getSelected() || '', options: f.getOptions() });
            }
          } catch { /* ignore malformed form */ }
          renderFormInspector();
        }
        void renderPdfThumbnails(buf);
        if (activeTool === 'sign') void renderSignStage(1);
        if (activeTool === 'redact') void renderRedactStage(1);
      } catch (err: any) { toast(err?.message || 'Could not read PDF', 'err'); }
    };

    drop.addEventListener('click', () => inp.click());
    bindDrop(drop, (files) => { if (files[0]) loadSingleFile(files[0]); });
    inp.addEventListener('change', () => { if (inp.files?.[0]) loadSingleFile(inp.files[0]); });
    if (sharedPdfFile) void loadSingleFile(sharedPdfFile);

    panelEl.querySelector<HTMLInputElement>('#pWmImg')?.addEventListener('change', (e) => {
      wmImgFile = (e.target as HTMLInputElement).files?.[0] || null;
    });

    panelEl.querySelectorAll<HTMLButtonElement>('#redModes .pf-mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        redMode = b.dataset.rm as RedMark['kind'];
        panelEl.querySelectorAll('#redModes .pf-mode-btn').forEach((x) => x.classList.toggle('is-active', x === b));
      });
    });
    panelEl.querySelector('#pRedPage')?.addEventListener('change', (e) => {
      void renderRedactStage(Number((e.target as HTMLInputElement).value) || 1);
    });
    panelEl.querySelector('#pRedUndo')?.addEventListener('click', () => {
      redMarks.pop();
      redrawRedactOverlay();
    });
    panelEl.querySelector('#pRedClear')?.addEventListener('click', () => {
      redMarks.length = 0;
      redrawRedactOverlay();
    });

    const redStage = panelEl.querySelector<HTMLElement>('#pRedStage');
    const redCv = panelEl.querySelector<HTMLCanvasElement>('#pRedCanvas');
    if (redStage && redCv) {
      let dragging = false;
      let startPct = { x: 0, y: 0 };
      let penPts: Array<{ xPct: number; yPct: number }> = [];
      const toPct = (e: PointerEvent) => {
        const r = redCv.getBoundingClientRect();
        return {
          x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
          y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
        };
      };
      redCv.addEventListener('pointerdown', (e) => {
        if (!redBgImg) return;
        e.preventDefault();
        redCv.setPointerCapture(e.pointerId);
        dragging = true;
        startPct = toPct(e);
        penPts = [{ xPct: startPct.x, yPct: startPct.y }];
      });
      redCv.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const p = toPct(e);
        if (redMode === 'pen') {
          penPts.push({ xPct: p.x, yPct: p.y });
          redrawRedactOverlay({ kind: 'pen', pageIdx: redPage - 1, xPct: 0, yPct: 0, wPct: 0, hPct: 0, pts: penPts });
        } else {
          redrawRedactOverlay({
            kind: redMode,
            pageIdx: redPage - 1,
            xPct: Math.min(startPct.x, p.x),
            yPct: Math.min(startPct.y, p.y),
            wPct: Math.abs(p.x - startPct.x),
            hPct: Math.abs(p.y - startPct.y),
          });
        }
      });
      redCv.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        const p = toPct(e);
        if (redMode === 'pen' && penPts.length > 1) {
          redMarks.push({ kind: 'pen', pageIdx: redPage - 1, xPct: 0, yPct: 0, wPct: 0, hPct: 0, pts: penPts });
        } else if (Math.abs(p.x - startPct.x) > 0.01 && Math.abs(p.y - startPct.y) > 0.01) {
          redMarks.push({
            kind: redMode,
            pageIdx: redPage - 1,
            xPct: Math.min(startPct.x, p.x),
            yPct: Math.min(startPct.y, p.y),
            wPct: Math.abs(p.x - startPct.x),
            hPct: Math.abs(p.y - startPct.y),
          });
        }
        redrawRedactOverlay();
      });
    }

    panelEl.querySelector<HTMLElement>('#pSignStage')?.addEventListener('click', (e) => {
      const st = e.currentTarget as HTMLElement;
      const r = st.getBoundingClientRect();
      const xPct = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width));
      const yPct = Math.max(0.04, Math.min(0.96, (e.clientY - r.top) / r.height));
      signClickPos = { xPct, yPct };
      const pin = panelEl.querySelector<HTMLElement>('#pSignPin')!;
      pin.style.left = `${xPct * 100}%`;
      pin.style.top = `${yPct * 100}%`;
      pin.classList.remove('hidden');
      toast('Target placement pinned', 'ok');
    });
    panelEl.querySelector('#pSigPage')?.addEventListener('change', (e) => {
      void renderSignStage(Number((e.target as HTMLInputElement).value) || 1);
    });

    // Signature modes
    panelEl.querySelectorAll<HTMLButtonElement>('#sigModes .pf-mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        sigMode = b.dataset.sm as typeof sigMode;
        panelEl.querySelectorAll('#sigModes .pf-mode-btn').forEach((x) => x.classList.toggle('is-active', x === b));
        panelEl.querySelector('#sigDrawWrap')?.classList.toggle('hidden', sigMode !== 'draw');
        panelEl.querySelector('#sigTypeWrap')?.classList.toggle('hidden', sigMode !== 'type');
        panelEl.querySelector('#sigUpWrap')?.classList.toggle('hidden', sigMode !== 'upload');
        panelEl.querySelector('#sigNoteWrap')?.classList.toggle('hidden', sigMode !== 'note');
      });
    });
    panelEl.querySelector<HTMLInputElement>('#pSigFile')?.addEventListener('change', (e) => {
      sigUploadFile = (e.target as HTMLInputElement).files?.[0] || null;
    });

    const sigCanvas = panelEl.querySelector<HTMLCanvasElement>('#pSigCanvas');
    if (sigCanvas) {
      const ctx = sigCanvas.getContext('2d')!;
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      let drawing = false;
      const pt = (e: PointerEvent) => {
        const r = sigCanvas.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * sigCanvas.width, y: ((e.clientY - r.top) / r.height) * sigCanvas.height };
      };
      sigCanvas.addEventListener('pointerdown', (e) => { drawing = true; const p = pt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
      sigCanvas.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
      window.addEventListener('pointerup', () => { drawing = false; });
      panelEl.querySelector('#pSigClear')?.addEventListener('click', () => ctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height));
      panelEl.querySelectorAll<HTMLButtonElement>('[data-ink]').forEach((b) => {
        b.addEventListener('click', () => { ctx.strokeStyle = b.dataset.ink!; });
      });
    }

    panelEl.querySelector('#sGo')?.addEventListener('click', async () => {
      if (!selectedFile) { toast('Choose a PDF file first', 'err'); return; }
      try {
        const srcBytes = await selectedFile.arrayBuffer();
        const base = selectedFile.name.replace(/\.pdf$/i, '');

        if (activeTool === 'extract') {
          const fmt = (panelEl.querySelector('#exFmt') as HTMLSelectElement).value;
          const spec = (panelEl.querySelector('#pRange') as HTMLInputElement).value.trim();
          const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(srcBytes.slice(0)) }).promise;
          const targets = spec ? parsePageRanges(spec, pdfDoc.numPages).map((i) => i + 1) : Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1);
          if (fmt === 'txt') {
            const chunks: string[] = [];
            for (const pNo of targets) {
              const pg = await pdfDoc.getPage(pNo);
              const content = await pg.getTextContent();
              chunks.push(`--- Page ${pNo} ---\n${content.items.map((it: any) => it.str || '').join(' ')}`);
            }
            const fullText = chunks.join('\n\n');
            const outBox = panelEl.querySelector<HTMLTextAreaElement>('#exTextOut')!;
            outBox.value = fullText;
            outBox.classList.remove('hidden');
            triggerDownload(new Blob([fullText], { type: 'text/plain;charset=utf-8' }), safeFilename(`${base}-text`, 'txt'));
            toast(`Extracted text from ${targets.length} page(s)`, 'ok');
          } else {
            const mime = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
            for (const pNo of targets) {
              const pg = await pdfDoc.getPage(pNo);
              const vp = pg.getViewport({ scale: 2.0 });
              const cv = document.createElement('canvas');
              cv.width = Math.max(1, Math.floor(vp.width));
              cv.height = Math.max(1, Math.floor(vp.height));
              await pg.render({ canvasContext: cv.getContext('2d')!, viewport: vp, canvas: cv }).promise;
              const blob = await new Promise<Blob>((res) => cv.toBlob((b) => res(b!), mime, 0.92));
              triggerDownload(blob, safeFilename(`${base}-p${pNo}`, fmt));
            }
            toast(`Exported ${targets.length} ${fmt.toUpperCase()} image(s)`, 'ok');
          }
          return;
        }

        const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
        const total = src.getPageCount();
        let outBytes: Uint8Array;
        const outName = safeFilename(`${base}-${activeTool}`, 'pdf');

        if (activeTool === 'organize') {
          if (!orgPlan.length) { toast('Load a PDF first', 'err'); return; }
          const out = await PDFDocument.create();
          const copied = await out.copyPages(src, orgPlan.map((p) => p.srcIndex));
          copied.forEach((p, idx) => {
            if (orgPlan[idx].rot) p.setRotation(degrees((p.getRotation().angle + orgPlan[idx].rot) % 360));
            out.addPage(p);
          });
          outBytes = await out.save();
        } else if (activeTool === 'split') {
          const mode = (panelEl.querySelector('#pMode') as HTMLSelectElement).value;
          if (mode === 'burst') {
            for (let i = 0; i < total; i++) {
              const single = await PDFDocument.create();
              (await single.copyPages(src, [i])).forEach((p) => single.addPage(p));
              const b = await single.save();
              triggerDownload(new Blob([b as unknown as BlobPart], { type: 'application/pdf' }), safeFilename(`${base}-p${i + 1}`, 'pdf'));
            }
            toast(`Exported ${total} separate pages`, 'ok');
            return;
          }
          const indices = parsePageRanges((panelEl.querySelector('#pRange') as HTMLInputElement).value, total);
          const keep = mode === 'extract' ? indices : src.getPageIndices().filter((i) => !indices.includes(i));
          if (!keep.length) { toast('Result would have 0 pages', 'err'); return; }
          const out = await PDFDocument.create();
          (await out.copyPages(src, keep)).forEach((p) => out.addPage(p));
          outBytes = await out.save();
        } else if (activeTool === 'rotate') {
          const angle = Number((panelEl.querySelector('#pAngle') as HTMLSelectElement).value);
          const spec = (panelEl.querySelector('#pRange') as HTMLInputElement).value.trim();
          const targets = spec ? parsePageRanges(spec, total) : src.getPageIndices();
          targets.forEach((i) => { const p = src.getPage(i); p.setRotation(degrees((p.getRotation().angle + angle) % 360)); });
          outBytes = await src.save();
        } else if (activeTool === 'watermark') {
          const opacity = Math.min(0.9, Math.max(0.05, Number((panelEl.querySelector('#pOp') as HTMLInputElement).value) || 0.22));
          if (wmImgFile) {
            const img = wmImgFile.type === 'image/jpeg' ? await src.embedJpg(await wmImgFile.arrayBuffer()) : await src.embedPng(await fileToPngBytes(wmImgFile));
            src.getPages().forEach((p) => {
              const { width, height } = p.getSize();
              const w = Math.min(width * 0.55, img.width);
              const h = (img.height / img.width) * w;
              p.drawImage(img, { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h, opacity });
            });
          } else {
            const text = (panelEl.querySelector('#pWm') as HTMLInputElement).value || 'DRAFT';
            const size = Math.max(14, Number((panelEl.querySelector('#pSize') as HTMLInputElement).value) || 48);
            const ang = Number((panelEl.querySelector('#pWmAngle') as HTMLInputElement).value) || 35;
            const color = hexToRgb((panelEl.querySelector('#pWmColor') as HTMLInputElement).value || '#6b7280');
            const font = await src.embedFont(StandardFonts.HelveticaBold);
            src.getPages().forEach((p) => {
              const { width, height } = p.getSize();
              const tw = font.widthOfTextAtSize(text, size);
              p.drawText(text, { x: (width - tw * 0.7) / 2, y: height / 2 - size, size, font, color, rotate: degrees(ang), opacity });
            });
          }
          outBytes = await src.save();
        } else if (activeTool === 'sign') {
          const targetIdx = Math.min(total - 1, Math.max(0, (Number((panelEl.querySelector('#pSigPage') as HTMLInputElement).value) || 1) - 1));
          const drawW = Math.max(60, Number((panelEl.querySelector('#pSigW') as HTMLInputElement).value) || 160);
          const corner = (panelEl.querySelector('#pSigCorner') as HTMLSelectElement).value;
          const p = src.getPage(targetIdx);
          const { width, height } = p.getSize();
          if (sigMode === 'type' || sigMode === 'note') {
            const txt = sigMode === 'note'
              ? ((panelEl.querySelector('#pSigNote') as HTMLInputElement).value.trim() || 'Note')
              : ((panelEl.querySelector('#pSigTyped') as HTMLInputElement).value.trim() || 'Signed');
            const font = await src.embedFont(sigMode === 'note' ? StandardFonts.HelveticaBold : StandardFonts.TimesRomanItalic);
            const fontSize = sigMode === 'note' ? 14 : 26;
            const tw = font.widthOfTextAtSize(txt, fontSize);
            const x = signClickPos ? Math.max(12, Math.min(width - tw - 12, signClickPos.xPct * width - tw / 2)) : (corner === 'bl' ? 40 : corner === 'bc' ? (width - tw) / 2 : width - tw - 40);
            const y = signClickPos ? Math.max(16, Math.min(height - fontSize - 12, (1 - signClickPos.yPct) * height - fontSize / 2)) : 44;
            p.drawText(txt, { x, y, size: fontSize, font, color: rgb(0.08, 0.08, 0.1) });
          } else {
            let sigImg;
            if (sigMode === 'upload' && sigUploadFile) {
              sigImg = sigUploadFile.type === 'image/jpeg' ? await src.embedJpg(await sigUploadFile.arrayBuffer()) : await src.embedPng(await fileToPngBytes(sigUploadFile));
            } else if (sigCanvas) {
              sigImg = await src.embedPng(sigCanvas.toDataURL('image/png'));
            } else {
              throw new Error('Provide a signature first');
            }
            const drawH = (sigImg.height / sigImg.width) * drawW;
            const x = signClickPos ? Math.max(12, Math.min(width - drawW - 12, signClickPos.xPct * width - drawW / 2)) : (corner === 'bl' ? 36 : corner === 'bc' ? (width - drawW) / 2 : width - drawW - 36);
            const y = signClickPos ? Math.max(12, Math.min(height - drawH - 12, (1 - signClickPos.yPct) * height - drawH / 2)) : 36;
            p.drawImage(sigImg, { x, y, width: drawW, height: drawH });
          }
          outBytes = await src.save();
        } else if (activeTool === 'redact') {
          if (!redMarks.length) { toast('Add at least one redaction, highlight, or pen stroke first', 'err'); return; }
          for (const m of redMarks) {
            const pg = src.getPage(Math.min(total - 1, Math.max(0, m.pageIdx)));
            const { width, height } = pg.getSize();
            if (m.kind === 'redact') {
              pg.drawRectangle({ x: m.xPct * width, y: height - (m.yPct + m.hPct) * height, width: m.wPct * width, height: m.hPct * height, color: rgb(0, 0, 0) });
            } else if (m.kind === 'highlight') {
              pg.drawRectangle({ x: m.xPct * width, y: height - (m.yPct + m.hPct) * height, width: m.wPct * width, height: m.hPct * height, color: rgb(0.98, 0.85, 0.15), opacity: 0.36 });
            } else if (m.kind === 'pen' && m.pts && m.pts.length > 1) {
              for (let i = 1; i < m.pts.length; i++) {
                const a = m.pts[i - 1];
                const b = m.pts[i];
                pg.drawLine({ start: { x: a.xPct * width, y: (1 - a.yPct) * height }, end: { x: b.xPct * width, y: (1 - b.yPct) * height }, thickness: 2.2, color: rgb(0.08, 0.08, 0.1) });
              }
            }
          }
          outBytes = await src.save();
        } else if (activeTool === 'forms') {
          const form = src.getForm();
          for (const entry of formEntries) {
            try {
              if (entry.kind === 'text') form.getTextField(entry.name).setText(String(entry.value || ''));
              else if (entry.kind === 'check') { const cb = form.getCheckBox(entry.name); if (entry.value) cb.check(); else cb.uncheck(); }
              else if (entry.kind === 'dropdown' && entry.value) form.getDropdown(entry.name).select(String(entry.value));
              else if (entry.kind === 'radio' && entry.value) form.getRadioGroup(entry.name).select(String(entry.value));
            } catch { /* ignore unsupported field value */ }
          }
          if (panelEl.querySelector<HTMLInputElement>('#pFormFlatten')?.checked) {
            try { form.flatten(); } catch { /* ignore */ }
          }
          outBytes = await src.save();
        } else if (activeTool === 'header') {
          const hTxt = (panelEl.querySelector('#pHdrTxt') as HTMLInputElement).value.trim();
          const fTxt = (panelEl.querySelector('#pFtrTxt') as HTMLInputElement).value.trim();
          const align = (panelEl.querySelector('#pHfAlign') as HTMLSelectElement).value;
          const font = await src.embedFont(StandardFonts.Helvetica);
          src.getPages().forEach((p) => {
            const { width, height } = p.getSize();
            const getX = (t: string) => {
              const tw = font.widthOfTextAtSize(t, 9.5);
              return align === 'left' ? 32 : align === 'right' ? width - tw - 32 : (width - tw) / 2;
            };
            if (hTxt) p.drawText(hTxt, { x: getX(hTxt), y: height - 24, size: 9.5, font, color: rgb(0.35, 0.35, 0.38) });
            if (fTxt) p.drawText(fTxt, { x: getX(fTxt), y: 18, size: 9.5, font, color: rgb(0.35, 0.35, 0.38) });
          });
          outBytes = await src.save();
        } else if (activeTool === 'numbers') {
          const fmt = (panelEl.querySelector('#pNumFmt') as HTMLSelectElement).value;
          const pos = (panelEl.querySelector('#pNumPos') as HTMLSelectElement).value;
          const start = Math.max(1, Number((panelEl.querySelector('#pNumStart') as HTMLInputElement).value) || 1);
          const font = await src.embedFont(StandardFonts.Helvetica);
          src.getPages().forEach((p, i) => {
            const num = start + i;
            const lbl = fmt === 'xofy' ? `Page ${num} of ${start + total - 1}` : `${num}`;
            const { width } = p.getSize();
            const tw = font.widthOfTextAtSize(lbl, 9);
            const x = pos === 'left' ? 32 : pos === 'right' ? width - tw - 32 : (width - tw) / 2;
            p.drawText(lbl, { x, y: 18, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
          });
          outBytes = await src.save();
        } else if (activeTool === 'optimize') {
          const mode = (panelEl.querySelector('#pOptMode') as HTMLSelectElement)?.value || 'balanced';
          try { src.getForm().flatten(); } catch { /* No form fields */ }
          const lossless = await src.save({ useObjectStreams: true });
          outBytes = lossless;
          if (mode === 'balanced' || mode === 'max') {
            const scale = (mode === 'max' ? 100 : 150) / 72;
            const jpgQuality = mode === 'max' ? 0.56 : 0.76;
            const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(srcBytes.slice(0)) }).promise;
            const rebuilt = await PDFDocument.create();
            for (let pNo = 1; pNo <= pdfDoc.numPages; pNo++) {
              const pg = await pdfDoc.getPage(pNo);
              const ptVp = pg.getViewport({ scale: 1 });
              const vp = pg.getViewport({ scale });
              const cv = document.createElement('canvas');
              cv.width = Math.max(1, Math.floor(vp.width));
              cv.height = Math.max(1, Math.floor(vp.height));
              const ctx = cv.getContext('2d')!;
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, cv.width, cv.height);
              await pg.render({ canvasContext: ctx, viewport: vp, canvas: cv }).promise;
              const jpgBlob = await new Promise<Blob>((res) => cv.toBlob((b) => res(b!), 'image/jpeg', jpgQuality));
              const embedded = await rebuilt.embedJpg(await jpgBlob.arrayBuffer());
              const outPage = rebuilt.addPage([ptVp.width, ptVp.height]);
              outPage.drawImage(embedded, { x: 0, y: 0, width: ptVp.width, height: ptVp.height });
            }
            const rasterBytes = await rebuilt.save({ useObjectStreams: true });
            if (rasterBytes.byteLength < lossless.byteLength) outBytes = rasterBytes;
          }
          const statsEl = panelEl.querySelector<HTMLElement>('#pOptStats');
          const origLen = srcBytes.byteLength;
          const pct = origLen > 0 ? Math.max(0, Math.round(((origLen - outBytes.byteLength) / origLen) * 100)) : 0;
          if (statsEl) {
            statsEl.style.color = '#6ee7b7';
            statsEl.textContent = `${formatBytes(origLen)} → ${formatBytes(outBytes.byteLength)} (${pct}% smaller)`;
          }
        } else {
          src.setTitle((panelEl.querySelector('#mTitle') as HTMLInputElement).value);
          src.setAuthor((panelEl.querySelector('#mAuthor') as HTMLInputElement).value);
          src.setSubject((panelEl.querySelector('#mSubj') as HTMLInputElement).value);
          const kw = (panelEl.querySelector('#mKeys') as HTMLInputElement).value.split(',').map((s) => s.trim()).filter(Boolean);
          src.setKeywords(kw);
          src.setProducer('WebOffice by Xicae');
          outBytes = await src.save({ useObjectStreams: true });
        }
        triggerDownload(new Blob([outBytes as unknown as BlobPart], { type: 'application/pdf' }), outName);
        toast(`Saved ${outName} (${formatBytes(outBytes.byteLength)})`, 'ok');
      } catch (err: any) { toast(err?.message || 'PDF operation failed', 'err'); }
    });
  };

  renderTabs();
  renderPanel();
}

init();
