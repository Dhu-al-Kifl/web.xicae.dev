import '../styles/tokens.css';
import '../styles/shell.css';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import { Editor, Node as TiptapNode } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle, FontSize, LineHeight } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import Typography from '@tiptap/extension-typography';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  CheckSquare,
  Table as TableIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Code,
  Quote,
  Minus,
  Undo2,
  Redo2,
  Search,
  ListTree,
  MessageSquare,
  History,
  Maximize2,
  Mic,
  FileText,
  Printer,
  Upload,
  Plus,
  X,
  RemoveFormatting,
  SeparatorHorizontal,
  Sparkles,
  Settings2,
  Eye,
  FolderOpen,
  Sun,
} from 'lucide';
import {
  escapeHtml,
  iconSvg,
  mountShell,
  openPopoverMenu,
  registerWebMcpTools,
  toast,
} from '../core/ui';
import { db, formatRelTime, safeFilename, triggerDownload, uid } from '../core/storage';
import {
  exportDocxFromHtml,
  exportLatex,
  exportOdt,
  exportOpml,
  exportRtf,
  htmlToMarkdown,
  importDocxToHtml,
  importOdtToHtml,
  markdownToHtml,
  renderDocxPreview,
  sanitizeHtmlForDarkEditor,
} from '../core/exporters';
import type { DocRecord } from '../core/types';

// Extend Tiptap Image to support ANY custom size, shape (rounded/circle/sharp), alignment & inline CSS
const RichImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { default: null },
      height: { default: null },
      style: {
        default: 'max-width:100%;height:auto;border-radius:10px;',
        parseHTML: (el) => el.getAttribute('style') || '',
        renderHTML: (attrs) => (attrs.style ? { style: attrs.style } : {}),
      },
    };
  },
});

const PageBreakNode = TiptapNode.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,
  selectable: true,
  parseHTML() {
    return [{ tag: 'div.wo-page-break' }, { tag: 'div[data-page-break]' }, { tag: 'hr[data-page-break]' }];
  },
  renderHTML() {
    return ['div', { class: 'wo-page-break', 'data-page-break': 'true', contenteditable: 'false' }, 'Page Break'];
  },
});

const MathFormula = TiptapNode.create({
  name: 'mathFormula',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return {
      tex: {
        default: 'E = mc^2',
        parseHTML: (el) => el.getAttribute('data-tex') || el.textContent || '',
        renderHTML: (attrs) => ({ 'data-tex': attrs.tex, class: 'dc-math' }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-tex]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', HTMLAttributes];
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('span');
      dom.className = 'dc-math';
      dom.dataset.tex = node.attrs.tex;
      dom.title = 'Double-click to edit equation';
      try {
        katex.render(String(node.attrs.tex || ''), dom, { throwOnError: false });
      } catch {
        dom.textContent = String(node.attrs.tex || '');
      }
      return { dom };
    };
  },
});

const FONT_OPTIONS = [
  { id: 'Plus Jakarta Sans, sans-serif', key: 'sans', label: 'Jakarta' },
  { id: 'Inter, sans-serif', key: 'inter', label: 'Inter' },
  { id: 'Newsreader, Georgia, serif', key: 'serif', label: 'Newsreader' },
  { id: 'Playfair Display, Georgia, serif', key: 'playfair', label: 'Playfair' },
  { id: 'Lora, Georgia, serif', key: 'lora', label: 'Lora' },
  { id: 'Georgia, serif', key: 'georgia', label: 'Georgia' },
  { id: 'JetBrains Mono, monospace', key: 'mono', label: 'JetBrains' },
  { id: 'Fira Code, monospace', key: 'fira', label: 'Fira Code' },
  { id: 'Courier New, monospace', key: 'courier', label: 'Courier' },
];

const TEXT_COLORS = ['#ffffff', '#e4e4e7', '#a1a1aa', '#38bdf8', '#a3be8c', '#facc15', '#fb7185', '#c084fc'];
const HL_COLORS = ['rgba(255,255,255,0.20)', 'rgba(56,189,248,0.28)', 'rgba(163,190,140,0.3)', 'rgba(250,204,21,0.32)', 'rgba(244,63,94,0.28)', ''];
const SYMBOLS = ['©', '®', '™', '—', '–', '…', '→', '←', '↔', '±', '×', '÷', '∑', 'π', '√', '∞', '≤', '≥', '≠', '€', '£', '₹', '¥', '§', '¶'];

const TEMPLATES: Array<{ id: string; label: string; title: string; md: string }> = [
  { id: 'blank', label: 'Blank Document', title: 'Untitled Document', md: '# Untitled Document\n\nStart writing, paste or drop any image size, or use `/` shortcuts.' },
  {
    id: 'invoice',
    label: 'Client Invoice',
    title: 'Invoice #001',
    md: `# INVOICE #001\n\n**From:** Studio Name  \n**To:** Client Company Ltd.  \n**Date:** ${new Date().toISOString().slice(0, 10)}\n\n| Item | Qty | Rate | Total |\n| --- | --- | --- | --- |\n| Design & Engineering | 1 | $2,400 | $2,400 |\n| Hosting & Support | 1 | $300 | $300 |\n\n**Total Due:** $2,700\n\n> Payment terms: Net 14 days.`,
  },
  {
    id: 'resume',
    label: 'Minimal Resume',
    title: 'Resume — Your Name',
    md: `# Your Name\n\n**Senior Engineer** · City, Country · email@example.com\n\n## Summary\n\nFocused builder specializing in fast, reliable web software and distributed systems.\n\n## Experience\n\n### Lead Engineer — Company Name (2024–Present)\n- Architected web applications serving 100K+ monthly users.\n- Reduced median bundle payload by 62%.\n\n## Skills\n\n- TypeScript, Rust, Python, SQL, WebAssembly`,
  },
  {
    id: 'meeting',
    label: 'Meeting Notes',
    title: 'Meeting Notes',
    md: `# Meeting Notes\n\n**Date:** ${new Date().toISOString().slice(0, 10)}  \n**Attendees:** Team\n\n## Agenda\n- Review shipped milestones\n- Prioritize next sprint\n\n## Decisions\n- Keep clean dark workspace layout\n\n## Action Items\n- [ ] Share revised roadmap\n- [ ] Follow up with stakeholders`,
  },
  {
    id: 'spec',
    label: 'Technical Spec',
    title: 'RFC / Technical Spec',
    md: `# RFC: System Title\n\n**Status:** Draft · **Author:** Name\n\n## Context\nWhat problem are we solving and why now?\n\n## Architecture\n- Core data model\n- Failure modes & recovery\n\n## Milestones\n- [ ] Prototype\n- [ ] Review\n- [ ] Ship`,
  },
  {
    id: 'letter',
    label: 'Formal Letter',
    title: 'Formal Letter',
    md: `${new Date().toISOString().slice(0, 10)}\n\nDear Recipient,\n\nI am writing regarding the matter discussed earlier this week.\n\nPlease let me know if you need any additional details.\n\nSincerely,  \nYour Name`,
  },
];

