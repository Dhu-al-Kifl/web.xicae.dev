import { strToU8, unzipSync, zipSync } from 'fflate';
import {
  AlignmentType,
  BorderStyle,
  CommentRangeEnd,
  CommentRangeStart,
  CommentReference,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
} from 'docx';
import { renderAsync } from 'docx-preview';
import ExcelJS from 'exceljs';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import { colLetter } from './storage';
import { evaluateSheetFormula } from './formulas';
import type { SheetTab, SlideItem, SlideTheme } from './types';

function xmlEsc(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cssColorToHex(input: string | undefined): string | null {
  const rgba = parseCssColorRgba(input);
  if (!rgba || rgba[3] < 0.05) return null;
  return [rgba[0], rgba[1], rgba[2]].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();
}

const NAMED_COLORS: Record<string, [number, number, number]> = {
  black: [0, 0, 0],
  windowtext: [0, 0, 0],
  auto: [0, 0, 0],
  white: [255, 255, 255],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  darkgray: [169, 169, 169],
  silver: [192, 192, 192],
  navy: [0, 0, 128],
  darkblue: [0, 0, 139],
  blue: [0, 0, 255],
  red: [220, 38, 38],
  darkred: [139, 0, 0],
  green: [22, 163, 74],
  darkgreen: [0, 100, 0],
  yellow: [250, 204, 21],
  orange: [249, 115, 22],
  purple: [147, 51, 234],
  teal: [13, 148, 136],
  cyan: [6, 182, 212],
  magenta: [217, 70, 239],
};

export function parseCssColorRgba(input: string | undefined): [number, number, number, number] | null {
  if (!input) return null;
  const s = input.trim().toLowerCase();
  if (!s || s === 'transparent' || s === 'inherit' || s === 'initial' || s === 'unset') return null;
  if (NAMED_COLORS[s]) return [...NAMED_COLORS[s], 1];
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [r, g, b, a];
  }
  const rgb = s.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/);
  if (rgb) {
    return [
      Math.max(0, Math.min(255, Number(rgb[1]))),
      Math.max(0, Math.min(255, Number(rgb[2]))),
      Math.max(0, Math.min(255, Number(rgb[3]))),
      rgb[4] !== undefined ? Math.max(0, Math.min(1, Number(rgb[4]))) : 1,
    ];
  }
  return null;
}

export function rgbLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Strips white-page wrappers, page voids, white backgrounds, and black/dark ink from imported DOCX/HTML so text stays crisp on OLED dark paper. */
export function sanitizeHtmlForDarkEditor(rawHtml: string): string {
  if (typeof document === 'undefined' || !rawHtml) return rawHtml || '';
  const root = document.createElement('div');
  root.innerHTML = rawHtml;
  root.querySelectorAll('style, script, link, meta, title').forEach((n) => n.remove());

  const hasLightBg = (el: HTMLElement): boolean => {
    let cur: HTMLElement | null = el;
    while (cur && cur !== root) {
      const bg = parseCssColorRgba(cur.style.backgroundColor || cur.style.background);
      if (bg && bg[3] >= 0.35 && rgbLuminance(bg[0], bg[1], bg[2]) > 0.55) return true;
      cur = cur.parentElement;
    }
    return false;
  };

  root.querySelectorAll<HTMLElement>('*').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    el.removeAttribute('bgcolor');

    // Strip docx-preview / Word page-frame sizing & spacing that produce blank vertical voids
    if (tag === 'section' || tag === 'article' || tag === 'div' || tag === 'p' || tag === 'span') {
      if (!el.classList.contains('wo-page-break')) {
        el.style.removeProperty('min-height');
        el.style.removeProperty('max-height');
        el.style.removeProperty('height');
        el.style.removeProperty('width');
        el.style.removeProperty('min-width');
        el.style.removeProperty('max-width');
        el.style.removeProperty('box-shadow');
        el.style.removeProperty('position');
        el.style.removeProperty('top');
        el.style.removeProperty('left');
        if (tag === 'section' || tag === 'article' || tag === 'div') {
          el.style.removeProperty('padding');
          el.style.removeProperty('padding-top');
          el.style.removeProperty('padding-bottom');
          el.style.removeProperty('padding-left');
          el.style.removeProperty('padding-right');
          el.style.removeProperty('margin-top');
          el.style.removeProperty('margin-bottom');
        }
      }
    }

    if (tag === 'img') {
      el.style.maxWidth = '100%';
      el.style.height = 'auto';
    }

    // Strip white / light-paper backgrounds so dark editor shows OLED paper seamlessly
    const rawBg = el.style.backgroundColor || el.style.background;
    if (rawBg) {
      const rgba = parseCssColorRgba(rawBg);
      if (!rgba || rgba[3] < 0.05 || rgbLuminance(rgba[0], rgba[1], rgba[2]) > 0.78) {
        el.style.removeProperty('background');
        el.style.removeProperty('background-color');
      }
    }

    // Strip black / dark ink unless sitting inside an intentionally preserved light background
    const rawCol = el.style.color || el.getAttribute('color') || '';
    if (rawCol) {
      el.removeAttribute('color');
      const rgba = parseCssColorRgba(rawCol);
      if (rgba && !hasLightBg(el)) {
        const lum = rgbLuminance(rgba[0], rgba[1], rgba[2]);
        const isDarkWordLink = tag === 'a' && rgba[2] > 140 && rgba[0] < 70 && rgba[1] < 120;
        if (lum < 0.36 || isDarkWordLink) {
          el.style.removeProperty('color');
        }
      }
    }

    if (el.getAttribute('style') === '') el.removeAttribute('style');
  });

  // Normalize page break markers
  root.querySelectorAll<HTMLElement>('.wo-page-break, [data-page-break]').forEach((el) => {
    el.setAttribute('data-page-break', 'true');
    el.setAttribute('contenteditable', 'false');
    el.className = 'wo-page-break';
    el.removeAttribute('style');
    el.textContent = 'Page Break';
  });

  // Collapse runs of 2+ consecutive empty spacer paragraphs from Word pagination
  let emptyRun = 0;
  for (const child of Array.from(root.querySelectorAll('p'))) {
    const hasMedia = Boolean(child.querySelector('img, table, svg, [data-tex], [data-page-break]'));
    const txt = (child.textContent || '').replace(/\u00a0/g, '').trim();
    if (!hasMedia && !txt) {
      emptyRun++;
      if (emptyRun > 1) child.remove();
    } else {
      emptyRun = 0;
    }
  }

  return root.innerHTML;
}

async function resolveImageForDocx(src: string, hintW?: number, hintH?: number): Promise<{ data: Uint8Array; type: 'png' | 'jpg' | 'gif'; width: number; height: number } | null> {
  if (!src) return null;
  const fallbackW = Math.min(560, Math.max(48, hintW || 420));
  const fallbackH = Math.max(36, hintH || Math.round(fallbackW * 0.65));

  const decodeViaCanvas = async (url: string): Promise<{ data: Uint8Array; type: 'png'; width: number; height: number } | null> => {
    if (typeof document === 'undefined') return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const natW = img.naturalWidth || fallbackW;
        const natH = img.naturalHeight || fallbackH;
        const w = Math.min(560, hintW || natW);
        const h = hintH || Math.max(24, Math.round((natH / Math.max(1, natW)) * w));
        const canvas = document.createElement('canvas');
        canvas.width = natW;
        canvas.height = natH;
        canvas.getContext('2d')!.drawImage(img, 0, 0);
        canvas.toBlob(async (blob) => {
          if (!blob) { resolve(null); return; }
          resolve({ data: new Uint8Array(await blob.arrayBuffer()), type: 'png', width: w, height: h });
        }, 'image/png');
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  };

  const m = src.match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,(.+)$/i);
  if (m) {
    const sub = m[1].toLowerCase();
    if (sub === 'webp') return decodeViaCanvas(src);
    try {
      const bin = atob(m[2]);
      const data = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
      const dims = await decodeViaCanvas(src);
      const width = dims?.width || fallbackW;
      const height = dims?.height || fallbackH;
      return { data, type: sub === 'gif' ? 'gif' : sub === 'png' ? 'png' : 'jpg', width, height };
    } catch {
      return null;
    }
  }
  return decodeViaCanvas(src);
}

function latexEsc(s: string): string {
  return String(s ?? '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

function rtfEsc(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    const ch = s[i];
    if (ch === '\\' || ch === '{' || ch === '}') out += '\\' + ch;
    else if (code < 128) out += ch;
    else {
      const signed = code > 32767 ? code - 65536 : code;
      out += `\\u${signed}?`;
    }
  }
  return out;
}

export function exportRtf(title: string, markdown: string): Blob {
  const lines = markdown.split(/\r?\n/);
  let body = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { body += '\\par\n'; continue; }
    const formatInline = (text: string) =>
      rtfEsc(text).replace(/\*\*(.+?)\*\*/g, '\\b $1\\b0 ').replace(/\*(.+?)\*/g, '\\i $1\\i0 ').replace(/`(.+?)`/g, '\\f1 $1\\f0 ');
    if (line.startsWith('# ')) body += `\\fs36\\b ${formatInline(line.slice(2))}\\b0\\fs22\\par\n`;
    else if (line.startsWith('## ')) body += `\\fs28\\b ${formatInline(line.slice(3))}\\b0\\fs22\\par\n`;
    else if (line.startsWith('### ')) body += `\\fs24\\b ${formatInline(line.slice(4))}\\b0\\fs22\\par\n`;
    else if (/^[-*]\s+/.test(line)) body += `\\bullet  ${formatInline(line.replace(/^[-*]\s+/, ''))}\\par\n`;
    else if (/^\d+\.\s+/.test(line)) body += `${formatInline(line)}\\par\n`;
    else body += `${formatInline(line)}\\par\n`;
  }
  const rtf = `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fswiss Helvetica;}{\\f1\\fmodern Courier New;}}{\\info{\\title ${rtfEsc(title)}}}\\fs22\n${body}}`;
  return new Blob([rtf], { type: 'application/rtf' });
}

export function exportLatex(title: string, markdown: string): Blob {
  const lines = markdown.split(/\r?\n/);
  let body = '';
  let inList = false;
  const closeList = () => { if (inList) { body += '\\end{itemize}\n\n'; inList = false; } };
  const inline = (txt: string) =>
    latexEsc(txt).replace(/\*\*(.+?)\*\*/g, '\\textbf{$1}').replace(/\*(.+?)\*/g, '\\textit{$1}').replace(/`(.+?)`/g, '\\texttt{$1}');

  for (const raw of lines) {
    const t = raw.trim();
    if (!t) { closeList(); continue; }
    if (/^[-*]\s+/.test(t)) {
      if (!inList) { body += '\\begin{itemize}\n'; inList = true; }
      body += `  \\item ${inline(t.replace(/^[-*]\s+/, ''))}\n`;
      continue;
    }
    closeList();
    if (t.startsWith('# ')) body += `\\section{${inline(t.slice(2))}}\n\n`;
    else if (t.startsWith('## ')) body += `\\subsection{${inline(t.slice(3))}}\n\n`;
    else if (t.startsWith('### ')) body += `\\subsubsection{${inline(t.slice(4))}}\n\n`;
    else body += `${inline(t)}\n\n`;
  }
  closeList();
  const tex = `\\documentclass{article}\n\\usepackage[utf8]{inputenc}\n\\title{${latexEsc(title)}}\n\\date{\\today}\n\\begin{document}\n\\maketitle\n\n${body}\\end{document}\n`;
  return new Blob([tex], { type: 'application/x-tex' });
}

export function exportOpml(title: string, markdown: string): Blob {
  const items = markdown
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `    <outline text="${xmlEsc(l.replace(/^[#\-\*\s]+/, ''))}" />`)
    .join('\n');
  const opml = `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n  <head><title>${xmlEsc(title)}</title><dateCreated>${new Date().toUTCString()}</dateCreated></head>\n  <body>\n${items}\n  </body>\n</opml>`;
  return new Blob([opml], { type: 'text/x-opml' });
}

export function exportOdt(title: string, markdown: string): Blob {
  const lines = markdown.split(/\r?\n/);
  let contentXmlBody = `<text:h text:outline-level="1">${xmlEsc(title)}</text:h>`;
  for (const raw of lines) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith('# ')) contentXmlBody += `<text:h text:outline-level="1">${xmlEsc(t.slice(2))}</text:h>`;
    else if (t.startsWith('## ')) contentXmlBody += `<text:h text:outline-level="2">${xmlEsc(t.slice(3))}</text:h>`;
    else if (t.startsWith('### ')) contentXmlBody += `<text:h text:outline-level="3">${xmlEsc(t.slice(4))}</text:h>`;
    else if (/^[-*]\s+/.test(t)) contentXmlBody += `<text:list><text:list-item><text:p>${xmlEsc(t.replace(/^[-*]\s+/, ''))}</text:p></text:list-item></text:list>`;
    else contentXmlBody += `<text:p>${xmlEsc(t)}</text:p>`;
  }
  const zipped = zipSync({
    mimetype: [strToU8('application/vnd.oasis.opendocument.text'), { level: 0 }],
    'META-INF/manifest.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/></manifest:manifest>`),
    'styles.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?><office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.3"><office:styles/></office:document-styles>`),
    'content.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3"><office:body><office:text>${contentXmlBody}</office:text></office:body></office:document-content>`),
  });
  return new Blob([zipped as unknown as BlobPart], { type: 'application/vnd.oasis.opendocument.text' });
}

export interface DocxExportOptions {
  pageSize?: 'a4' | 'letter' | 'legal' | 'endless';
  orientation?: 'portrait' | 'landscape';
  margins?: 'compact' | 'normal' | 'wide';
  fontFamily?: string;
  headerText?: string;
  footerText?: string;
  lineHeight?: string;
  comments?: Array<{ id: string; author: string; text: string; createdAt: number }>;
}

const DOCX_FONT_MAP: Record<string, string> = {
  sans: 'Calibri',
  inter: 'Arial',
  serif: 'Georgia',
  playfair: 'Georgia',
  lora: 'Georgia',
  georgia: 'Georgia',
  mono: 'Consolas',
  fira: 'Consolas',
  courier: 'Courier New',
};