async function init() {
  const allDocs = await db.docs.list();
  const paramId = new URLSearchParams(window.location.search).get('id');
  let doc: DocRecord = (paramId && allDocs.find((d) => d.id === paramId)) || allDocs[0] || {
    id: uid('doc'),
    title: 'Untitled Document',
    html: '<h1>Untitled Document</h1><p>Start writing, drop or paste images at any shape or size, or insert tables and checklists.</p>',
    markdown: '# Untitled Document\n\nStart writing, drop or paste images at any shape or size, or insert tables and checklists.',
    pageSize: 'a4',
    orientation: 'portrait',
    margins: 'normal',
    lineHeight: '1.7',
    fontFamily: 'sans',
    headerText: '',
    footerText: '',
    comments: [],
    snapshots: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  if (!allDocs.length) await db.docs.save(doc);

  let viewMode: 'edit' | 'md' | 'word' = 'edit';
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  let activeDrawer: 'files' | 'outline' | 'comments' | 'history' | null = null;
  let recognition: any = null;
  let selectedImg: HTMLImageElement | null = null;

  const style = document.createElement('style');
  style.textContent = `
    .dc-stage { flex: 1; min-width: 0; overflow-y: auto; padding: 28px 18px 64px; background: #000000; display: flex; flex-direction: column; align-items: center; }
    .dc-paper {
      width: 100%;
      max-width: 816px;
      min-height: 960px;
      padding: 58px 68px;
      background: #0d0d11;
      border: 1px solid var(--border);
      border-radius: 20px;
      box-shadow: var(--shadow-sheet);
      color: var(--ink);
      font-size: 15.5px;
      line-height: 1.72;
    }
    .dc-paper.is-light {
      background: #fafafa;
      color: #18181b;
      border-color: rgba(0, 0, 0, 0.14);
      color-scheme: light;
    }
    .dc-paper.is-light h1, .dc-paper.is-light h2, .dc-paper.is-light h3, .dc-paper.is-light h4 { color: #09090b; }
    .dc-paper.is-light blockquote { border-left-color: #18181b; color: #3f3f46; background: rgba(0,0,0,0.04); }
    .dc-paper.is-light pre { background: #f1f5f9; border-color: #cbd5e1; color: #0f172a; }
    .dc-paper.is-light code { background: rgba(0,0,0,0.07); color: #09090b; }
    .dc-paper.is-light th, .dc-paper.is-light td { border-color: #d4d4d8; }
    .dc-paper.is-light th { background: #f4f4f5; color: #09090b; }
    .dc-paper.is-light hr { border-top-color: #d4d4d8; }
    .dc-paper.is-light a { color: #1d4ed8; }
    .dc-paper.is-light .wo-page-break { border-top-color: rgba(0,0,0,0.22); color: #71717a; }
    .dc-paper.is-light .ProseMirror p.is-editor-empty:first-child::before { color: #71717a; }
    .dc-paper.is-light [style*="color:#ffffff"], .dc-paper.is-light [style*="color: #ffffff"], .dc-paper.is-light [style*="color: rgb(255, 255, 255)"], .dc-paper.is-light [style*="color: #e4e4e7"], .dc-paper.is-light [style*="color: rgb(228, 228, 231)"] { color: #18181b !important; }
    .dc-paper.sz-letter { max-width: 816px; }
    .dc-paper.sz-legal { max-width: 816px; min-height: 1120px; }
    .dc-paper.sz-endless { max-width: 760px; min-height: 75vh; border-color: transparent; background: transparent; box-shadow: none; padding: 20px 12px; }
    .dc-paper.sz-endless.is-light { background: #fafafa; padding: 28px 24px; border-radius: 14px; }
    .dc-paper.is-landscape { max-width: 1120px; min-height: 760px; }
    .dc-paper.mg-compact { padding: 30px 36px; }
    .dc-paper.mg-wide { padding: 78px 96px; }
    .dc-paper .ProseMirror { outline: none; min-height: 760px; overflow-wrap: anywhere; }
    .dc-paper .ProseMirror p.is-editor-empty:first-child::before { content: attr(data-placeholder); float: left; color: var(--ink-muted); pointer-events: none; height: 0; }
    .dc-paper h1 { font-size: 32px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.18; margin: 0 0 16px; color: var(--ink-bright); }
    .dc-paper h2 { font-size: 22px; font-weight: 600; letter-spacing: -0.02em; margin: 26px 0 10px; color: var(--ink-bright); }
    .dc-paper h3 { font-size: 18px; font-weight: 600; margin: 20px 0 8px; color: var(--ink-bright); }
    .dc-paper h4 { font-size: 15.5px; font-weight: 600; margin: 16px 0 6px; color: var(--ink-bright); }
    .dc-paper p { margin: 0 0 12px; }
    .dc-paper blockquote { margin: 14px 0; padding: 12px 16px; border-left: 3px solid rgba(255,255,255,0.45); color: var(--ink-secondary); background: rgba(255,255,255,0.035); border-radius: 0 12px 12px 0; }
    .dc-paper pre { background: #040406; border: 1px solid var(--border); padding: 14px 16px; border-radius: 12px; overflow-x: auto; font-family: var(--font-mono); font-size: 12.5px; }
    .dc-paper code { background: rgba(255,255,255,0.08); padding: 1px 6px; border-radius: 5px; font-family: var(--font-mono); font-size: 0.88em; color: var(--ink-bright); }
    .dc-paper pre code { background: none; padding: 0; color: inherit; }
    .dc-paper hr { border: none; border-top: 1px solid var(--border-strong); margin: 24px 0; }
    .dc-paper table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 14px; table-layout: fixed; }
    .dc-paper th, .dc-paper td { border: 1px solid var(--border-strong); padding: 8px 12px; text-align: left; vertical-align: top; position: relative; overflow-wrap: anywhere; }
    .dc-paper th { background: rgba(255,255,255,0.06); font-weight: 600; color: var(--ink-bright); }
    .dc-paper .selectedCell::after { content: ''; position: absolute; inset: 0; background: rgba(255,255,255,0.09); pointer-events: none; }
    .dc-paper img { max-width: 100%; height: auto; margin: 10px 0; cursor: pointer; transition: box-shadow var(--t-fast); display: inline-block; object-fit: cover; }
    .dc-paper img.ProseMirror-selectednode, .dc-paper img.is-sel-img { box-shadow: 0 0 0 2px #ffffff; }
    .dc-paper ul[data-type="taskList"] { list-style: none; padding-left: 2px; }
    .dc-paper ul[data-type="taskList"] li { display: flex; align-items: flex-start; gap: 8px; }
    .dc-paper ul[data-type="taskList"] li label { user-select: none; margin-top: 3px; }
    .dc-paper a { color: #7dd3fc; text-decoration: underline; text-underline-offset: 3px; word-break: break-word; }
    .dc-paper .wo-page-break { border-top: 1px dashed rgba(255,255,255,0.22); margin: 24px 0; padding-top: 6px; text-align: center; font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-muted); user-select: none; }
    .dc-math { display: inline-block; padding: 1px 6px; border-radius: 6px; background: rgba(255,255,255,0.06); cursor: pointer; }
    .dc-paper.is-light .dc-math { background: rgba(0,0,0,0.06); }
    .dc-hf-bar { width: 100%; max-width: 816px; display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-muted); padding: 0 8px 8px; }
    .dc-hf-bar.is-landscape { max-width: 1120px; }
    .dc-md-area { width: 100%; max-width: 816px; min-height: 82vh; resize: none; background: var(--bg-surface-grad); border: 1px solid var(--border); border-radius: 20px; padding: 28px 32px; color: var(--ink); font-family: var(--font-mono); font-size: 13px; line-height: 1.7; outline: none; }
    .dc-word-preview { width: 100%; max-width: 860px; background: #ffffff; color: #111111; border-radius: 16px; overflow: auto; padding: 24px; box-shadow: var(--shadow-sheet); }
    .dc-word-preview section { box-shadow: 0 4px 20px rgba(0,0,0,0.08) !important; margin: 0 auto 18px !important; max-width: 100% !important; box-sizing: border-box !important; }
    .dc-find-bar { position: fixed; top: 96px; right: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px; border-radius: var(--radius-md); background: linear-gradient(180deg, #16161a 0%, #0b0b0d 100%); box-shadow: var(--shadow-popover); z-index: 90; max-width: 360px; }
    .dc-img-bar { position: fixed; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 18px; background: linear-gradient(180deg, #18181c 0%, #0b0b0d 100%); border: 1px solid var(--border-strong); box-shadow: var(--shadow-popover); z-index: 150; max-width: min(94vw, 520px); }
    .dc-bubble { position: fixed; display: flex; align-items: center; gap: 2px; padding: 4px 6px; border-radius: 999px; background: var(--bg-pill-grad); border: 1px solid var(--border-strong); box-shadow: var(--shadow-popover); z-index: 160; }
    .dc-slash { position: fixed; width: 256px; max-height: 290px; overflow-y: auto; padding: 6px; border-radius: 16px; background: linear-gradient(180deg, #16161a 0%, #0b0b0d 100%); border: 1px solid var(--border-strong); box-shadow: var(--shadow-popover); z-index: 165; display: flex; flex-direction: column; gap: 2px; }
    .dc-slash-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 7px 10px; border-radius: 10px; font-size: 12px; color: var(--ink); text-align: left; }
    .dc-slash-item:hover, .dc-slash-item.is-cur { background: var(--bg-active); color: var(--ink-bright); }
    .dc-file-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-surface-grad); font-size: 12px; cursor: pointer; transition: border-color var(--t-fast); }
    .dc-file-item:hover { border-color: var(--border-strong); }
    .dc-file-item.is-cur { border-color: rgba(255,255,255,0.45); background: var(--bg-elevated); }
    .dc-outline-btn { display: block; width: 100%; text-align: left; padding: 6px 9px; border-radius: 8px; font-size: 12px; color: var(--ink-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dc-outline-btn:hover { background: var(--bg-hover); color: var(--ink-bright); }
    .dc-outline-btn.lv2 { padding-left: 20px; font-size: 11.5px; }
    .dc-outline-btn.lv3 { padding-left: 30px; font-size: 11px; color: var(--ink-muted); }
    .dc-card { padding: 10px 12px; border-radius: var(--radius-sm); background: var(--bg-surface-grad); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 5px; }
    .dc-swatch-grid { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px 8px; }
    .dc-swatch { width: 22px; height: 22px; border-radius: 50%; border: 1px solid var(--border-strong); cursor: pointer; }
    .dc-sym-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; padding: 6px; }
    .dc-sym-btn { height: 28px; border-radius: 6px; font-size: 14px; color: var(--ink-bright); border: 1px solid var(--border); }
    .dc-sym-btn:hover { background: var(--bg-active); }
    .dc-mini-status { display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 816px; padding: 10px 8px 0; font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-muted); }
    .dc-mini-status.is-landscape { max-width: 1120px; }
    @media (max-width: 720px) {
      .dc-stage { padding: 8px 0 44px; }
      .dc-paper { padding: 22px 18px; border-radius: 0; border-left: none; border-right: none; min-height: 75vh; font-size: 15px; }
      .dc-paper.mg-compact, .dc-paper.mg-wide { padding: 20px 16px; }
      .dc-word-preview { padding: 10px; border-radius: 0; }
      .dc-word-preview section { padding: 20px !important; min-height: auto !important; }
      .dc-mini-status, .dc-hf-bar { padding-left: 16px; padding-right: 16px; }
    }
    @media print {
      .dc-paper { background: #fff !important; color: #111 !important; border: none !important; box-shadow: none !important; max-width: 100% !important; padding: 0 !important; }
      .dc-paper h1, .dc-paper h2, .dc-paper h3, .dc-paper h4, .dc-paper th, .dc-paper code { color: #111 !important; }
      .dc-mini-status, .dc-img-bar, .dc-bubble, .dc-slash, .wo-kb-bar { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  const shell = await mountShell({
    activeApp: 'docs',
    title: doc.title,
    editableTitle: true,
    onTitleChange: (t) => { doc.title = t || 'Untitled Document'; scheduleSave(); },
    exportMenu: () => [
      { heading: 'Export Document' },
      { label: 'Word Document (.docx)', icon: FileText, onClick: () => doExport('docx') },
      { label: 'OpenDocument (.odt)', icon: FileText, onClick: () => doExport('odt') },
      { label: 'Print / PDF', icon: Printer, onClick: () => window.print() },
      { divider: true },
      { label: 'Markdown (.md)', onClick: () => doExport('md') },
      { label: 'HTML (.html)', onClick: () => doExport('html') },
      { label: 'Rich Text (.rtf)', onClick: () => doExport('rtf') },
      { label: 'LaTeX (.tex)', onClick: () => doExport('tex') },
      { label: 'OPML Outline (.opml)', onClick: () => doExport('opml') },
      { label: 'Plain Text (.txt)', onClick: () => doExport('txt') },
      { divider: true },
      { label: 'Import .docx / .odt / .md / .txt', icon: Upload, onClick: () => importInput.click() },
    ],
    commands: () => [
      { id: 'doc-new', group: 'Docs', label: 'New Blank Document', icon: Plus, run: () => loadTemplate(TEMPLATES[0]) },
      ...TEMPLATES.slice(1).map((t) => ({ id: `tpl-${t.id}`, group: 'Templates', label: t.label, icon: FileText, run: () => loadTemplate(t) })),
      { id: 'doc-word-view', group: 'View', label: viewMode === 'word' ? 'Back to Editor' : 'Preview Real MS Word (.docx)', icon: Eye, run: toggleWordPreview },
      { id: 'doc-snap', group: 'Docs', label: 'Save Version Snapshot', icon: History, run: saveSnapshot },
      { id: 'doc-find', group: 'Docs', label: 'Find & Replace', hint: 'Ctrl+F', icon: Search, run: toggleFind },
      { id: 'doc-outline', group: 'Docs', label: 'Toggle Outline', icon: ListTree, run: () => toggleDrawer('outline') },
      { id: 'doc-comments', group: 'Docs', label: 'Toggle Comments', icon: MessageSquare, run: () => toggleDrawer('comments') },
      { id: 'doc-zen', group: 'Docs', label: 'Toggle Focus Mode', icon: Maximize2, run: toggleZen },
      { id: 'doc-md', group: 'Docs', label: viewMode === 'md' ? 'Switch to Rich Editor' : 'Switch to Markdown Source', icon: Code, run: toggleMdMode },
      { id: 'doc-print', group: 'Export', label: 'Print / Save as PDF', icon: Printer, run: () => window.print() },
    ],
  });

  const ribbon = document.createElement('div');
  ribbon.className = 'wo-ribbon';
  ribbon.innerHTML = `
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="dcFilesBtn" title="Documents">${iconSvg(FolderOpen, 13)}</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-icon-btn" id="dcUndo" title="Undo">${iconSvg(Undo2, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcRedo" title="Redo">${iconSvg(Redo2, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <select class="wo-select" id="dcBlock" title="Heading / Paragraph" style="border:none;background:transparent;height:26px;padding:0 4px;">
        <option value="P">Text</option>
        <option value="1">H1</option>
        <option value="2">H2</option>
        <option value="3">H3</option>
        <option value="4">H4</option>
      </select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="dcFont" title="Font family" style="border:none;background:transparent;height:26px;padding:0 5px;max-width:86px;">
        ${FONT_OPTIONS.map((f) => `<option value="${f.key}">${f.label}</option>`).join('')}
      </select>
      <div class="wo-sep"></div>
      <select class="wo-select" id="dcSize" title="Font size" style="border:none;background:transparent;height:26px;padding:0 3px;">
        <option value="">Sz</option>
        <option value="12px">12</option>
        <option value="14px">14</option>
        <option value="16px">16</option>
        <option value="18px">18</option>
        <option value="20px">20</option>
        <option value="24px">24</option>
        <option value="28px">28</option>
        <option value="36px">36</option>
        <option value="48px">48</option>
      </select>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" data-mark="bold" title="Bold"><strong style="font-size:12px;">B</strong></button>
      <button type="button" class="wo-icon-btn" data-mark="italic" title="Italic"><em style="font-size:12px;font-family:Georgia,serif;">I</em></button>
      <button type="button" class="wo-icon-btn" data-mark="underline" title="Underline"><u style="font-size:12px;">U</u></button>
      <button type="button" class="wo-icon-btn" data-mark="strike" title="Strike"><s style="font-size:12px;">S</s></button>
      <button type="button" class="wo-icon-btn" id="dcColorBtn" title="Text color"><span style="font-size:11.5px;font-weight:700;border-bottom:2px solid #ffffff;">A</span></button>
      <button type="button" class="wo-icon-btn" id="dcHlBtn" title="Highlight"><span style="font-size:10px;font-weight:700;">HL</span></button>
      <button type="button" class="wo-icon-btn" id="dcClearFmt" title="Clear formatting">${iconSvg(RemoveFormatting, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" data-align="left" title="Align left">${iconSvg(AlignLeft, 13)}</button>
      <button type="button" class="wo-icon-btn" data-align="center" title="Align center">${iconSvg(AlignCenter, 13)}</button>
      <button type="button" class="wo-icon-btn" data-align="right" title="Align right">${iconSvg(AlignRight, 13)}</button>
      <button type="button" class="wo-icon-btn" data-node="bulletList" title="Bullet list">${iconSvg(List, 13)}</button>
      <button type="button" class="wo-icon-btn" data-node="orderedList" title="Numbered list">${iconSvg(ListOrdered, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcCheck" title="Checklist">${iconSvg(CheckSquare, 13)}</button>
    </div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="dcTableBtn" title="Table tools">${iconSvg(TableIcon, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcImgBtn" title="Insert image">${iconSvg(ImageIcon, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcLink" title="Link">${iconSvg(LinkIcon, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcSymBtn" title="Symbols"><span style="font-size:12.5px;">Ω</span></button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-btn" id="dcInsertMore" style="height:24px;padding:0 7px;border:none;background:transparent;box-shadow:none;font-size:11.5px;">+ Insert</button>
    </div>
    <button type="button" class="wo-btn" id="dcTemplates" style="height:28px;padding:0 9px;">Templates</button>
    <div style="flex:1;"></div>
    <div class="wo-pill-group">
      <button type="button" class="wo-icon-btn" id="dcPaperThemeBtn" title="Toggle Dark / Light Paper">${iconSvg(Sun, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcWordPreviewBtn" title="Word Print Preview (.docx)">${iconSvg(Eye, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcPageBtn" title="Page setup">${iconSvg(Settings2, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcMdToggle" title="Markdown mode">${iconSvg(Code, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcMic" title="Voice dictation">${iconSvg(Mic, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcFindBtn" title="Find & Replace">${iconSvg(Search, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcOutlineBtn" title="Outline">${iconSvg(ListTree, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcCommentsBtn" title="Comments">${iconSvg(MessageSquare, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcHistoryBtn" title="History">${iconSvg(History, 13)}</button>
      <button type="button" class="wo-icon-btn" id="dcZenBtn" title="Focus mode">${iconSvg(Maximize2, 13)}</button>
    </div>
  `;
  shell.root.appendChild(ribbon);

  const ws = document.createElement('div');
  ws.className = 'wo-workspace';
  ws.innerHTML = `
    <aside class="wo-drawer is-left hidden" id="dcDrawerLeft">
      <div class="wo-drawer-head"><span id="dcLeftTitle">Outline</span><button type="button" class="wo-icon-btn" data-close-drawer>${iconSvg(X, 13)}</button></div>
      <div class="wo-drawer-body" id="dcOutlineBody"></div>
    </aside>
    <main class="dc-stage">
      <h1 class="sr-only">Docs</h1>
      <div class="dc-hf-bar hidden" id="dcHeaderPreview"></div>
      <article class="dc-paper" id="dcPaperHost"></article>
      <textarea class="dc-md-area hidden" id="dcMdArea" spellcheck="false" aria-label="Markdown source"></textarea>
      <div class="dc-word-preview hidden" id="dcWordPreview"></div>
      <div class="dc-hf-bar hidden" id="dcFooterPreview" style="padding-top:8px;padding-bottom:0;"></div>
      <div class="dc-mini-status" id="dcMiniStatus">
        <span id="dcStats">0 words · 1 min read</span>
        <span id="dcPageInfo">A4 · Portrait</span>
      </div>
    </main>
    <aside class="wo-drawer hidden" id="dcDrawerRight">
      <div class="wo-drawer-head"><span id="dcRightTitle">Comments</span><button type="button" class="wo-icon-btn" data-close-drawer>${iconSvg(X, 13)}</button></div>
      <div class="wo-drawer-body" id="dcRightBody"></div>
    </aside>
  `;
  shell.root.appendChild(ws);

  // Contextual keyboard-aware bottom formatting accessory pill bar (shows above soft keyboard / when actively typing!)
  const kbBar = document.createElement('div');
  kbBar.className = 'wo-kb-bar';
  kbBar.setAttribute('role', 'toolbar');
  kbBar.setAttribute('aria-label', 'Keyboard formatting');
  kbBar.innerHTML = `
    <button type="button" class="wo-kb-btn" data-kundo title="Undo">${iconSvg(Undo2, 13)}</button>
    <button type="button" class="wo-kb-btn" data-kmark="bold"><strong>B</strong></button>
    <button type="button" class="wo-kb-btn" data-kmark="italic"><em>I</em></button>
    <button type="button" class="wo-kb-btn" data-kmark="underline"><u>U</u></button>
    <button type="button" class="wo-kb-btn" data-kh="1">H1</button>
    <button type="button" class="wo-kb-btn" data-kh="2">H2</button>
    <button type="button" class="wo-kb-btn" data-klist="bullet">${iconSvg(List, 13)}</button>
    <button type="button" class="wo-kb-btn" data-klist="task">${iconSvg(CheckSquare, 13)}</button>
    <button type="button" class="wo-kb-btn" data-kimg>${iconSvg(ImageIcon, 13)}</button>
    <button type="button" class="wo-kb-btn" data-ktable>${iconSvg(TableIcon, 13)}</button>
    <button type="button" class="wo-kb-btn" data-kdone style="font-size:11px;color:var(--ink-secondary);">Done</button>
  `;
  document.body.appendChild(kbBar);

  const zenExit = document.createElement('button');
  zenExit.type = 'button';
  zenExit.className = 'wo-btn wo-zen-exit';
  zenExit.textContent = 'Exit Focus (Esc)';
  zenExit.addEventListener('click', toggleZen);
  shell.root.appendChild(zenExit);

  const importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = '.docx,.odt,.md,.txt,.html';
  importInput.className = 'hidden';
  document.body.appendChild(importInput);

  const imgInput = document.createElement('input');
  imgInput.type = 'file';
  imgInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
  imgInput.className = 'hidden';
  document.body.appendChild(imgInput);

  const paperHost = ws.querySelector<HTMLElement>('#dcPaperHost')!;
  const mdArea = ws.querySelector<HTMLTextAreaElement>('#dcMdArea')!;
  const wordPreviewEl = ws.querySelector<HTMLElement>('#dcWordPreview')!;
  const leftDrawer = ws.querySelector<HTMLElement>('#dcDrawerLeft')!;
  const leftTitle = ws.querySelector<HTMLElement>('#dcLeftTitle')!;
  const rightDrawer = ws.querySelector<HTMLElement>('#dcDrawerRight')!;
  const outlineBody = ws.querySelector<HTMLElement>('#dcOutlineBody')!;
  const rightBody = ws.querySelector<HTMLElement>('#dcRightBody')!;
  const rightTitle = ws.querySelector<HTMLElement>('#dcRightTitle')!;
  const statsEl = ws.querySelector<HTMLElement>('#dcStats')!;
  const pageInfo = ws.querySelector<HTMLElement>('#dcPageInfo')!;
  const headerPrev = ws.querySelector<HTMLElement>('#dcHeaderPreview')!;
  const footerPrev = ws.querySelector<HTMLElement>('#dcFooterPreview')!;
  const miniStatus = ws.querySelector<HTMLElement>('#dcMiniStatus')!;

  const applyDocAppearance = () => {
    const f = FONT_OPTIONS.find((x) => x.key === doc.fontFamily) || FONT_OPTIONS[0];
    paperHost.style.fontFamily = f.id;
    paperHost.style.lineHeight = doc.lineHeight || '1.72';
    const isLight = doc.paperTheme === 'light';
    paperHost.className = `dc-paper sz-${doc.pageSize} mg-${doc.margins || 'normal'} ${doc.orientation === 'landscape' ? 'is-landscape' : ''} ${isLight ? 'is-light' : ''}`;
    ribbon.querySelector('#dcPaperThemeBtn')?.classList.toggle('is-active', isLight);
    miniStatus.classList.toggle('is-landscape', doc.orientation === 'landscape');
    headerPrev.classList.toggle('is-landscape', doc.orientation === 'landscape');
    footerPrev.classList.toggle('is-landscape', doc.orientation === 'landscape');
    headerPrev.classList.toggle('hidden', !doc.headerText?.trim());
    headerPrev.textContent = doc.headerText || '';
    footerPrev.classList.toggle('hidden', !doc.footerText?.trim());
    footerPrev.textContent = doc.footerText || '';
    pageInfo.textContent = `${doc.pageSize.toUpperCase()} · ${doc.orientation === 'landscape' ? 'Landscape' : 'Portrait'}${isLight ? ' · Light' : ''}`;
  };

  let tiptap: Editor;
  const bubbleBar = document.createElement('div');
  bubbleBar.className = 'dc-bubble hidden';
  bubbleBar.innerHTML = `
    <button type="button" class="wo-icon-btn" data-bmark="bold" title="Bold"><strong style="font-size:12px;">B</strong></button>
    <button type="button" class="wo-icon-btn" data-bmark="italic" title="Italic"><em style="font-size:12px;font-family:Georgia,serif;">I</em></button>
    <button type="button" class="wo-icon-btn" data-bmark="underline" title="Underline"><u style="font-size:12px;">U</u></button>
    <button type="button" class="wo-icon-btn" data-bmark="strike" title="Strike"><s style="font-size:12px;">S</s></button>
    <button type="button" class="wo-icon-btn" data-bact="hl" title="Highlight"><span style="font-size:10px;font-weight:700;">HL</span></button>
    <button type="button" class="wo-icon-btn" data-bact="h2" title="Heading 2"><span style="font-size:10.5px;font-weight:700;">H2</span></button>
    <button type="button" class="wo-icon-btn" data-bact="link" title="Link">${iconSvg(LinkIcon, 12)}</button>
    <button type="button" class="wo-icon-btn" data-bact="clear" title="Clear formatting">${iconSvg(RemoveFormatting, 12)}</button>
  `;
  document.body.appendChild(bubbleBar);
  bubbleBar.addEventListener('mousedown', (e) => e.preventDefault());
  bubbleBar.querySelectorAll<HTMLButtonElement>('[data-bmark]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = b.dataset.bmark!;
      const ch = tiptap.chain().focus();
      if (m === 'bold') ch.toggleBold().run();
      else if (m === 'italic') ch.toggleItalic().run();
      else if (m === 'underline') ch.toggleUnderline().run();
      else if (m === 'strike') ch.toggleStrike().run();
      syncActiveButtons();
    });
  });
  bubbleBar.querySelectorAll<HTMLButtonElement>('[data-bact]').forEach((b) => {
    b.addEventListener('click', () => {
      const act = b.dataset.bact!;
      if (act === 'hl') tiptap.chain().focus().toggleHighlight({ color: 'rgba(255,255,255,0.22)' }).run();
      else if (act === 'h2') tiptap.chain().focus().toggleHeading({ level: 2 }).run();
      else if (act === 'link') {
        openTextModal('Insert Link', 'https://...', '', 'Apply Link', (u) => {
          if (/^https?:\/\//i.test(u)) tiptap.chain().focus().setLink({ href: u }).run();
          else toast('Enter a valid http(s) URL', 'err');
        });
      } else if (act === 'clear') tiptap.chain().focus().unsetAllMarks().run();
      syncActiveButtons();
    });
  });

  const slashEl = document.createElement('div');
  slashEl.className = 'dc-slash hidden';
  document.body.appendChild(slashEl);
  let slashOpen = false;
  let slashIdx = 0;
  let slashStartPos = 0;

  let footnoteSeq = 1;
  let savedSel: number | null = null;
  const openTextModal = (title: string, placeholder: string, initialVal: string, cta: string, onConfirm: (val: string) => void) => {
    savedSel = tiptap.state.selection.from;
    document.querySelector('.wo-modal-backdrop[data-kind="inp"]')?.remove();
    const bd = document.createElement('div');
    bd.className = 'wo-modal-backdrop';
    bd.dataset.kind = 'inp';
    bd.innerHTML = `
      <div class="wo-modal" style="max-width:420px;padding:20px;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;color:var(--ink-bright);">${escapeHtml(title)}</strong>
          <button type="button" class="wo-icon-btn" id="dcInpClose">${iconSvg(X, 14)}</button>
        </div>
        <input class="wo-input mono" id="dcInpVal" value="${escapeHtml(initialVal)}" placeholder="${escapeHtml(placeholder)}" style="height:36px;" />
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="wo-btn" id="dcInpCancel">Cancel</button>
          <button type="button" class="wo-btn wo-btn-primary" id="dcInpOk">${escapeHtml(cta)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);
    const inp = bd.querySelector<HTMLInputElement>('#dcInpVal')!;
    const submit = () => {
      const val = inp.value.trim();
      bd.remove();
      if (!val) return;
      onConfirm(val);
    };
    bd.querySelector('#dcInpClose')?.addEventListener('click', () => bd.remove());
    bd.querySelector('#dcInpCancel')?.addEventListener('click', () => bd.remove());
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.remove(); });
    bd.querySelector('#dcInpOk')?.addEventListener('click', submit);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') { e.preventDefault(); bd.remove(); }
    });
    inp.focus();
    inp.select();
  };
  const insertAtSavedOrEnd = (content: any) => {
    const pos = savedSel !== null && savedSel > 0 && savedSel <= tiptap.state.doc.content.size ? savedSel : 'end';
    tiptap.chain().focus(pos as any).insertContent(content).run();
    scheduleSave();
  };
  const insertMath = () => {
    openTextModal('Insert Math Equation (LaTeX)', 'e.g. \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}', 'E = mc^2', 'Insert Equation', (tex) => {
      insertAtSavedOrEnd({ type: 'mathFormula', attrs: { tex } });
    });
  };
  const insertToc = () => {
    const headings = Array.from(paperHost.querySelectorAll('h1, h2, h3, h4')) as HTMLElement[];
    if (!headings.length) { toast('Add H1–H4 headings first', 'info'); return; }
    const items = headings.map((h) => `<li><strong>${escapeHtml(h.tagName)}</strong> — ${escapeHtml(h.textContent || 'Untitled')}</li>`).join('');
    tiptap.chain().focus(savedSel || 'end').insertContent(`<blockquote><p><strong>Table of Contents</strong></p><ul>${items}</ul></blockquote><p></p>`).run();
    toast('Inserted Table of Contents', 'ok');
  };
  const insertFootnote = () => {
    openTextModal('Insert Footnote', 'Footnote citation or note…', '', 'Insert Footnote', (note) => {
      const n = footnoteSeq++;
      insertAtSavedOrEnd(`<sup>[${n}]</sup>`);
      const endPos = tiptap.state.doc.content.size;
      tiptap.chain().insertContentAt(endPos, `<p><small><strong>[${n}]</strong> ${escapeHtml(note)}</small></p>`).run();
      scheduleSave();
    });
  };

  const SLASH_CMDS: Array<{ label: string; hint: string; run: () => void }> = [
    { label: 'Heading 1', hint: 'H1', run: () => tiptap.chain().focus().setHeading({ level: 1 }).run() },
    { label: 'Heading 2', hint: 'H2', run: () => tiptap.chain().focus().setHeading({ level: 2 }).run() },
    { label: 'Heading 3', hint: 'H3', run: () => tiptap.chain().focus().setHeading({ level: 3 }).run() },
    { label: 'Bullet List', hint: '•', run: () => tiptap.chain().focus().toggleBulletList().run() },
    { label: 'Numbered List', hint: '1.', run: () => tiptap.chain().focus().toggleOrderedList().run() },
    { label: 'Checklist', hint: '☑', run: () => tiptap.chain().focus().toggleTaskList().run() },
    { label: 'Table (3×3)', hint: '⊞', run: () => tiptap.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    { label: 'Math Equation', hint: '∑x', run: insertMath },
    { label: 'Table of Contents', hint: 'TOC', run: insertToc },
    { label: 'Footnote', hint: '[1]', run: insertFootnote },
    { label: 'Callout Note', hint: '❝', run: () => tiptap.chain().focus().toggleBlockquote().run() },
    { label: 'Code Block', hint: '</>', run: () => tiptap.chain().focus().toggleCodeBlock().run() },
    { label: 'Image Upload', hint: 'IMG', run: () => imgInput.click() },
    { label: 'Divider Line', hint: '—', run: () => tiptap.chain().focus().setHorizontalRule().run() },
    { label: 'Page Break', hint: 'PB', run: () => tiptap.chain().focus().insertContent([{ type: 'pageBreak' }, { type: 'paragraph' }]).run() },
    { label: 'Today Date', hint: 'DATE', run: () => tiptap.chain().focus().insertContent(new Date().toISOString().slice(0, 10)).run() },
  ];

  const closeSlash = () => { slashOpen = false; slashEl.classList.add('hidden'); };
  const execSlash = (item: (typeof SLASH_CMDS)[number]) => {
    const to = tiptap.state.selection.from;
    tiptap.chain().focus().deleteRange({ from: slashStartPos, to }).run();
    closeSlash();
    item.run();
  };
  const renderSlash = (query: string) => {
    const q = query.trim().toLowerCase();
    const list = q ? SLASH_CMDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : SLASH_CMDS;
    if (!list.length) { closeSlash(); return []; }
    if (slashIdx >= list.length) slashIdx = 0;
    slashEl.innerHTML = list
      .map((c, i) => `<button type="button" class="dc-slash-item ${i === slashIdx ? 'is-cur' : ''}" data-si="${i}"><span>${c.label}</span><span class="mono" style="font-size:10.5px;color:var(--ink-muted);">${c.hint}</span></button>`)
      .join('');
    slashEl.querySelectorAll<HTMLButtonElement>('[data-si]').forEach((b) => {
      b.addEventListener('mousedown', (e) => { e.preventDefault(); execSlash(list[Number(b.dataset.si)]); });
    });
    const coords = tiptap.view.coordsAtPos(tiptap.state.selection.from);
    slashEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 268, coords.left))}px`;
    slashEl.style.top = `${Math.min(window.innerHeight - 300, coords.bottom + 8)}px`;
    slashEl.classList.remove('hidden');
    return list;
  };

  const updateBubbleBar = () => {
    const { empty, from, to } = tiptap.state.selection;
    if (viewMode !== 'edit' || empty || tiptap.isActive('image') || slashOpen || window.innerWidth <= 720) {
      bubbleBar.classList.add('hidden');
      return;
    }
    const c1 = tiptap.view.coordsAtPos(from);
    const c2 = tiptap.view.coordsAtPos(to);
    const midX = (c1.left + c2.right) / 2;
    bubbleBar.classList.remove('hidden');
    const w = bubbleBar.offsetWidth || 260;
    bubbleBar.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, midX - w / 2))}px`;
    bubbleBar.style.top = `${Math.max(58, Math.min(c1.top, c2.top) - 44)}px`;
    bubbleBar.querySelectorAll<HTMLButtonElement>('[data-bmark]').forEach((b) => b.classList.toggle('is-active', tiptap.isActive(b.dataset.bmark!)));
  };

  const syncActiveButtons = () => {
    ribbon.querySelectorAll<HTMLButtonElement>('[data-mark]').forEach((b) => {
      b.classList.toggle('is-active', tiptap.isActive(b.dataset.mark!));
    });
    kbBar.querySelectorAll<HTMLButtonElement>('[data-kmark]').forEach((b) => {
      b.classList.toggle('is-active', tiptap.isActive(b.dataset.kmark!));
    });
    ribbon.querySelectorAll<HTMLButtonElement>('[data-node]').forEach((b) => {
      b.classList.toggle('is-active', tiptap.isActive(b.dataset.node!));
    });
    ribbon.querySelectorAll<HTMLButtonElement>('[data-align]').forEach((b) => {
      b.classList.toggle('is-active', tiptap.isActive({ textAlign: b.dataset.align! }));
    });
    updateBubbleBar();
  };

  const initialHtml = sanitizeHtmlForDarkEditor(doc.html || markdownToHtml(doc.markdown || ''));
  tiptap = new Editor({
    element: paperHost,
    content: initialHtml,
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontSize,
      LineHeight,
      Color,
      FontFamily,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      RichImage.configure({ inline: true, allowBase64: true }),
      PageBreakNode,
      MathFormula,
      Link.configure({ openOnClick: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Subscript,
      Superscript,
      Typography,
      Placeholder.configure({ placeholder: 'Start writing, or type / for blocks…' }),
    ],
    editorProps: {
      transformPastedHTML(html) {
        return sanitizeHtmlForDarkEditor(html);
      },
      handleKeyDown(_view, event) {
        if (!slashOpen) return false;
        const { from, $from } = tiptap.state.selection;
        const txtBefore = $from.parent.textBetween(Math.max(0, slashStartPos - $from.start()), from - $from.start(), undefined, '\ufffc');
        const q = txtBefore.startsWith('/') ? txtBefore.slice(1) : '';
        const list = q ? SLASH_CMDS.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()) || c.hint.toLowerCase().includes(q.toLowerCase())) : SLASH_CMDS;
        if (event.key === 'ArrowDown') { event.preventDefault(); slashIdx = (slashIdx + 1) % Math.max(1, list.length); renderSlash(q); return true; }
        if (event.key === 'ArrowUp') { event.preventDefault(); slashIdx = (slashIdx - 1 + Math.max(1, list.length)) % Math.max(1, list.length); renderSlash(q); return true; }
        if (event.key === 'Enter' && list.length) { event.preventDefault(); execSlash(list[slashIdx] || list[0]); return true; }
        if (event.key === 'Escape') { event.preventDefault(); closeSlash(); return true; }
        return false;
      },
      handlePaste(_view, event) {
        const items = Array.from(event.clipboardData?.items || []);
        const imgItem = items.find((i) => i.type.startsWith('image/'));
        if (!imgItem) return false;
        const f = imgItem.getAsFile();
        if (!f) return false;
        const reader = new FileReader();
        reader.onload = () => {
          tiptap.chain().focus().setImage({ src: String(reader.result) }).run();
        };
        reader.readAsDataURL(f);
        return true;
      },
      handleDrop(_view, event) {
        const f = event.dataTransfer?.files?.[0];
        if (!f || !f.type.startsWith('image/')) return false;
        const reader = new FileReader();
        reader.onload = () => {
          tiptap.chain().focus().setImage({ src: String(reader.result) }).run();
        };
        reader.readAsDataURL(f);
        return true;
      },
    },
    onUpdate: () => {
      const { from, $from, empty } = tiptap.state.selection;
      if (empty) {
        const lineBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc');
        const m = lineBefore.match(/(?:^|\s)\/([a-z0-9]*)$/i);
        if (m) {
          slashStartPos = from - m[1].length - 1;
          slashOpen = true;
          renderSlash(m[1]);
        } else if (slashOpen) closeSlash();
      } else if (slashOpen) closeSlash();
      updateStats();
      if (activeDrawer === 'outline') renderOutline();
      scheduleSave();
    },
    onSelectionUpdate: syncActiveButtons,
  });

  mdArea.value = doc.markdown || htmlToMarkdown(tiptap.getHTML());
  (ribbon.querySelector('#dcFont') as HTMLSelectElement).value = doc.fontFamily || 'sans';
  applyDocAppearance();

  // Keyboard-aware bar positioning using window.visualViewport
  let editorFocused = false;
  const updateKbBar = () => {
    const vv = window.visualViewport;
    const kbHeight = vv ? Math.max(0, window.innerHeight - (vv.offsetTop + vv.height)) : 0;
    const isNarrow = window.innerWidth <= 860;
    const shouldShow = viewMode === 'edit' && (kbHeight > 80 || (isNarrow && editorFocused));
    kbBar.classList.toggle('is-visible', shouldShow);
    if (shouldShow) {
      kbBar.style.bottom = `${Math.max(8, kbHeight + 8)}px`;
    }
  };
  tiptap.on('focus', () => { editorFocused = true; updateKbBar(); });
  tiptap.on('blur', () => {
    setTimeout(() => {
      if (!kbBar.contains(document.activeElement)) {
        editorFocused = false;
        updateKbBar();
      }
    }, 120);
  });
  window.visualViewport?.addEventListener('resize', updateKbBar);
  window.visualViewport?.addEventListener('scroll', updateKbBar);

  kbBar.addEventListener('mousedown', (e) => e.preventDefault());
  kbBar.querySelectorAll<HTMLButtonElement>('[data-kmark]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = b.dataset.kmark!;
      if (m === 'bold') tiptap.chain().focus().toggleBold().run();
      else if (m === 'italic') tiptap.chain().focus().toggleItalic().run();
      else if (m === 'underline') tiptap.chain().focus().toggleUnderline().run();
      syncActiveButtons();
    });
  });
  kbBar.querySelectorAll<HTMLButtonElement>('[data-kh]').forEach((b) => {
    b.addEventListener('click', () => { tiptap.chain().focus().toggleHeading({ level: Number(b.dataset.kh) as 1 | 2 }).run(); });
  });
  kbBar.querySelector('[data-kundo]')?.addEventListener('click', () => tiptap.chain().focus().undo().run());
  kbBar.querySelector('[data-klist="bullet"]')?.addEventListener('click', () => tiptap.chain().focus().toggleBulletList().run());
  kbBar.querySelector('[data-klist="task"]')?.addEventListener('click', () => tiptap.chain().focus().toggleTaskList().run());
  kbBar.querySelector('[data-kimg]')?.addEventListener('click', () => imgInput.click());
  kbBar.querySelector('[data-ktable]')?.addEventListener('click', () => tiptap.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run());
  kbBar.querySelector('[data-kdone]')?.addEventListener('click', () => { tiptap.commands.blur(); editorFocused = false; updateKbBar(); });

  function syncContentToDoc() {
    if (viewMode === 'md') {
      doc.markdown = mdArea.value;
      doc.html = markdownToHtml(mdArea.value);
    } else {
      doc.html = tiptap.getHTML();
      doc.markdown = htmlToMarkdown(doc.html);
    }
  }

  function scheduleSave() {
    shell.setSaveState('saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        syncContentToDoc();
        await db.docs.save(doc);
        shell.setSaveState('saved');
      } catch {
        shell.setSaveState('error');
      }
    }, 320);
  }

  function updateStats() {
    const text = viewMode === 'md' ? mdArea.value : tiptap.getText();
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const mins = Math.max(1, Math.round(words / 220));
    const goal = doc.wordGoal ? ` / ${doc.wordGoal}` : '';
    statsEl.textContent = `${words}${goal} words · ${mins} min read`;
  }

  function renderOutline() {
    const headings = Array.from(paperHost.querySelectorAll('h1, h2, h3, h4')) as HTMLElement[];
    outlineBody.innerHTML = headings.length
      ? headings.map((h, i) => `<button type="button" class="dc-outline-btn ${h.tagName === 'H2' ? 'lv2' : h.tagName === 'H3' || h.tagName === 'H4' ? 'lv3' : ''}" data-hi="${i}">${escapeHtml(h.textContent || 'Untitled')}</button>`).join('')
      : `<div style="font-size:12px;color:var(--ink-muted);padding:6px;">Add H1–H4 headings to build an outline.</div>`;
    outlineBody.querySelectorAll<HTMLButtonElement>('[data-hi]').forEach((b) => {
      b.addEventListener('click', () => headings[Number(b.dataset.hi)]?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    });
  }

  function renderComments() {
    rightTitle.textContent = `Comments (${doc.comments.length})`;
    rightBody.innerHTML = `
      <div style="display:flex;gap:6px;">
        <input class="wo-input" id="dcCmtInput" placeholder="Add a comment…" style="flex:1;" />
        <button type="button" class="wo-btn wo-btn-primary" id="dcCmtAdd">Post</button>
      </div>
      ${doc.comments.map((c) => `
        <div class="dc-card">
          <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--ink-muted);">
            <strong style="color:var(--ink-bright);">${escapeHtml(c.author)}</strong>
            <span>${formatRelTime(c.createdAt)}</span>
          </div>
          <div style="font-size:12.5px;color:var(--ink);">${escapeHtml(c.text)}</div>
          <button type="button" class="wo-btn wo-btn-ghost" data-del-cmt="${c.id}" style="align-self:flex-end;height:22px;padding:0 6px;font-size:10.5px;">Resolve</button>
        </div>`).join('')}
    `;
    rightBody.querySelector('#dcCmtAdd')?.addEventListener('click', () => {
      const val = rightBody.querySelector<HTMLInputElement>('#dcCmtInput')!.value.trim();
      if (!val) return;
      doc.comments.unshift({ id: uid('cmt'), author: 'Author', text: val, createdAt: Date.now() });
      scheduleSave();
      renderComments();
    });
    rightBody.querySelectorAll<HTMLButtonElement>('[data-del-cmt]').forEach((b) => {
      b.addEventListener('click', () => {
        doc.comments = doc.comments.filter((c) => c.id !== b.dataset.delCmt);
        scheduleSave();
        renderComments();
      });
    });
  }

  function renderHistory() {
    rightTitle.textContent = `History (${doc.snapshots.length})`;
    rightBody.innerHTML = `
      <button type="button" class="wo-btn wo-btn-primary" id="dcSnapNow" style="width:100%;">${iconSvg(Plus, 13)}<span>Save Snapshot</span></button>
      ${doc.snapshots.length ? doc.snapshots.map((s) => `
        <div class="dc-card">
          <div style="font-size:12px;font-weight:600;color:var(--ink);">${escapeHtml(s.label)}</div>
          <div style="font-size:10.5px;color:var(--ink-muted);font-family:var(--font-mono);">${formatRelTime(s.createdAt)}</div>
          <button type="button" class="wo-btn" data-restore="${s.id}" style="align-self:flex-start;height:24px;font-size:11px;">Restore</button>
        </div>`).join('') : `<div style="font-size:12px;color:var(--ink-muted);padding:8px;">No snapshots yet.</div>`}
    `;
    rightBody.querySelector('#dcSnapNow')?.addEventListener('click', saveSnapshot);
    rightBody.querySelectorAll<HTMLButtonElement>('[data-restore]').forEach((b) => {
      b.addEventListener('click', () => {
        const snap = doc.snapshots.find((x) => x.id === b.dataset.restore);
        if (!snap) return;
        tiptap.commands.setContent(snap.html);
        mdArea.value = snap.markdown;
        updateStats();
        renderOutline();
        scheduleSave();
        toast('Snapshot restored', 'ok');
      });
    });
  }

  function saveSnapshot() {
    syncContentToDoc();
    doc.snapshots.unshift({
      id: uid('snap'),
      label: `v${doc.snapshots.length + 1} — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      html: doc.html,
      markdown: doc.markdown,
      createdAt: Date.now(),
    });
    doc.snapshots = doc.snapshots.slice(0, 20);
    scheduleSave();
    if (activeDrawer === 'history') renderHistory();
    toast('Snapshot saved', 'ok');
  }

  async function renderFilesDrawer() {
    leftTitle.textContent = 'Documents';
    const docsList = await db.docs.list();
    outlineBody.innerHTML = `
      <button type="button" class="wo-btn wo-btn-primary" id="dcNewFileBtn" style="width:100%;height:32px;">${iconSvg(Plus, 13)}<span>New Document</span></button>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
        ${docsList.map((d) => `
          <div class="dc-file-item ${d.id === doc.id ? 'is-cur' : ''}" data-open-doc="${d.id}">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:600;color:var(--ink-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(d.title || 'Untitled')}</div>
              <div class="mono" style="font-size:10px;color:var(--ink-muted);">${formatRelTime(d.updatedAt)}</div>
            </div>
            ${docsList.length > 1 && d.id !== doc.id ? `<button type="button" class="wo-icon-btn" data-del-doc="${d.id}" title="Delete" style="width:24px;height:24px;">${iconSvg(X, 11)}</button>` : ''}
          </div>
        `).join('')}
      </div>
    `;
    outlineBody.querySelector('#dcNewFileBtn')?.addEventListener('click', () => loadTemplate(TEMPLATES[0]));
    outlineBody.querySelectorAll<HTMLElement>('[data-open-doc]').forEach((el) => {
      el.addEventListener('click', async (ev) => {
        if ((ev.target as HTMLElement).closest('[data-del-doc]')) return;
        const picked = docsList.find((x) => x.id === el.dataset.openDoc);
        if (!picked) return;
        syncContentToDoc();
        await db.docs.save(doc);
        doc = picked;
        if (shell.titleInput) shell.titleInput.value = doc.title;
        (ribbon.querySelector('#dcFont') as HTMLSelectElement).value = doc.fontFamily || 'sans';
        tiptap.commands.setContent(sanitizeHtmlForDarkEditor(doc.html || markdownToHtml(doc.markdown || '')));
        mdArea.value = doc.markdown || htmlToMarkdown(tiptap.getHTML());
        applyDocAppearance();
        setViewMode('edit');
        updateStats();
        renderFilesDrawer();
      });
    });
    outlineBody.querySelectorAll<HTMLButtonElement>('[data-del-doc]').forEach((b) => {
      b.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        await db.docs.delete(b.dataset.delDoc!);
        renderFilesDrawer();
      });
    });
  }

  function toggleDrawer(kind: 'files' | 'outline' | 'comments' | 'history') {
    activeDrawer = activeDrawer === kind ? null : kind;
    leftDrawer.classList.toggle('hidden', activeDrawer !== 'outline' && activeDrawer !== 'files');
    rightDrawer.classList.toggle('hidden', activeDrawer !== 'comments' && activeDrawer !== 'history');
    if (activeDrawer === 'outline') { leftTitle.textContent = 'Outline'; renderOutline(); }
    if (activeDrawer === 'files') { void renderFilesDrawer(); }
    if (activeDrawer === 'comments') renderComments();
    if (activeDrawer === 'history') renderHistory();
    ribbon.querySelector('#dcFilesBtn')?.classList.toggle('is-active', activeDrawer === 'files');
    ribbon.querySelector('#dcOutlineBtn')?.classList.toggle('is-active', activeDrawer === 'outline');
    ribbon.querySelector('#dcCommentsBtn')?.classList.toggle('is-active', activeDrawer === 'comments');
    ribbon.querySelector('#dcHistoryBtn')?.classList.toggle('is-active', activeDrawer === 'history');
  }

  function toggleZen() { shell.root.classList.toggle('is-zen'); }

  function setViewMode(target: 'edit' | 'md' | 'word') {
    if (viewMode === 'edit') syncContentToDoc();
    else if (viewMode === 'md') { doc.markdown = mdArea.value; doc.html = markdownToHtml(doc.markdown); tiptap.commands.setContent(doc.html); }
    viewMode = target;
    paperHost.classList.toggle('hidden', target !== 'edit');
    mdArea.classList.toggle('hidden', target !== 'md');
    wordPreviewEl.classList.toggle('hidden', target !== 'word');
    ribbon.querySelector('#dcMdToggle')?.classList.toggle('is-active', target === 'md');
    ribbon.querySelector('#dcWordPreviewBtn')?.classList.toggle('is-active', target === 'word');
    if (target === 'md') mdArea.value = doc.markdown;
    updateStats();
    updateKbBar();
  }

  function toggleMdMode() { setViewMode(viewMode === 'md' ? 'edit' : 'md'); }

  async function toggleWordPreview() {
    if (viewMode === 'word') { setViewMode('edit'); return; }
    syncContentToDoc();
    setViewMode('word');
    wordPreviewEl.innerHTML = `<div style="padding:32px;text-align:center;color:#666;">Rendering Word preview…</div>`;
    try {
      const blob = await exportDocxFromHtml(doc.title, doc.html, {
        pageSize: doc.pageSize,
        orientation: doc.orientation,
        margins: doc.margins,
        fontFamily: doc.fontFamily,
        headerText: doc.headerText,
        footerText: doc.footerText,
        lineHeight: doc.lineHeight,
      });
      wordPreviewEl.innerHTML = '';
      await renderDocxPreview(blob, wordPreviewEl);
    } catch (err: any) {
      wordPreviewEl.innerHTML = `<div style="padding:24px;color:#b91c1c;">${escapeHtml(err?.message || 'Preview failed')}</div>`;
    }
  }

  function loadTemplate(tpl: (typeof TEMPLATES)[number]) {
    doc = {
      ...doc,
      id: uid('doc'),
      title: tpl.title,
      markdown: tpl.md,
      html: markdownToHtml(tpl.md),
      comments: [],
      snapshots: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    if (shell.titleInput) shell.titleInput.value = doc.title;
    tiptap.commands.setContent(doc.html);
    mdArea.value = doc.markdown;
    setViewMode('edit');
    updateStats();
    renderOutline();
    scheduleSave();
    toast(`Loaded ${tpl.label}`, 'ok');
  }

  async function doExport(fmt: string) {
    syncContentToDoc();
    const fname = safeFilename(doc.title, fmt);
    if (fmt === 'docx') {
      const blob = await exportDocxFromHtml(doc.title, doc.html, {
        pageSize: doc.pageSize,
        orientation: doc.orientation,
        margins: doc.margins,
        fontFamily: doc.fontFamily,
        headerText: doc.headerText,
        footerText: doc.footerText,
        lineHeight: doc.lineHeight,
        comments: doc.comments,
      });
      triggerDownload(blob, fname);
    } else if (fmt === 'odt') triggerDownload(exportOdt(doc.title, doc.markdown), fname);
    else if (fmt === 'rtf') triggerDownload(exportRtf(doc.title, doc.markdown), fname);
    else if (fmt === 'tex') triggerDownload(exportLatex(doc.title, doc.markdown), fname);
    else if (fmt === 'opml') triggerDownload(exportOpml(doc.title, doc.markdown), fname);
    else if (fmt === 'md') triggerDownload(new Blob([doc.markdown], { type: 'text/markdown' }), fname);
    else if (fmt === 'txt') triggerDownload(new Blob([tiptap.getText() || doc.markdown], { type: 'text/plain' }), fname);
    else if (fmt === 'html') {
      const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(doc.title)}</title><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:48px auto;padding:0 24px;line-height:1.7;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #d4d4d8;padding:8px}img{max-width:100%}</style></head><body>${doc.html}</body></html>`;
      triggerDownload(new Blob([html], { type: 'text/html' }), fname);
    }
    toast(`Exported .${fmt}`, 'ok');
  }

  function openColorPicker(anchor: HTMLElement, colors: string[], onPick: (c: string) => void) {
    document.querySelector('.wo-menu')?.remove();
    const pop = document.createElement('div');
    pop.className = 'wo-menu';
    pop.style.minWidth = '156px';
    const grid = document.createElement('div');
    grid.className = 'dc-swatch-grid';
    colors.forEach((c) => {
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'dc-swatch';
      s.style.background = c === '' ? 'linear-gradient(135deg,#222 45%,#f43f5e 45%,#f43f5e 55%,#222 55%)' : c;
      s.title = c || 'Clear';
      s.addEventListener('click', (e) => { e.stopPropagation(); pop.remove(); onPick(c); scheduleSave(); });
      grid.appendChild(s);
    });
    pop.appendChild(grid);
    document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect();
    pop.style.left = `${Math.max(8, Math.min(window.innerWidth - 170, r.left))}px`;
    pop.style.top = `${r.bottom + 6}px`;
  }

  function openSymbolPicker(anchor: HTMLElement) {
    document.querySelector('.wo-menu')?.remove();
    const pop = document.createElement('div');
    pop.className = 'wo-menu';
    pop.style.minWidth = '200px';
    const grid = document.createElement('div');
    grid.className = 'dc-sym-grid';
    SYMBOLS.forEach((sym) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dc-sym-btn';
      b.textContent = sym;
      b.addEventListener('click', (e) => { e.stopPropagation(); pop.remove(); tiptap.chain().focus().insertContent(sym).run(); });
      grid.appendChild(b);
    });
    pop.appendChild(grid);
    document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect();
    pop.style.left = `${Math.max(8, Math.min(window.innerWidth - 220, r.left))}px`;
    pop.style.top = `${r.bottom + 6}px`;
  }

  function openPageSetupModal() {
    const existing = document.querySelector('.wo-modal-backdrop[data-kind="pg"]');
    if (existing) { existing.remove(); return; }
    const bd = document.createElement('div');
    bd.className = 'wo-modal-backdrop';
    bd.dataset.kind = 'pg';
    bd.innerHTML = `
      <div class="wo-modal" style="max-width:440px;padding:22px;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:16px;color:var(--ink-bright);">Page Setup</strong>
          <button type="button" class="wo-icon-btn" id="pgClose">${iconSvg(X, 14)}</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Paper Size
            <select class="wo-select" id="pgSize" style="border-radius:8px;height:34px;">
              <option value="a4" ${doc.pageSize === 'a4' ? 'selected' : ''}>A4</option>
              <option value="letter" ${doc.pageSize === 'letter' ? 'selected' : ''}>Letter</option>
              <option value="legal" ${doc.pageSize === 'legal' ? 'selected' : ''}>Legal</option>
              <option value="endless" ${doc.pageSize === 'endless' ? 'selected' : ''}>Endless</option>
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Orientation
            <select class="wo-select" id="pgOrient" style="border-radius:8px;height:34px;">
              <option value="portrait" ${doc.orientation !== 'landscape' ? 'selected' : ''}>Portrait</option>
              <option value="landscape" ${doc.orientation === 'landscape' ? 'selected' : ''}>Landscape</option>
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Margins
            <select class="wo-select" id="pgMargins" style="border-radius:8px;height:34px;">
              <option value="compact" ${doc.margins === 'compact' ? 'selected' : ''}>Compact</option>
              <option value="normal" ${(doc.margins || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="wide" ${doc.margins === 'wide' ? 'selected' : ''}>Wide</option>
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Line Spacing
            <select class="wo-select" id="pgLine" style="border-radius:8px;height:34px;">
              <option value="1.25" ${doc.lineHeight === '1.25' ? 'selected' : ''}>Tight (1.25)</option>
              <option value="1.5" ${doc.lineHeight === '1.5' ? 'selected' : ''}>Normal (1.5)</option>
              <option value="1.72" ${(doc.lineHeight || '1.72') === '1.72' ? 'selected' : ''}>Relaxed (1.7)</option>
              <option value="2.0" ${doc.lineHeight === '2.0' ? 'selected' : ''}>Double (2.0)</option>
            </select>
          </label>
        </div>
        <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Header Text
          <input class="wo-input" id="pgHdr" value="${escapeHtml(doc.headerText || '')}" placeholder="Optional running header…" />
        </label>
        <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Footer Text
          <input class="wo-input" id="pgFtr" value="${escapeHtml(doc.footerText || '')}" placeholder="Optional running footer…" />
        </label>
        <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ink-secondary);">Word Goal
          <input class="wo-input mono" id="pgGoal" type="number" min="0" value="${doc.wordGoal || ''}" placeholder="e.g. 1000" />
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" class="wo-btn wo-btn-primary" id="pgApply">Apply</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);
    bd.querySelector('#pgClose')?.addEventListener('click', () => bd.remove());
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.remove(); });
    bd.querySelector('#pgApply')?.addEventListener('click', () => {
      doc.pageSize = (bd.querySelector('#pgSize') as HTMLSelectElement).value as DocRecord['pageSize'];
      doc.orientation = (bd.querySelector('#pgOrient') as HTMLSelectElement).value as DocRecord['orientation'];
      doc.margins = (bd.querySelector('#pgMargins') as HTMLSelectElement).value as DocRecord['margins'];
      doc.lineHeight = (bd.querySelector('#pgLine') as HTMLSelectElement).value;
      doc.headerText = (bd.querySelector('#pgHdr') as HTMLInputElement).value;
      doc.footerText = (bd.querySelector('#pgFtr') as HTMLInputElement).value;
      const goalVal = Number((bd.querySelector('#pgGoal') as HTMLInputElement).value);
      doc.wordGoal = goalVal > 0 ? goalVal : undefined;
      applyDocAppearance();
      updateStats();
      scheduleSave();
      bd.remove();
    });
  }

  // Advanced Image Shape & Size Inspector Bar (ANY px/%, Square/Landscape/Circle/Rounded/Sharp, Alignment)
  let imgToolbar: HTMLElement | null = null;
  const hideImgToolbar = () => {
    selectedImg?.classList.remove('is-sel-img');
    selectedImg = null;
    imgToolbar?.remove();
    imgToolbar = null;
  };
  paperHost.addEventListener('click', (e) => {
    const img = (e.target as HTMLElement).closest('img') as HTMLImageElement | null;
    if (!img) { hideImgToolbar(); return; }
    hideImgToolbar();
    selectedImg = img;
    img.classList.add('is-sel-img');
    const curPx = img.clientWidth || 360;
    imgToolbar = document.createElement('div');
    imgToolbar.className = 'dc-img-bar';
    imgToolbar.innerHTML = `
      <input type="range" id="imSlider" min="60" max="760" value="${Math.min(760, Math.max(60, curPx))}" style="width:90px;accent-color:#ffffff;" title="Exact width (px)" />
      <span class="mono" id="imPx" style="font-size:10.5px;color:var(--ink-secondary);min-width:40px;">${curPx}px</span>
      <div class="wo-sep"></div>
      <button type="button" class="wo-dock-btn" data-iw="25%">25%</button>
      <button type="button" class="wo-dock-btn" data-iw="50%">50%</button>
      <button type="button" class="wo-dock-btn" data-iw="100%">100%</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-dock-btn" data-ir="0px" title="Sharp rectangle">Rect</button>
      <button type="button" class="wo-dock-btn" data-ir="12px" title="Rounded">Round</button>
      <button type="button" class="wo-dock-btn" data-ir="9999px" title="Circle / Pill">Pill</button>
      <button type="button" class="wo-dock-btn" data-iasp="1 / 1" title="Square crop">1:1</button>
      <button type="button" class="wo-dock-btn" data-iasp="16 / 9" title="Widescreen">16:9</button>
      <div class="wo-sep"></div>
      <button type="button" class="wo-dock-btn" data-ia="left">L</button>
      <button type="button" class="wo-dock-btn" data-ia="center">C</button>
      <button type="button" class="wo-dock-btn" data-ia="right">R</button>
      <button type="button" class="wo-dock-btn" id="imDel" style="color:#fb7185;">Del</button>
    `;
    document.body.appendChild(imgToolbar);
    const r = img.getBoundingClientRect();
    imgToolbar.style.left = `${Math.max(8, Math.min(window.innerWidth - 530, r.left))}px`;
    imgToolbar.style.top = `${Math.max(58, r.top - 48)}px`;

    const commitImgStyle = () => {
      if (!selectedImg) return;
      tiptap.chain().focus().updateAttributes('image', { style: selectedImg.getAttribute('style') || '' }).run();
      scheduleSave();
    };
    const pxLbl = imgToolbar.querySelector<HTMLElement>('#imPx')!;
    imgToolbar.querySelector<HTMLInputElement>('#imSlider')?.addEventListener('input', (ev) => {
      if (!selectedImg) return;
      const px = `${(ev.target as HTMLInputElement).value}px`;
      selectedImg.style.width = px;
      selectedImg.style.height = selectedImg.style.aspectRatio ? 'auto' : 'auto';
      pxLbl.textContent = px;
      commitImgStyle();
    });
    imgToolbar.querySelectorAll<HTMLButtonElement>('[data-iw]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!selectedImg) return;
        selectedImg.style.width = b.dataset.iw!;
        selectedImg.style.height = 'auto';
        pxLbl.textContent = b.dataset.iw!;
        commitImgStyle();
      });
    });
    imgToolbar.querySelectorAll<HTMLButtonElement>('[data-ir]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!selectedImg) return;
        selectedImg.style.borderRadius = b.dataset.ir!;
        commitImgStyle();
      });
    });
    imgToolbar.querySelectorAll<HTMLButtonElement>('[data-iasp]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!selectedImg) return;
        selectedImg.style.aspectRatio = b.dataset.iasp!;
        selectedImg.style.objectFit = 'cover';
        commitImgStyle();
      });
    });
    imgToolbar.querySelectorAll<HTMLButtonElement>('[data-ia]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!selectedImg) return;
        const a = b.dataset.ia!;
        selectedImg.style.display = 'block';
        selectedImg.style.marginLeft = a === 'center' || a === 'right' ? 'auto' : '0';
        selectedImg.style.marginRight = a === 'center' || a === 'left' ? 'auto' : '0';
        commitImgStyle();
      });
    });
    imgToolbar.querySelector('#imDel')?.addEventListener('click', () => {
      tiptap.chain().focus().deleteSelection().run();
      hideImgToolbar();
      scheduleSave();
    });
  });

  let findBar: HTMLElement | null = null;
  function toggleFind() {
    if (findBar) { findBar.remove(); findBar = null; return; }
    findBar = document.createElement('div');
    findBar.className = 'dc-find-bar';
    findBar.innerHTML = `
      <input class="wo-input" id="dcFindQ" placeholder="Find…" style="width:130px;height:28px;" />
      <input class="wo-input" id="dcRepQ" placeholder="Replace…" style="width:130px;height:28px;" />
      <button type="button" class="wo-btn wo-btn-primary" id="dcRepAll" style="height:28px;">Replace All</button>
      <button type="button" class="wo-icon-btn" id="dcFindX">${iconSvg(X, 13)}</button>
    `;
    document.body.appendChild(findBar);
    findBar.querySelector('#dcFindX')?.addEventListener('click', () => { findBar?.remove(); findBar = null; });
    findBar.querySelector('#dcRepAll')?.addEventListener('click', () => {
      const q = (findBar!.querySelector('#dcFindQ') as HTMLInputElement).value;
      const rep = (findBar!.querySelector('#dcRepQ') as HTMLInputElement).value;
      if (!q) return;
      if (viewMode === 'md') {
        mdArea.value = mdArea.value.split(q).join(rep);
        toast('Replaced matches', 'ok');
      } else {
        const html = tiptap.getHTML();
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const next = html.replace(new RegExp(`(>[^<]*)${escaped}`, 'g'), (_m, pre) => `${pre}${escapeHtml(rep)}`);
        tiptap.commands.setContent(next);
        toast('Replaced matches', 'ok');
      }
      scheduleSave();
      updateStats();
    });
    (findBar.querySelector('#dcFindQ') as HTMLInputElement).focus();
  }

  // Toolbar Bindings via Tiptap Commands
  ribbon.querySelector('#dcUndo')?.addEventListener('click', () => tiptap.chain().focus().undo().run());
  ribbon.querySelector('#dcRedo')?.addEventListener('click', () => tiptap.chain().focus().redo().run());
  ribbon.querySelector('#dcBlock')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value;
    if (val === 'P') tiptap.chain().focus().setParagraph().run();
    else tiptap.chain().focus().toggleHeading({ level: Number(val) as 1 | 2 | 3 | 4 }).run();
    renderOutline();
  });
  ribbon.querySelector('#dcFont')?.addEventListener('change', (e) => {
    const key = (e.target as HTMLSelectElement).value;
    const f = FONT_OPTIONS.find((x) => x.key === key) || FONT_OPTIONS[0];
    if (tiptap.state.selection.empty) {
      doc.fontFamily = f.key;
      applyDocAppearance();
    } else {
      tiptap.chain().focus().setFontFamily(f.id).run();
    }
    scheduleSave();
  });
  ribbon.querySelector('#dcSize')?.addEventListener('change', (e) => {
    const px = (e.target as HTMLSelectElement).value;
    if (!px) return;
    tiptap.chain().focus().setFontSize(px).run();
    (e.target as HTMLSelectElement).value = '';
    scheduleSave();
  });
  ribbon.querySelectorAll<HTMLButtonElement>('[data-mark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mark!;
      const c = tiptap.chain().focus();
      if (m === 'bold') c.toggleBold().run();
      else if (m === 'italic') c.toggleItalic().run();
      else if (m === 'underline') c.toggleUnderline().run();
      else if (m === 'strike') c.toggleStrike().run();
      syncActiveButtons();
    });
  });
  ribbon.querySelector('#dcClearFmt')?.addEventListener('click', () => tiptap.chain().focus().unsetAllMarks().run());
  ribbon.querySelectorAll<HTMLButtonElement>('[data-align]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tiptap.chain().focus().setTextAlign(btn.dataset.align!).run();
      syncActiveButtons();
    });
  });
  ribbon.querySelectorAll<HTMLButtonElement>('[data-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.node === 'bulletList') tiptap.chain().focus().toggleBulletList().run();
      else if (btn.dataset.node === 'orderedList') tiptap.chain().focus().toggleOrderedList().run();
      syncActiveButtons();
    });
  });
  ribbon.querySelector('#dcCheck')?.addEventListener('click', () => tiptap.chain().focus().toggleTaskList().run());
  ribbon.querySelector('#dcColorBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openColorPicker(e.currentTarget as HTMLElement, TEXT_COLORS, (c) => tiptap.chain().focus().setColor(c).run());
  });
  ribbon.querySelector('#dcHlBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openColorPicker(e.currentTarget as HTMLElement, HL_COLORS, (c) => {
      if (!c) tiptap.chain().focus().unsetHighlight().run();
      else tiptap.chain().focus().setHighlight({ color: c }).run();
    });
  });
  ribbon.querySelector('#dcLink')?.addEventListener('click', () => {
    openTextModal('Insert Link', 'https://...', '', 'Apply Link', (url) => {
      if (/^https?:\/\//i.test(url)) tiptap.chain().focus().setLink({ href: url }).run();
      else toast('Enter a valid http(s) URL', 'err');
    });
  });
  ribbon.querySelector('#dcSymBtn')?.addEventListener('click', (e) => { e.stopPropagation(); openSymbolPicker(e.currentTarget as HTMLElement); });
  ribbon.querySelector('#dcImgBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { label: 'Upload Image (PNG / JPG / WebP / GIF)', icon: Upload, onClick: () => imgInput.click() },
      { label: 'Insert Image from URL', icon: LinkIcon, onClick: () => {
        openTextModal('Insert Image URL', 'https://...', '', 'Insert Image', (url) => {
          if (/^https?:\/\//i.test(url)) tiptap.chain().focus().setImage({ src: url }).run();
          else toast('Enter a valid http(s) image URL', 'err');
        });
      }},
    ]);
  });
  ribbon.querySelector('#dcTableBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const inTable = tiptap.isActive('table');
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { heading: 'Insert Table' },
      { label: '3 × 3 Table', onClick: () => tiptap.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
      { label: '4 × 4 Table', onClick: () => tiptap.chain().focus().insertTable({ rows: 4, cols: 4, withHeaderRow: true }).run() },
      { label: 'Custom Size…', onClick: () => {
        openTextModal('Custom Table Dimensions', 'Rows x Columns (e.g. 5x4)', '4x4', 'Insert Table', (val) => {
          const m = val.match(/(\d+)\s*[x×,\s]\s*(\d+)/i);
          const rows = Math.max(1, Math.min(20, m ? Number(m[1]) : 3));
          const cols = Math.max(1, Math.min(10, m ? Number(m[2]) : 3));
          tiptap.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
        });
      }},
      ...(inTable ? [
        { divider: true },
        { heading: 'Table Operations' },
        { label: 'Add Row After', onClick: () => tiptap.chain().focus().addRowAfter().run() },
        { label: 'Add Column After', onClick: () => tiptap.chain().focus().addColumnAfter().run() },
        { label: 'Merge / Split Cells', onClick: () => tiptap.chain().focus().mergeOrSplit().run() },
        { label: 'Toggle Header Row', onClick: () => tiptap.chain().focus().toggleHeaderRow().run() },
        { label: 'Delete Row', danger: true, onClick: () => tiptap.chain().focus().deleteRow().run() },
        { label: 'Delete Column', danger: true, onClick: () => tiptap.chain().focus().deleteColumn().run() },
        { label: 'Delete Table', danger: true, onClick: () => tiptap.chain().focus().deleteTable().run() },
      ] : []),
    ]);
  });

  async function openMailMergeModal() {
    syncContentToDoc();
    document.querySelector('.wo-modal-backdrop[data-kind="mailmerge"]')?.remove();
    const vars = Array.from(new Set(Array.from((doc.html + ' ' + doc.markdown).matchAll(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g)).map((m) => m[1])));
    const workbooks = await db.workbooks.list();
    const bd = document.createElement('div');
    bd.className = 'wo-modal-backdrop';
    bd.dataset.kind = 'mailmerge';
    bd.innerHTML = `
      <div class="wo-modal" style="max-width:540px;padding:20px;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;color:var(--ink-bright);">Mail Merge ({{variables}})</strong>
          <button type="button" class="wo-icon-btn" id="mmClose">${iconSvg(X, 14)}</button>
        </div>
        <div style="font-size:12px;color:var(--ink-secondary);">
          ${vars.length ? `Detected placeholders: <span class="mono" style="color:var(--ink-bright);">${vars.map((v) => `{{${escapeHtml(v)}}}`).join(', ')}</span>` : 'Tip: Type placeholders like <span class="mono">{{name}}</span> or <span class="mono">{{company}}</span> in your document first.'}
        </div>
        <div style="display:grid;gap:8px;max-height:220px;overflow-y:auto;" id="mmFields">
          ${(vars.length ? vars : ['name', 'company']).map((v) => `<label style="display:grid;gap:4px;font-size:11.5px;color:var(--ink-muted);"><span class="mono">{{${escapeHtml(v)}}}</span><input class="wo-input" data-mm-var="${escapeHtml(v)}" placeholder="Value for ${escapeHtml(v)}" style="height:34px;"/></label>`).join('')}
        </div>
        ${workbooks.length ? `<div style="border-top:1px solid var(--border);padding-top:10px;display:grid;gap:6px;">
          <span style="font-size:11.5px;color:var(--ink-secondary);">Or batch-merge rows from a Sheets workbook (row 1 = column headers):</span>
          <div style="display:flex;gap:8px;">
            <select class="wo-select" id="mmWbSel" style="flex:1;height:34px;border-radius:8px;">${workbooks.map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.title)}</option>`).join('')}</select>
            <button type="button" class="wo-btn" id="mmBatchBtn" style="height:34px;">Batch Export .docx</button>
          </div>
        </div>` : ''}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" class="wo-btn" id="mmCancel">Close</button>
          <button type="button" class="wo-btn wo-btn-primary" id="mmApply">Apply to Document</button>
        </div>
      </div>
    `;
    document.body.appendChild(bd);
    const close = () => bd.remove();
    bd.querySelector('#mmClose')?.addEventListener('click', close);
    bd.querySelector('#mmCancel')?.addEventListener('click', close);
    bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
    const replaceVars = (html: string, map: Record<string, string>) =>
      html.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (_, k) => {
        const matchKey = Object.keys(map).find((x) => x.toLowerCase() === k.toLowerCase());
        return matchKey ? escapeHtml(map[matchKey]) : `{{${k}}}`;
      });
    bd.querySelector('#mmApply')?.addEventListener('click', () => {
      const map: Record<string, string> = {};
      bd.querySelectorAll<HTMLInputElement>('[data-mm-var]').forEach((inp) => {
        if (inp.value.trim()) map[inp.dataset.mmVar!] = inp.value.trim();
      });
      if (!Object.keys(map).length) { toast('Enter at least one replacement value', 'err'); return; }
      doc.html = replaceVars(doc.html, map);
      tiptap.commands.setContent(doc.html);
      syncContentToDoc();
      updateStats();
      scheduleSave();
      close();
      toast('Mail merge applied', 'ok');
    });
    bd.querySelector('#mmBatchBtn')?.addEventListener('click', async () => {
      const wbId = (bd.querySelector('#mmWbSel') as HTMLSelectElement)?.value;
      const wb = workbooks.find((w) => w.id === wbId);
      const sheet = wb?.sheets[0];
      if (!sheet) return;
      const headers: Array<{ c: number; key: string }> = [];
      for (let c = 0; c < sheet.cols; c++) {
        const h = (sheet.cells[`${String.fromCharCode(65 + c)}1`] || '').trim();
        if (h) headers.push({ c, key: h });
      }
      if (!headers.length) { toast('Header row 1 in sheet is empty', 'err'); return; }
      let count = 0;
      for (let r = 1; r < sheet.rows; r++) {
        const map: Record<string, string> = {};
        let hasData = false;
        headers.forEach(({ c, key }) => {
          const v = (sheet.cells[`${String.fromCharCode(65 + c)}${r + 1}`] || '').trim();
          if (v) { map[key] = v; hasData = true; }
        });
        if (!hasData) continue;
        count++;
        const mergedHtml = replaceVars(doc.html, map);
        const blob = await exportDocxFromHtml(`${doc.title}-${count}`, mergedHtml, {
          pageSize: doc.pageSize,
          orientation: doc.orientation,
          margins: doc.margins,
          fontFamily: doc.fontFamily,
          headerText: doc.headerText,
          footerText: doc.footerText,
          lineHeight: doc.lineHeight,
          comments: doc.comments,
        });
        triggerDownload(blob, safeFilename(`${doc.title}-${map[headers[0].key] || count}`, 'docx'));
        if (count >= 25) break;
      }
      close();
      toast(count ? `Generated ${count} merged .docx file(s)` : 'No data rows found below row 1', count ? 'ok' : 'err');
    });
  }

  ribbon.querySelector('#dcInsertMore')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const transformSel = (fn: (s: string) => string) => {
      const { from, to, empty } = tiptap.state.selection;
      if (empty) return;
      const txt = tiptap.state.doc.textBetween(from, to, ' ');
      tiptap.chain().focus().insertContentAt({ from, to }, fn(txt)).run();
    };
    openPopoverMenu(e.currentTarget as HTMLElement, [
      { heading: 'Blocks' },
      { label: 'Table of Contents', onClick: insertToc },
      { label: 'Math Formula (KaTeX)', onClick: insertMath },
      { label: 'Footnote Reference', onClick: insertFootnote },
      { label: 'Mail Merge ({{variable}})…', icon: Sparkles, onClick: () => { void openMailMergeModal(); } },
      { label: 'Callout / Quote', icon: Quote, onClick: () => tiptap.chain().focus().toggleBlockquote().run() },
      { label: 'Code Block', icon: Code, onClick: () => tiptap.chain().focus().toggleCodeBlock().run() },
      { label: 'Divider Line', icon: Minus, onClick: () => tiptap.chain().focus().setHorizontalRule().run() },
      { label: 'Page Break', icon: SeparatorHorizontal, onClick: () => tiptap.chain().focus().insertContent([{ type: 'pageBreak' }, { type: 'paragraph' }]).run() },
      { label: 'Insert Date Stamp', icon: Sparkles, onClick: () => tiptap.chain().focus().insertContent(new Date().toISOString().slice(0, 10)).run() },
      { divider: true },
      { heading: 'Typography & Lists' },
      { label: 'Justify Text', icon: AlignJustify, onClick: () => tiptap.chain().focus().setTextAlign('justify').run() },
      { label: 'Line Spacing: Normal (1.5)', onClick: () => { doc.lineHeight = '1.5'; applyDocAppearance(); scheduleSave(); } },
      { label: 'Line Spacing: Double (2.0)', onClick: () => { doc.lineHeight = '2.0'; applyDocAppearance(); scheduleSave(); } },
      { label: 'Indent List Item', onClick: () => tiptap.chain().focus().sinkListItem(tiptap.isActive('taskList') ? 'taskItem' : 'listItem').run() },
      { label: 'Outdent List Item', onClick: () => tiptap.chain().focus().liftListItem(tiptap.isActive('taskList') ? 'taskItem' : 'listItem').run() },
      { label: 'UPPERCASE Selection', onClick: () => transformSel((s) => s.toUpperCase()) },
      { label: 'lowercase Selection', onClick: () => transformSel((s) => s.toLowerCase()) },
      { label: 'Subscript (x₂)', onClick: () => tiptap.chain().focus().toggleSubscript().run() },
      { label: 'Superscript (x²)', onClick: () => tiptap.chain().focus().toggleSuperscript().run() },
    ]);
  });

  imgInput.addEventListener('change', () => {
    const f = imgInput.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { tiptap.chain().focus().setImage({ src: String(reader.result) }).run(); };
    reader.readAsDataURL(f);
    imgInput.value = '';
  });

  importInput.addEventListener('change', async () => {
    const f = importInput.files?.[0];
    if (!f) return;
    try {
      const lower = f.name.toLowerCase();
      if (lower.endsWith('.docx')) {
        const res = await importDocxToHtml(f);
        doc.html = res.html;
        doc.markdown = res.markdown;
        if (res.comments?.length) doc.comments = res.comments;
      } else if (lower.endsWith('.odt')) {
        const res = await importOdtToHtml(f);
        doc.html = res.html;
        doc.markdown = res.markdown;
      } else {
        const txt = await f.text();
        doc.markdown = txt;
        doc.html = lower.endsWith('.html') ? sanitizeHtmlForDarkEditor(txt) : markdownToHtml(txt);
      }
      doc.title = f.name.replace(/\.[^.]+$/, '');
      if (shell.titleInput) shell.titleInput.value = doc.title;
      tiptap.commands.setContent(doc.html);
      mdArea.value = doc.markdown;
      setViewMode('edit');
      updateStats();
      renderOutline();
      scheduleSave();
      toast(`Imported ${f.name}`, 'ok');
    } catch (err: any) {
      toast(err?.message || 'Import failed', 'err');
    } finally {
      importInput.value = '';
    }
  });

  ribbon.querySelector('#dcTemplates')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPopoverMenu(e.currentTarget as HTMLElement, TEMPLATES.map((t) => ({ label: t.label, icon: FileText, onClick: () => loadTemplate(t) })));
  });
  ribbon.querySelector('#dcFilesBtn')?.addEventListener('click', () => toggleDrawer('files'));
  ribbon.querySelector('#dcPaperThemeBtn')?.addEventListener('click', () => {
    doc.paperTheme = doc.paperTheme === 'light' ? 'dark' : 'light';
    applyDocAppearance();
    scheduleSave();
  });
  ribbon.querySelector('#dcWordPreviewBtn')?.addEventListener('click', toggleWordPreview);

  paperHost.addEventListener('dblclick', (e) => {
    const mathEl = (e.target as HTMLElement).closest<HTMLElement>('.dc-math');
    if (!mathEl) return;
    const prev = mathEl.dataset.tex || '';
    openTextModal('Edit LaTeX Equation', 'e.g. \\frac{a}{b} = c', prev, 'Update Equation', (next) => {
      if (next !== prev) {
        tiptap.chain().focus().updateAttributes('mathFormula', { tex: next }).run();
        scheduleSave();
      }
    });
  });
  ribbon.querySelector('#dcPageBtn')?.addEventListener('click', openPageSetupModal);
  ribbon.querySelector('#dcMdToggle')?.addEventListener('click', toggleMdMode);
  ribbon.querySelector('#dcFindBtn')?.addEventListener('click', toggleFind);
  ribbon.querySelector('#dcOutlineBtn')?.addEventListener('click', () => toggleDrawer('outline'));
  ribbon.querySelector('#dcCommentsBtn')?.addEventListener('click', () => toggleDrawer('comments'));
  ribbon.querySelector('#dcHistoryBtn')?.addEventListener('click', () => toggleDrawer('history'));
  ribbon.querySelector('#dcZenBtn')?.addEventListener('click', toggleZen);
  ws.querySelectorAll('[data-close-drawer]').forEach((b) => b.addEventListener('click', () => {
    if (activeDrawer) toggleDrawer(activeDrawer);
  }));

  const micBtn = ribbon.querySelector<HTMLButtonElement>('#dcMic')!;
  micBtn.addEventListener('click', () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast('Dictation unavailable in this browser', 'err'); return; }
    if (recognition) { recognition.stop(); recognition = null; micBtn.classList.remove('is-active'); return; }
    recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (ev: any) => {
      const txt = ev.results[ev.results.length - 1]?.[0]?.transcript || '';
      if (txt) { tiptap.chain().focus().insertContent(txt + ' ').run(); }
    };
    recognition.onend = () => { micBtn.classList.remove('is-active'); recognition = null; };
    recognition.start();
    micBtn.classList.add('is-active');
  });

  mdArea.addEventListener('input', () => { updateStats(); scheduleSave(); });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFind(); }
    else if (e.key === 'Escape' && shell.root.classList.contains('is-zen')) toggleZen();
  });

  updateStats();
  renderOutline();

  registerWebMcpTools([
    {
      name: 'weboffice_docs_io',
      description: 'List, read, or save WebOffice documents.',
      inputSchema: {
        type: 'object',
        required: ['op'],
        properties: { op: { type: 'string', enum: ['list', 'read', 'save'] }, id: { type: 'string' }, title: { type: 'string' }, markdown: { type: 'string' } },
      },
      execute: async (args: Record<string, unknown>) => {
        const op = String(args.op);
        if (op === 'list') return (await db.docs.list()).map((d) => ({ id: d.id, title: d.title, updatedAt: d.updatedAt }));
        if (op === 'read') return doc;
        const saved = await db.docs.save({
          ...doc,
          id: typeof args.id === 'string' && args.id ? args.id : uid('doc'),
          title: typeof args.title === 'string' ? args.title : doc.title,
          markdown: typeof args.markdown === 'string' ? args.markdown : doc.markdown,
          html: typeof args.markdown === 'string' ? markdownToHtml(args.markdown) : doc.html,
        });
        return { ok: true, id: saved.id, title: saved.title };
      },
    },
  ]);
}

init();