/** Real MS Office Word (.docx) generator backed by `docx` (Packer.toBlob) with full inline styles, tables, image scaling & headers/footers. */
export async function exportDocxFromHtml(title: string, html: string, opts: DocxExportOptions = {}): Promise<Blob> {
  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  const defaultFont = DOCX_FONT_MAP[opts.fontFamily || 'sans'] || 'Calibri';
  const lineSpacing = Math.round((parseFloat(opts.lineHeight || '1.5') || 1.5) * 240);

  interface RunStyle {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    sub?: boolean;
    sup?: boolean;
    code?: boolean;
    color?: string;
    bg?: string;
    sizeHalfPt?: number;
    font?: string;
  }

  const walkInline = async (node: Node, st: RunStyle): Promise<Array<TextRun | ImageRun>> => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (!text) return [];
      return [
        new TextRun({
          text,
          bold: st.bold,
          italics: st.italic,
          underline: st.underline ? { type: UnderlineType.SINGLE } : undefined,
          strike: st.strike,
          subScript: st.sub,
          superScript: st.sup,
          font: st.code ? 'Consolas' : st.font || defaultFont,
          size: st.sizeHalfPt || (st.code ? 20 : 22),
          color: st.color,
          shading: st.bg ? { type: ShadingType.CLEAR, fill: st.bg } : undefined,
        }),
      ];
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === 'br') return [new TextRun({ break: 1 })];
    if (tag === 'img') {
      const src = el.getAttribute('src') || '';
      const wAttr = parseInt(el.style.width || el.getAttribute('width') || '', 10) || (el as HTMLImageElement).naturalWidth || undefined;
      const hAttr = parseInt(el.style.height || el.getAttribute('height') || '', 10) || (el as HTMLImageElement).naturalHeight || undefined;
      const img = await resolveImageForDocx(src, wAttr, hAttr);
      if (!img) return [];
      return [new ImageRun({ data: img.data, type: img.type, transformation: { width: img.width, height: img.height } })];
    }

    const next: RunStyle = { ...st };
    if (tag === 'strong' || tag === 'b') next.bold = true;
    if (tag === 'em' || tag === 'i') next.italic = true;
    if (tag === 'u') next.underline = true;
    if (tag === 's' || tag === 'strike' || tag === 'del') next.strike = true;
    if (tag === 'sub') next.sub = true;
    if (tag === 'sup') next.sup = true;
    if (tag === 'code') next.code = true;
    if (tag === 'mark') next.bg = cssColorToHex(el.style.backgroundColor) || 'FEF08A';
    if (el.style.fontWeight === 'bold' || Number(el.style.fontWeight) >= 600) next.bold = true;
    if (el.style.fontStyle === 'italic') next.italic = true;
    if (el.style.color) {
      const hx = cssColorToHex(el.style.color);
      if (hx && hx !== 'E4E4E7' && hx !== 'FFFFFF') next.color = hx;
    }
    if (el.style.backgroundColor) {
      const hx = cssColorToHex(el.style.backgroundColor);
      if (hx && hx !== '000000') next.bg = hx;
    }
    if (el.style.fontFamily) next.font = el.style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
    if (el.style.fontSize) {
      const px = parseFloat(el.style.fontSize);
      if (px > 0) next.sizeHalfPt = Math.round(px * 1.5);
    }
    if (tag === 'a') {
      next.color = next.color || '2563EB';
      next.underline = true;
    }

    const out: Array<TextRun | ImageRun> = [];
    for (const child of Array.from(el.childNodes)) {
      out.push(...(await walkInline(child, next)));
    }
    return out;
  };

  const getAlign = (el: HTMLElement) => {
    const a = (el.style.textAlign || el.getAttribute('align') || '').toLowerCase();
    if (a === 'center') return AlignmentType.CENTER;
    if (a === 'right') return AlignmentType.RIGHT;
    if (a === 'justify') return AlignmentType.BOTH;
    return undefined;
  };

  const children: Array<Paragraph | Table> = [];
  const walkBlock = async (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = (node.textContent || '').trim();
      if (t) children.push(new Paragraph({ children: [new TextRun({ text: t, font: defaultFont, size: 22 })], spacing: { line: lineSpacing } }));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const alignment = getAlign(el);

    if (el.classList.contains('wo-page-break')) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      return;
    }
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const heading =
        tag === 'h1' ? HeadingLevel.HEADING_1 : tag === 'h2' ? HeadingLevel.HEADING_2 : tag === 'h3' ? HeadingLevel.HEADING_3 : HeadingLevel.HEADING_4;
      const sz = tag === 'h1' ? 40 : tag === 'h2' ? 30 : tag === 'h3' ? 25 : 22;
      children.push(new Paragraph({ heading, alignment, spacing: { before: 200, after: 100 }, children: await walkInline(el, { bold: true, sizeHalfPt: sz }) }));
      return;
    }
    if (tag === 'hr') {
      children.push(new Paragraph({ border: { bottom: { color: 'CCCCCC', space: 1, style: BorderStyle.SINGLE, size: 6 } } }));
      return;
    }
    if (tag === 'blockquote' || el.classList.contains('wo-callout')) {
      children.push(
        new Paragraph({
          alignment,
          indent: { left: 480 },
          border: { left: { color: '888888', space: 12, style: BorderStyle.SINGLE, size: 18 } },
          shading: el.classList.contains('wo-callout') ? { type: ShadingType.CLEAR, fill: 'F4F4F5' } : undefined,
          spacing: { before: 120, after: 120, line: lineSpacing },
          children: await walkInline(el, { italic: tag === 'blockquote' }),
        })
      );
      return;
    }
    if (tag === 'pre') {
      for (const ln of (el.textContent || '').split(/\r?\n/)) {
        children.push(new Paragraph({ shading: { type: ShadingType.CLEAR, fill: 'F4F4F5' }, indent: { left: 240, right: 240 }, children: [new TextRun({ text: ln, font: 'Consolas', size: 19 })] }));
      }
      return;
    }
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === 'li') as HTMLElement[];
      for (let i = 0; i < items.length; i++) {
        const li = items[i];
        const cb = li.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
        const prefix = cb ? (cb.checked ? '☑ ' : '☐ ') : tag === 'ol' ? `${i + 1}. ` : '• ';
        const clone = li.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('input[type="checkbox"]').forEach((n) => n.remove());
        children.push(
          new Paragraph({
            indent: { left: 480, hanging: 240 },
            spacing: { line: lineSpacing, after: 60 },
            children: [new TextRun({ text: prefix, bold: true, font: defaultFont, size: 22 }), ...(await walkInline(clone, {}))],
          })
        );
      }
      return;
    }
    if (tag === 'table') {
      const trs = Array.from(el.querySelectorAll('tr'));
      if (!trs.length) return;
      const rows: TableRow[] = [];
      for (const tr of trs) {
        const cells = Array.from(tr.querySelectorAll('th,td')) as HTMLElement[];
        const tcs: TableCell[] = [];
        for (const cell of cells) {
          const isTh = cell.tagName.toLowerCase() === 'th';
          tcs.push(
            new TableCell({
              shading: isTh ? { type: ShadingType.CLEAR, fill: 'F4F4F5' } : undefined,
              margins: { top: 90, bottom: 90, left: 130, right: 130 },
              children: [new Paragraph({ alignment: getAlign(cell), children: await walkInline(cell, { bold: isTh }) })],
            })
          );
        }
        rows.push(new TableRow({ children: tcs }));
      }
      children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
      children.push(new Paragraph({}));
      return;
    }
    const runs = await walkInline(el, {});
    children.push(new Paragraph({ alignment, spacing: { after: 120, line: lineSpacing }, children: runs }));
  };

  for (const child of Array.from(wrap.childNodes)) {
    await walkBlock(child);
  }
  if (!children.length) children.push(new Paragraph({ children: [new TextRun(title || '')] }));

  const validComments = (opts.comments || []).filter((c) => c && c.text?.trim());
  const docxComments = validComments.map((c, idx) => ({
    id: idx,
    author: c.author || 'Author',
    date: new Date(c.createdAt || Date.now()),
    children: [new Paragraph({ children: [new TextRun(c.text)] })],
  }));
  if (validComments.length) {
    const anchorIdx = children.findIndex((c) => c instanceof Paragraph);
    const targetPara = anchorIdx >= 0 ? (children[anchorIdx] as Paragraph) : null;
    if (targetPara) {
      validComments.forEach((_, idx) => {
        (targetPara as any).root?.unshift(new CommentRangeStart(idx));
        (targetPara as any).addChildElement?.(new CommentRangeEnd(idx));
        (targetPara as any).addChildElement?.(new CommentReference(idx));
      });
    } else {
      children.unshift(
        new Paragraph({
          children: validComments.flatMap((_, idx) => [
            new CommentRangeStart(idx),
            new TextRun(' '),
            new CommentRangeEnd(idx),
            new CommentReference(idx),
          ]),
        })
      );
    }
  }

  let pgW = 11906;
  let pgH = 16838;
  if (opts.pageSize === 'letter' || opts.pageSize === 'legal') {
    pgW = 12240;
    pgH = opts.pageSize === 'legal' ? 20160 : 15840;
  }
  const mar = opts.margins === 'compact' ? 720 : opts.margins === 'wide' ? 1680 : 1134;

  const doc = new Document({
    title: title || 'Document',
    creator: 'WebOffice by Xicae',
    ...(docxComments.length ? { comments: { children: docxComments } } : {}),
    sections: [
      {
        properties: {
          page: {
            size: {
              width: pgW,
              height: pgH,
              orientation: opts.orientation === 'landscape' ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: { top: mar, right: mar, bottom: mar, left: mar },
          },
        },
        headers: opts.headerText?.trim()
          ? { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: opts.headerText, color: '777777', size: 18 })] })] }) }
          : undefined,
        footers: opts.footerText?.trim()
          ? { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: opts.footerText, color: '777777', size: 18 })] })] }) }
          : undefined,
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function exportDocx(title: string, markdown: string): Promise<Blob> {
  return exportDocxFromHtml(title, markdownToHtml(markdown));
}

/** Real MS Office `.docx` visual renderer using `docx-preview` inside a container for pixel-accurate preview or native Word import! */
export async function renderDocxPreview(fileOrBlob: Blob | ArrayBuffer, container: HTMLElement): Promise<void> {
  const buf = fileOrBlob instanceof ArrayBuffer ? fileOrBlob : await fileOrBlob.arrayBuffer();
  await renderAsync(buf, container, undefined, {
    className: 'wo-docx-preview',
    inWrapper: false,
    ignoreWidth: false,
    ignoreHeight: false,
    breakPages: true,
    useBase64URL: true,
  });
}

/** Native `.docx` import powered by `docx-preview` + dark-editor contrast normalization so shapes, images, tables & colors import cleanly! */
export async function importDocxToHtml(
  file: File
): Promise<{ html: string; markdown: string; comments?: Array<{ id: string; author: string; text: string; createdAt: number }> }> {
  const ab = await file.arrayBuffer();
  const host = document.createElement('div');
  host.style.display = 'none';
  await renderDocxPreview(ab, host);
  const sections = Array.from(host.querySelectorAll('section.wo-docx-preview'));
  const rawHtml = sections.length
    ? sections.map((sec) => sec.innerHTML).join('<div class="wo-page-break" data-page-break="true" contenteditable="false">Page Break</div>')
    : host.innerHTML;

  let comments: Array<{ id: string; author: string; text: string; createdAt: number }> = [];
  try {
    const files = unzipSync(new Uint8Array(ab));
    if (!rawHtml.trim() && !files['word/document.xml']) throw new Error('Invalid DOCX file');
    const cXml = files['word/comments.xml'];
    if (cXml) {
      const xmlText = new TextDecoder().decode(cXml);
      const parsed = new DOMParser().parseFromString(xmlText, 'application/xml');
      const nodes = Array.from(parsed.getElementsByTagName('w:comment'));
      const list = nodes.length ? nodes : Array.from(parsed.getElementsByTagNameNS('*', 'comment'));
      comments = list
        .map((n, idx) => {
          const text = Array.from(n.querySelectorAll('*'))
            .filter((el) => el.localName === 't')
            .map((el) => el.textContent || '')
            .join('')
            .trim();
          const author = n.getAttribute('w:author') || n.getAttribute('author') || 'Reviewer';
          const dateStr = n.getAttribute('w:date') || n.getAttribute('date') || '';
          const ts = dateStr ? Date.parse(dateStr) || Date.now() : Date.now();
          return {
            id: `docx_cmt_${idx}_${Date.now().toString(36)}`,
            author,
            text,
            createdAt: ts,
          };
        })
        .filter((c) => c.text.length > 0);
    }
  } catch (err) {
    if (!rawHtml.trim()) throw err;
  }
  const html = sanitizeHtmlForDarkEditor(rawHtml);
  return { html, markdown: htmlToMarkdown(html), comments };
}

/** REAL Microsoft Excel (.xlsx) generator powered by ExcelJS! Preserves formulas, styles, fills, borders, numFmts, column widths, freeze panes & autoFilter. */
export async function exportXlsx(sheets: SheetTab[]): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'WebOffice by Xicae';
  wb.created = new Date();

  const sheetByName = new Map(sheets.map((sh) => [sh.name.toLowerCase(), sh]));
  const resolveCell = (active: SheetTab) => (addr: string): string => {
    const bang = addr.indexOf('!');
    if (bang > 0) {
      const shName = addr.slice(0, bang).replace(/^'|'$/g, '').toLowerCase();
      return sheetByName.get(shName)?.cells[addr.slice(bang + 1).replace(/\$/g, '').toUpperCase()] ?? '';
    }
    return active.cells[addr.replace(/\$/g, '').toUpperCase()] ?? '';
  };

  for (const sheet of sheets) {
    const views: Partial<ExcelJS.WorksheetView>[] = [];
    if (sheet.freezeRow || sheet.freezeCol) {
      views.push({ state: 'frozen', xSplit: sheet.freezeCol ? 1 : 0, ySplit: sheet.freezeRow ? 1 : 0 });
    }
    const ws = wb.addWorksheet(sheet.name.slice(0, 31) || 'Sheet', { views });
    const getter = resolveCell(sheet);

    // Apply custom column widths
    Object.entries(sheet.colWidths || {}).forEach(([ci, px]) => {
      let colIdx = Number.isFinite(Number(ci)) ? Number(ci) + 1 : NaN;
      if (!Number.isFinite(colIdx) && /^[A-Za-z]+$/.test(ci)) {
        colIdx = ci.toUpperCase().split('').reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0);
      }
      if (Number.isFinite(colIdx) && colIdx >= 1) {
        const col = ws.getColumn(colIdx);
        if (col) col.width = Math.max(8, Math.round(Number(px) / 7));
      }
    });
    // Apply custom row heights
    Object.entries(sheet.rowHeights || {}).forEach(([ri, px]) => {
      const rIdx = Number(ri) + 1;
      if (Number.isFinite(rIdx) && rIdx >= 1 && Number(px) > 10) {
        ws.getRow(rIdx).height = Math.round(Number(px) * 0.75);
      }
    });

    let maxR = 1;
    const refs = new Set([...Object.keys(sheet.cells), ...Object.keys(sheet.styles)]);
    for (const ref of refs) {
      const m = ref.match(/^([A-Z]+)(\d+)$/);
      if (!m) continue;
      const r = parseInt(m[2], 10);
      maxR = Math.max(maxR, r);
      const raw = sheet.cells[ref] ?? '';
      const st = sheet.styles[ref];
      if (raw === '' && !st) continue;

      const cell = ws.getCell(ref);
      if (raw.startsWith('=')) {
        const res = evaluateSheetFormula(raw, getter);
        const safeRes = typeof res === 'string' && res.startsWith('__SPARKLINE__:') ? '' : typeof res === 'boolean' ? (res ? 1 : 0) : res;
        cell.value = { formula: raw.slice(1), result: safeRes };
      } else if (raw !== '') {
        const n = Number(raw);
        cell.value = !Number.isNaN(n) && raw.trim() !== '' ? n : raw;
      }

      if (st) {
        const colorHex = cssColorToHex(st.color);
        cell.font = {
          name: 'Calibri',
          size: st.fontSize || 11,
          bold: Boolean(st.bold),
          italic: Boolean(st.italic),
          underline: Boolean(st.underline),
          strike: Boolean(st.strike),
          color: colorHex ? { argb: `FF${colorHex}` } : undefined,
        };
        const bgHex = cssColorToHex(st.bg);
        if (bgHex) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${bgHex}` } };
        }
        if (st.border) {
          const thin = { style: 'thin' as const, color: { argb: 'FFD4D4D8' } };
          cell.border = { top: thin, left: thin, bottom: thin, right: thin };
        }
        if (st.align || st.wrap) {
          cell.alignment = { horizontal: st.align, wrapText: Boolean(st.wrap) };
        }
        if (st.format === 'currency') {
          const sym = st.currency || '$';
          const dec = st.decimals ?? 2;
          cell.numFmt = `${sym}#,##0${dec > 0 ? '.' + '0'.repeat(dec) : ''}`;
        } else if (st.format === 'percent') {
          const dec = st.decimals ?? 1;
          cell.numFmt = `0${dec > 0 ? '.' + '0'.repeat(dec) : ''}%`;
        } else if (st.format === 'number') {
          const dec = st.decimals ?? 2;
          cell.numFmt = `#,##0${dec > 0 ? '.' + '0'.repeat(dec) : ''}`;
        }
      }
    }

    if (sheet.merges?.length) {
      sheet.merges.forEach((m) => {
        try { ws.mergeCells(m); } catch { /* ignore invalid overlap */ }
      });
    }
    if (sheet.validations) {
      Object.entries(sheet.validations).forEach(([addr, opts]) => {
        if (!opts?.length) return;
        try {
          ws.getCell(addr).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [`"${opts.map((o) => o.replace(/"/g, '')).join(',')}"`],
          };
        } catch { /* ignore invalid addr */ }
      });
    }

    if (Object.keys(sheet.cells).length > 0) {
      ws.autoFilter = `A1:${colLetter(Math.max(0, Math.min(25, (sheet.cols || 12) - 1)))}${Math.max(2, maxR)}`;
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/** Real Microsoft Excel (.xlsx) importer powered by ExcelJS preserving formulas, styles, colors, fills, number formats, column widths, merges, validations & freeze panes! */
export async function importXlsx(file: File): Promise<SheetTab[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  if (!wb.worksheets.length) throw new Error('No worksheets found in XLSX file.');

  return wb.worksheets.map((ws, idx) => {
    const cells: Record<string, string> = {};
    const styles: SheetTab['styles'] = {};
    const colWidths: Record<number, number> = {};
    const rowHeights: Record<number, number> = {};
    const validations: Record<string, string[]> = {};
    const merges: string[] = Array.isArray((ws as any).model?.merges) ? [...(ws as any).model.merges] : [];
    let maxRow = 40;
    let maxCol = 16;

    ws.columns?.forEach((col, cIdx) => {
      if (col.width) colWidths[cIdx] = Math.max(70, Math.round(col.width * 7));
    });

    ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      maxRow = Math.max(maxRow, rowNumber + 8);
      if (row.height && row.height > 12) rowHeights[rowNumber - 1] = Math.round(row.height / 0.75);
      row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
        maxCol = Math.max(maxCol, Math.min(26, colNumber + 2));
        const addr = `${colLetter(colNumber - 1)}${rowNumber}`;
        const v = cell.value as any;
        if (v && typeof v === 'object' && 'formula' in v) {
          cells[addr] = `=${v.formula}`;
        } else if (v && typeof v === 'object' && 'richText' in v) {
          cells[addr] = (v.richText || []).map((r: any) => r.text || '').join('');
        } else if (v instanceof Date) {
          cells[addr] = v.toISOString().slice(0, 10);
        } else if (v !== null && v !== undefined) {
          cells[addr] = String(v);
        }

        if (cell.dataValidation?.type === 'list' && typeof cell.dataValidation.formulae?.[0] === 'string') {
          const raw = cell.dataValidation.formulae[0].replace(/^"|"$/g, '');
          const opts = raw.split(',').map((s) => s.trim()).filter(Boolean);
          if (opts.length) validations[addr] = opts;
        }

        const st: NonNullable<SheetTab['styles'][string]> = {};
        if (cell.font?.bold) st.bold = true;
        if (cell.font?.italic) st.italic = true;
        if (cell.font?.underline) st.underline = true;
        if (cell.font?.strike) st.strike = true;
        const fc = cell.font?.color?.argb;
        const fg = (cell.fill as any)?.fgColor?.argb;
        if (fg && fg.length >= 6 && fg.slice(-6).toUpperCase() !== 'FFFFFF' && fg.toUpperCase() !== '00000000') {
          st.bg = `#${fg.slice(-6)}`;
        }
        const bgRgba = parseCssColorRgba(st.bg);
        const bgLight = Boolean(bgRgba && rgbLuminance(bgRgba[0], bgRgba[1], bgRgba[2]) > 0.52);
        if (fc && fc.length >= 6) {
          const hex = `#${fc.slice(-6)}`;
          const fcRgba = parseCssColorRgba(hex);
          const fcLum = fcRgba ? rgbLuminance(fcRgba[0], fcRgba[1], fcRgba[2]) : 0;
          if (bgLight ? fcLum < 0.72 : fcLum >= 0.34) st.color = hex;
        }
        if (bgLight && !st.color) st.color = '#09090B';
        if (cell.alignment?.horizontal && ['left', 'center', 'right'].includes(cell.alignment.horizontal)) {
          st.align = cell.alignment.horizontal as 'left' | 'center' | 'right';
        }
        if (cell.alignment?.wrapText) st.wrap = true;
        if (cell.border?.top || cell.border?.bottom || cell.border?.left || cell.border?.right) st.border = true;
        if (cell.numFmt?.includes('%')) st.format = 'percent';
        else if (/[$€£₹¥]/.test(cell.numFmt || '')) {
          st.format = 'currency';
          const m = cell.numFmt!.match(/[$€£₹¥]/);
          if (m) st.currency = m[0] as any;
        }
        if (Object.keys(st).length) styles[addr] = st;
      });
    });

    const view = ws.views?.[0] as any;
    return {
      id: `sheet-${idx + 1}`,
      name: ws.name || `Sheet ${idx + 1}`,
      rows: Math.min(200, maxRow),
      cols: Math.min(26, maxCol),
      cells,
      styles,
      colWidths,
      rowHeights: Object.keys(rowHeights).length ? rowHeights : undefined,
      freezeRow: Boolean(view?.state === 'frozen' && (view?.ySplit || 0) > 0),
      freezeCol: Boolean(view?.state === 'frozen' && (view?.xSplit || 0) > 0),
      rules: [],
      merges,
      validations,
    };
  });
}

export function sheetToMatrix(sheet: SheetTab): string[][] {
  let maxR = 0;
  let maxC = 0;
  const getter = (a: string) => sheet.cells[a.toUpperCase()] ?? '';
  for (const [ref, raw] of Object.entries(sheet.cells)) {
    if (!raw) continue;
    const m = ref.match(/^([A-Z]+)(\d+)$/);
    if (!m) continue;
    const c = m[1].split('').reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
    const r = Number(m[2]) - 1;
    maxR = Math.max(maxR, r);
    maxC = Math.max(maxC, c);
  }
  const rows: string[][] = [];
  for (let r = 0; r <= maxR; r++) {
    const row: string[] = [];
    for (let c = 0; c <= maxC; c++) {
      const raw = sheet.cells[`${colLetter(c)}${r + 1}`] ?? '';
      row.push(raw.startsWith('=') ? String(evaluateSheetFormula(raw, getter)) : raw);
    }
    rows.push(row);
  }
  return rows;
}

export function exportCsv(sheet: SheetTab): Blob {
  const matrix = sheetToMatrix(sheet);
  const esc = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return new Blob([matrix.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
}

export function exportTsv(sheet: SheetTab): Blob {
  const matrix = sheetToMatrix(sheet);
  const esc = (v: string) => v.replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
  return new Blob([matrix.map((r) => r.map(esc).join('\t')).join('\n')], { type: 'text/tab-separated-values;charset=utf-8' });
}

export function exportSheetJson(sheet: SheetTab): Blob {
  const m = sheetToMatrix(sheet);
  if (!m.length) return new Blob(['[]'], { type: 'application/json' });
  const headers = m[0].map((h, i) => h.trim() || `col_${i + 1}`);
  const objs = m.slice(1).map((row) => {
    const o: Record<string, string> = {};
    headers.forEach((h, i) => { o[h] = row[i] ?? ''; });
    return o;
  });
  return new Blob([JSON.stringify(objs, null, 2)], { type: 'application/json' });
}

export function exportSheetYaml(sheet: SheetTab): Blob {
  const m = sheetToMatrix(sheet);
  if (!m.length) return new Blob(['[]\n'], { type: 'text/yaml' });
  const headers = m[0].map((h, i) => h.trim() || `col_${i + 1}`);
  const yamlStr = (s: string) => JSON.stringify(String(s));
  const out = m
    .slice(1)
    .map((row) => {
      const fields = headers.map((h, i) => `  ${/^[a-zA-Z0-9_-]+$/.test(h) ? h : yamlStr(h)}: ${yamlStr(row[i] ?? '')}`);
      return `-\n${fields.join('\n')}`;
    })
    .join('\n');
  return new Blob([out + '\n'], { type: 'text/yaml;charset=utf-8' });
}

export function exportSheetMarkdown(sheet: SheetTab): Blob {
  const m = sheetToMatrix(sheet);
  if (!m.length) return new Blob([''], { type: 'text/markdown' });
  const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const header = `| ${m[0].map(esc).join(' | ')} |`;
  const sep = `| ${m[0].map(() => '---').join(' | ')} |`;
  const body = m.slice(1).map((r) => `| ${r.map(esc).join(' | ')} |`).join('\n');
  return new Blob([[header, sep, body].join('\n')], { type: 'text/markdown;charset=utf-8' });
}

const SLIDE_THEME_COLORS: Record<SlideTheme, { bg: string; fg: string; accent: string; muted: string }> = {
  obsidian: { bg: '050507', fg: 'FFFFFF', accent: 'E4E4E7', muted: 'A1A1AA' },
  gold: { bg: '0A0A0C', fg: 'FAFAFA', accent: 'D4D4D8', muted: 'A1A1AA' },
  minimal: { bg: '000000', fg: 'FFFFFF', accent: 'FFFFFF', muted: '71717A' },
  ivory: { bg: 'F8FAFC', fg: '09090B', accent: '18181B', muted: '52525B' },
  slate: { bg: '090D16', fg: 'F0F6FC', accent: '38BDF8', muted: '8B949E' },
  crimson: { bg: '090507', fg: 'FFF1F2', accent: 'FB7185', muted: 'A1A1AA' },
};

/** Real PowerPoint (.pptx) generator powered by PptxGenJS supporting 16:9 / 4:3, proportional image sizing, vector shapes, KPI cards, two-column & quotes! */
export async function exportPptx(title: string, slides: SlideItem[], theme: SlideTheme, aspect: '16:9' | '4:3' = '16:9'): Promise<Blob> {
  const pptx = new PptxGenJS();
  pptx.title = title;
  pptx.author = 'WebOffice by Xicae';
  pptx.layout = aspect === '4:3' ? 'LAYOUT_4x3' : 'LAYOUT_16x9';

  const themeBase = SLIDE_THEME_COLORS[theme];
  const slideW = aspect === '4:3' ? 10 : 10;
  const slideH = aspect === '4:3' ? 7.5 : 5.625;

  for (const s of slides) {
    const slide = pptx.addSlide();
    const bg = cssColorToHex(s.customBg) || themeBase.bg;
    const accent = cssColorToHex(s.customAccent) || themeBase.accent;
    const bgRgba = parseCssColorRgba(`#${bg}`);
    const bgLight = Boolean(bgRgba && rgbLuminance(bgRgba[0], bgRgba[1], bgRgba[2]) > 0.55);
    const base = {
      bg,
      fg: bgLight ? '09090B' : (theme === 'ivory' ? 'FFFFFF' : themeBase.fg),
      accent: bgLight && accent === 'FFFFFF' ? '18181B' : accent,
      muted: bgLight ? '52525B' : (theme === 'ivory' ? 'A1A1AA' : themeBase.muted),
    };
    slide.background = { color: bg };

    if (s.layout === 'hero') {
      slide.addShape('rect', { x: 0.8, y: 1.85, w: 0.65, h: 0.05, fill: { color: accent }, line: { type: 'none' } });
      slide.addText(s.title || title, { x: 0.8, y: 2.0, w: slideW - 1.6, h: 1.3, fontSize: 38, bold: true, color: base.fg });
      if (s.subtitle) slide.addText(s.subtitle, { x: 0.8, y: 3.35, w: slideW - 2.2, h: 0.9, fontSize: 18, color: base.muted });
    } else if (s.layout === 'quote') {
      slide.addText(`“${s.title}”`, { x: 1.0, y: 1.5, w: slideW - 2.0, h: 2.2, fontSize: 28, italic: true, align: 'center', color: base.fg });
      if (s.subtitle) slide.addText(`— ${s.subtitle}`, { x: 1.0, y: 3.9, w: slideW - 2.0, h: 0.6, fontSize: 16, bold: true, align: 'center', color: accent });
    } else if (s.layout === 'metrics') {
      slide.addText(s.title, { x: 0.75, y: 0.6, w: slideW - 1.5, h: 0.8, fontSize: 28, bold: true, color: base.fg });
      if (s.subtitle) slide.addText(s.subtitle, { x: 0.75, y: 1.35, w: slideW - 1.5, h: 0.45, fontSize: 14, color: base.muted });
      const list = (s.metrics || []).slice(0, 3);
      if (list.length) {
        const gap = 0.25;
        const cardW = (slideW - 1.5 - gap * (list.length - 1)) / list.length;
        list.forEach((m, mi) => {
          const cx = 0.75 + mi * (cardW + gap);
          slide.addShape('roundRect', { x: cx, y: 2.2, w: cardW, h: 1.9, rectRadius: 0.08, fill: { color: bg }, line: { color: base.muted, width: 0.75 } });
          slide.addShape('rect', { x: cx, y: 2.2, w: cardW, h: 0.05, fill: { color: accent }, line: { type: 'none' } });
          slide.addText(m.value, { x: cx + 0.15, y: 2.45, w: cardW - 0.3, h: 0.75, fontSize: 28, bold: true, color: accent });
          slide.addText(m.label, { x: cx + 0.15, y: 3.3, w: cardW - 0.3, h: 0.55, fontSize: 13, color: base.muted });
        });
      }
    } else if (s.layout === 'columns') {
      slide.addText(s.title, { x: 0.75, y: 0.6, w: slideW - 1.5, h: 0.8, fontSize: 28, bold: true, color: base.fg });
      const halfW = (slideW - 1.9) / 2;
      slide.addText(s.bullets.map((b) => ({ text: `${b}\n`, options: { bullet: true } })), { x: 0.75, y: 1.65, w: halfW, h: slideH - 2.2, fontSize: 16, color: base.fg, valign: 'top' });
      slide.addText((s.rightBullets || []).map((b) => ({ text: `${b}\n`, options: { bullet: true } })), { x: 1.15 + halfW, y: 1.65, w: halfW, h: slideH - 2.2, fontSize: 16, color: base.fg, valign: 'top' });
    } else if (s.layout === 'image') {
      const leftW = (slideW - 1.8) * 0.5;
      const rightX = 0.75 + leftW + 0.35;
      const rightW = slideW - rightX - 0.75;
      slide.addText(s.title, { x: 0.75, y: 1.3, w: leftW, h: 1.1, fontSize: 28, bold: true, color: base.fg });
      if (s.subtitle) slide.addText(s.subtitle, { x: 0.75, y: 2.5, w: leftW, h: 1.4, fontSize: 15, color: base.muted });
      if (s.imageUrl) {
        const fit = s.imageFit === 'cover' ? 'cover' : 'contain';
        const imgOpts: any = { x: rightX, y: 0.9, w: rightW, h: slideH - 1.8, sizing: { type: fit, w: rightW, h: slideH - 1.8 } };
        if (s.imageUrl.startsWith('data:')) imgOpts.data = s.imageUrl;
        else imgOpts.path = s.imageUrl;
        slide.addImage(imgOpts);
      }
    } else if (s.layout === 'fullimage') {
      if (s.imageUrl) {
        const fit = s.imageFit === 'cover' ? 'cover' : 'contain';
        const imgOpts: any = { x: 0.5, y: 0.45, w: slideW - 1.0, h: slideH - 1.75, sizing: { type: fit, w: slideW - 1.0, h: slideH - 1.75 } };
        if (s.imageUrl.startsWith('data:')) imgOpts.data = s.imageUrl;
        else imgOpts.path = s.imageUrl;
        slide.addImage(imgOpts);
      }
      slide.addText(s.title, { x: 0.65, y: slideH - 1.15, w: slideW - 1.3, h: 0.55, fontSize: 22, bold: true, color: base.fg });
      if (s.subtitle) slide.addText(s.subtitle, { x: 0.65, y: slideH - 0.65, w: slideW - 1.3, h: 0.4, fontSize: 13, color: base.muted });
    } else if (s.layout === 'code') {
      slide.addText(s.title, { x: 0.75, y: 0.55, w: slideW - 1.5, h: 0.7, fontSize: 26, bold: true, color: base.fg });
      const codeStr = s.bullets.join('\n') || s.subtitle || '// code snippet';
      slide.addShape('roundRect', { x: 0.75, y: 1.4, w: slideW - 1.5, h: slideH - 2.0, rectRadius: 0.08, fill: { color: bgLight ? 'F1F5F9' : '0A0A0D' }, line: { color: base.muted, width: 0.6 } });
      slide.addText(codeStr, { x: 0.95, y: 1.55, w: slideW - 1.9, h: slideH - 2.3, fontFace: 'Courier New', fontSize: 13, color: base.fg, valign: 'top' });
    } else {
      slide.addText(s.title, { x: 0.75, y: 0.6, w: slideW - 1.5, h: 0.8, fontSize: 28, bold: true, color: base.fg });
      if (s.subtitle) slide.addText(s.subtitle, { x: 0.75, y: 1.35, w: slideW - 1.5, h: 0.45, fontSize: 14, color: base.muted });
      if (s.bullets.length) {
        slide.addText(s.bullets.map((b) => ({ text: `${b}\n`, options: { bullet: true } })), { x: 0.75, y: 1.95, w: slideW - 1.5, h: slideH - 2.4, fontSize: 18, color: base.fg, valign: 'top' });
      }
    }

    if (s.elements?.length) {
      for (const el of s.elements) {
        const ex = (el.x / 100) * (slideW - 2.2);
        const ey = (el.y / 100) * (slideH - 0.55);
        const fillHex = cssColorToHex(el.color) || '18181B';
        slide.addText(el.text, {
          shape: 'roundRect',
          x: ex,
          y: ey,
          w: Math.min(3.2, Math.max(1.4, el.text.length * 0.11 + 0.4)),
          h: el.kind === 'callout' ? 0.65 : 0.38,
          rectRadius: el.kind === 'badge' ? 0.2 : 0.06,
          fill: { color: fillHex },
          line: { color: accent, width: 0.75 },
          color: base.fg,
          fontSize: el.kind === 'badge' ? 11 : 13,
          bold: el.kind === 'badge',
          align: 'center',
          valign: 'middle',
        });
      }
    }

    if (s.notes?.trim()) slide.addNotes(s.notes);
  }

  return (await pptx.write({ outputType: 'blob' })) as Blob;
}

export function exportDeckHtml(title: string, slides: SlideItem[], theme: SlideTheme): Blob {
  const c = SLIDE_THEME_COLORS[theme];
  const data = JSON.stringify(slides).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xmlEsc(title)}</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#${c.bg};color:#${c.fg};font-family:system-ui,-apple-system,sans-serif;overflow:hidden}
.deck{height:100%;display:flex;flex-direction:column;justify-content:center;padding:8vw 9vw}
h1{font-size:clamp(2rem,5vw,4rem);margin:0 0 16px;letter-spacing:-.03em;line-height:1.08}
.sub{color:#${c.muted};font-size:clamp(1rem,2vw,1.4rem);margin:0 0 28px}
ul{list-style:none;padding:0;margin:0;display:grid;gap:14px;font-size:clamp(1rem,1.9vw,1.35rem)}
li::before{content:"— ";color:#${c.accent};font-weight:700}
.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:20px;margin-top:24px}
.mval{font-size:clamp(2rem,4vw,3.2rem);font-weight:800;color:#${c.accent}}
.mlbl{color:#${c.muted};font-size:.9rem;margin-top:4px}
.split{display:grid;grid-template-columns:1.1fr .9fr;gap:32px;align-items:center}
.split img{max-width:100%;max-height:60vh;border-radius:12px;object-fit:contain}
.hud{position:fixed;bottom:16px;right:20px;font:12px monospace;color:#${c.muted}}
.bar{position:fixed;bottom:0;left:0;height:3px;background:#${c.accent};transition:width .2s ease}
</style></head><body><div class="deck" id="d"></div><div class="hud" id="h"></div><div class="bar" id="b"></div><script>
const S=${data};let i=0;const d=document.getElementById('d'),h=document.getElementById('h'),b=document.getElementById('b');
const e=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function r(){const s=S[i];const bg=s.customBg||'#${c.bg}';document.body.style.background=bg;if(s.layout==='image'&&s.imageUrl){d.innerHTML='<div class="split"><div><h1>'+e(s.title)+'</h1>'+(s.subtitle?'<p class="sub">'+e(s.subtitle)+'</p>':'')+'</div><img src="'+e(s.imageUrl)+'" alt=""/></div>';}else{d.innerHTML='<h1>'+e(s.title)+'</h1>'+(s.subtitle?'<p class="sub">'+e(s.subtitle)+'</p>':'')+(s.bullets?.length?'<ul>'+s.bullets.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>':'')+(s.metrics?.length?'<div class="metrics">'+s.metrics.map(m=>'<div><div class="mval">'+e(m.value)+'</div><div class="mlbl">'+e(m.label)+'</div></div>').join('')+'</div>':'');}h.textContent=(i+1)+' / '+S.length;b.style.width=((i+1)/S.length*100)+'%';}
addEventListener('keydown',ev=>{if(ev.key==='ArrowRight'||ev.key===' '){i=Math.min(S.length-1,i+1);r()}if(ev.key==='ArrowLeft'){i=Math.max(0,i-1);r()}});
addEventListener('click',()=>{i=Math.min(S.length-1,i+1);r()});r();
</script></body></html>`;
  return new Blob([html], { type: 'text/html;charset=utf-8' });
}

export function htmlToMarkdown(html: string): string {
  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(walk).join('');
    if (tag === 'h1') return `# ${inner.trim()}\n\n`;
    if (tag === 'h2') return `## ${inner.trim()}\n\n`;
    if (tag === 'h3') return `### ${inner.trim()}\n\n`;
    if (tag === 'h4') return `#### ${inner.trim()}\n\n`;
    if (tag === 'p' || tag === 'div') return inner.trim() ? `${inner.trim()}\n\n` : '';
    if (tag === 'br') return '\n';
    if (tag === 'strong' || tag === 'b') return `**${inner}**`;
    if (tag === 'em' || tag === 'i') return `*${inner}*`;
    if (tag === 's' || tag === 'del' || tag === 'strike') return `~~${inner}~~`;
    if (tag === 'code') return `\`${inner}\``;
    if (tag === 'pre') return `\`\`\`\n${el.textContent || ''}\n\`\`\`\n\n`;
    if (tag === 'blockquote') return `> ${inner.trim()}\n\n`;
    if (tag === 'hr') return `---\n\n`;
    if (tag === 'img') return `![${el.getAttribute('alt') || 'image'}](${el.getAttribute('src') || ''})\n\n`;
    if (tag === 'li') {
      const cb = el.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
      if (cb) return `- [${cb.checked ? 'x' : ' '}] ${inner.trim()}\n`;
      return `- ${inner.trim()}\n`;
    }
    if (tag === 'ul' || tag === 'ol') return `${inner}\n`;
    if (tag === 'a') return `[${inner}](${el.getAttribute('href') || ''})`;
    if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.querySelectorAll('th,td')).map((td) => (td.textContent || '').trim())
      );
      if (!rows.length) return '';
      return `| ${rows[0].join(' | ')} |\n| ${rows[0].map(() => '---').join(' | ')} |\n${rows.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n`;
    }
    return inner;
  };
  return Array.from(wrap.childNodes).map(walk).join('').replace(/\n{3,}/g, '\n\n').trim();
}

export function markdownToHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s: string) =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;
  let inCode = false;
  let codeBuf: string[] = [];

  for (const raw of lines) {
    if (raw.trim().startsWith('```')) {
      if (inCode) { out.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`); codeBuf = []; inCode = false; }
      else { if (inList) { out.push('</ul>'); inList = false; } inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(raw); continue; }
    const t = raw.trim();
    if (!t) { if (inList) { out.push('</ul>'); inList = false; } continue; }
    if (t.startsWith('# ')) { if (inList) { out.push('</ul>'); inList = false; } out.push(`<h1>${inline(t.slice(2))}</h1>`); }
    else if (t.startsWith('## ')) { if (inList) { out.push('</ul>'); inList = false; } out.push(`<h2>${inline(t.slice(3))}</h2>`); }
    else if (t.startsWith('### ')) { if (inList) { out.push('</ul>'); inList = false; } out.push(`<h3>${inline(t.slice(4))}</h3>`); }
    else if (t === '---') { if (inList) { out.push('</ul>'); inList = false; } out.push('<hr/>'); }
    else if (t.startsWith('> ')) { if (inList) { out.push('</ul>'); inList = false; } out.push(`<blockquote>${inline(t.slice(2))}</blockquote>`); }
    else if (/^[-*]\s+\[([ xX])\]\s+/.test(t)) {
      if (!inList) { out.push('<ul data-type="taskList">'); inList = true; }
      const checked = /^[-*]\s+\[[xX]\]/.test(t);
      const label = t.replace(/^[-*]\s+\[[ xX]\]\s+/, '');
      out.push(`<li data-type="taskItem" data-checked="${checked}">${inline(label)}</li>`);
    } else if (/^[-*]\s+/.test(t)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(t.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${inline(t)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  if (inCode) out.push(`<pre><code>${esc(codeBuf.join('\n'))}</code></pre>`);
  return out.join('\n');
}

export function exportIcs(title: string, text: string): Blob {
  const dt = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const summary = (lines[0] || title || 'WebOffice').replace(/[\r\n,;]/g, ' ').slice(0, 120);
  const desc = text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Xicae//WebOffice//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@weboffice.xicae.dev`, `DTSTAMP:${dt}`, `DTSTART:${dt}`, `SUMMARY:${summary}`, `DESCRIPTION:${desc}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return new Blob([ics], { type: 'text/calendar;charset=utf-8' });
}

/** Real OpenDocument Text (.odt) importer extracting headings, paragraphs, lists & tables cleanly! */
export async function importOdtToHtml(file: File): Promise<{ html: string; markdown: string }> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const xml = await zip.file('content.xml')?.async('text');
  if (!xml) throw new Error('Invalid ODT file: content.xml missing.');
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const blocks: string[] = [];
  const body = doc.getElementsByTagName('office:text')[0] || doc.documentElement;
  for (const child of Array.from(body.children)) {
    const tag = child.localName || child.nodeName.split(':').pop() || '';
    if (tag === 'h') {
      const lv = Math.min(4, Math.max(1, Number(child.getAttribute('text:outline-level')) || 1));
      blocks.push(`<h${lv}>${xmlEsc(child.textContent || '')}</h${lv}>`);
    } else if (tag === 'p') {
      const txt = (child.textContent || '').trim();
      if (txt) blocks.push(`<p>${xmlEsc(txt)}</p>`);
    } else if (tag === 'list') {
      const items = Array.from(child.getElementsByTagName('text:list-item')).map((li) => `<li>${xmlEsc((li.textContent || '').trim())}</li>`);
      if (items.length) blocks.push(`<ul>${items.join('')}</ul>`);
    } else if (tag === 'table') {
      const rows = Array.from(child.getElementsByTagName('table:table-row')).map((tr) => {
        const cells = Array.from(tr.getElementsByTagName('table:table-cell')).map((td) => `<td>${xmlEsc((td.textContent || '').trim())}</td>`);
        return `<tr>${cells.join('')}</tr>`;
      });
      if (rows.length) blocks.push(`<table>${rows.join('')}</table>`);
    }
  }
  const html = blocks.join('\n') || '<p></p>';
  return { html, markdown: htmlToMarkdown(html) };
}

/** Real PowerPoint (.pptx) importer extracting slides, titles, bullets, notes & embedded images cleanly! */
export async function importPptx(file: File): Promise<SlideItem[]> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const slidePaths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
    .sort((a, b) => Number(a.match(/slide(\d+)/i)?.[1] || 0) - Number(b.match(/slide(\d+)/i)?.[1] || 0));
  if (!slidePaths.length) throw new Error('No slides found in PPTX archive.');

  const slides: SlideItem[] = [];
  for (const path of slidePaths) {
    const idxStr = path.match(/slide(\d+)\.xml/i)?.[1] || '1';
    const xml = await zip.file(path)!.async('text');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');

    // Collect text paragraphs grouped by shape (<p:sp>)
    const shapes = Array.from(doc.getElementsByTagName('p:sp'));
    const shapeTexts = shapes.map((sp) => {
      const paras = Array.from(sp.getElementsByTagName('a:p'))
        .map((p) => Array.from(p.getElementsByTagName('a:t')).map((t) => t.textContent || '').join('').trim())
        .filter(Boolean);
      return paras;
    }).filter((arr) => arr.length > 0);

    const title = shapeTexts[0]?.[0] || `Slide ${idxStr}`;
    const remaining = shapeTexts.flat().slice(shapeTexts[0]?.[0] ? 1 : 0);
    const subtitle = remaining.length === 1 ? remaining[0] : '';
    const bullets = remaining.length > 1 ? remaining : [];

    // Resolve first embedded image on slide if present
    let imageUrl: string | undefined;
    const relPath = `ppt/slides/_rels/slide${idxStr}.xml.rels`;
    const relXml = await zip.file(relPath)?.async('text');
    if (relXml) {
      const rDoc = new DOMParser().parseFromString(relXml, 'text/xml');
      const imgRel = Array.from(rDoc.getElementsByTagName('Relationship')).find((r) => (r.getAttribute('Target') || '').includes('media/'));
      if (imgRel) {
        const target = (imgRel.getAttribute('Target') || '').replace(/^(\.\.\/)+/, 'ppt/').replace(/^ppt\/ppt\//, 'ppt/');
        const norm = target.startsWith('ppt/') ? target : `ppt/media/${target.split('/').pop()}`;
        const imgEntry = zip.file(norm);
        if (imgEntry) {
          const b64 = await imgEntry.async('base64');
          const ext = norm.split('.').pop()?.toLowerCase() || 'png';
          const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : 'image/png';
          imageUrl = `data:${mime};base64,${b64}`;
        }
      }
    }

    // Speaker notes
    let notes = '';
    if (relXml) {
      const rDoc = new DOMParser().parseFromString(relXml, 'text/xml');
      const nRel = Array.from(rDoc.getElementsByTagName('Relationship')).find((r) => (r.getAttribute('Target') || '').includes('notesSlide'));
      if (nRel) {
        const nTarget = `ppt/notesSlides/${nRel.getAttribute('Target')!.split('/').pop()}`;
        const nXml = await zip.file(nTarget)?.async('text');
        if (nXml) {
          const nDoc = new DOMParser().parseFromString(nXml, 'text/xml');
          notes = Array.from(nDoc.getElementsByTagName('a:t')).map((t) => t.textContent || '').join(' ').replace(/\s+/g, ' ').trim();
        }
      }
    }

    const layout: SlideItem['layout'] = imageUrl ? 'image' : bullets.length ? 'bullets' : 'hero';
    slides.push({
      id: `sl-${Date.now()}-${idxStr}`,
      layout,
      title,
      subtitle,
      bullets,
      imageUrl,
      imageFit: 'contain',
      notes,
    });
  }
  return slides;
}
