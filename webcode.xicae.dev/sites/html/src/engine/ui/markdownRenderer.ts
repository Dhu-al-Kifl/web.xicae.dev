/**
 * Zero-dependency Matte-Dark Markdown-to-HTML Renderer (XSS-safe for live iframe preview)
 */
function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(line: string): string {
  let out = esc(line);
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Links [label](url) allowing only http(s) / relative
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
    const cleanUrl = url.trim();
    const safeUrl = /^(https?:\/\/|\/|#|\.\/)/i.test(cleanUrl) ? cleanUrl : '#';
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  // Bold + italic
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/_([^_]+)_/g, '<em>$1</em>');
  return out;
}

export function renderMarkdownDocument(md: string): string {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let listMode: 'ul' | 'ol' | null = null;

  const closeList = () => {
    if (listMode) {
      htmlParts.push(`</${listMode}>`);
      listMode = null;
    }
  };

  for (const rawLine of lines) {
    const fence = rawLine.match(/^```(.*)$/);
    if (fence) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        htmlParts.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);
        inCodeBlock = false;
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const heading = rawLine.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      closeList();
      const lvl = heading[1].length;
      htmlParts.push(`<h${lvl}>${renderInline(heading[2])}</h${lvl}>`);
      continue;
    }

    if (/^([-*_]){3,}$/.test(trimmed)) {
      closeList();
      htmlParts.push('<hr />');
      continue;
    }

    const quote = rawLine.match(/^>\s?(.*)$/);
    if (quote) {
      closeList();
      htmlParts.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
      continue;
    }

    const ulMatch = rawLine.match(/^\s*[-*+]\s+(.+)$/);
    if (ulMatch) {
      if (listMode !== 'ul') {
        closeList();
        listMode = 'ul';
        htmlParts.push('<ul>');
      }
      htmlParts.push(`<li>${renderInline(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = rawLine.match(/^\s*\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listMode !== 'ol') {
        closeList();
        listMode = 'ol';
        htmlParts.push('<ol>');
      }
      htmlParts.push(`<li>${renderInline(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    htmlParts.push(`<p>${renderInline(rawLine)}</p>`);
  }

  if (inCodeBlock) {
    htmlParts.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);
  }
  closeList();

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    :root{color-scheme:dark;}
    body{margin:0;padding:20px 24px;background:#07080c;color:#e4e4e7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;line-height:1.65;font-size:14px;overflow-wrap:anywhere;}
    h1,h2,h3,h4{color:#fff;font-weight:700;margin:1.1em 0 0.45em;line-height:1.25;}
    h1{font-size:1.55em;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:.3em;}
    h2{font-size:1.25em;} h3{font-size:1.08em;}
    p{margin:.6em 0;color:#d4d4d8;}
    code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.88em;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.09);padding:1px 5px;border-radius:5px;color:#34d399;}
    pre{background:#0b0e14;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:12px 14px;overflow:auto;margin:.8em 0;}
    pre code{background:none;border:none;padding:0;color:#e4e4e7;}
    blockquote{margin:.75em 0;padding:.3em .9em;border-left:3px solid #10b981;background:rgba(16,185,129,.06);color:#a1a1aa;border-radius:0 8px 8px 0;}
    ul,ol{margin:.55em 0;padding-left:1.5em;color:#d4d4d8;} li{margin:.2em 0;}
    a{color:#34d399;text-decoration:none;} a:hover{text-decoration:underline;}
    hr{border:none;border-top:1px solid rgba(255,255,255,.1);margin:1.2em 0;}
  </style></head><body>${htmlParts.join('\n') || '<p style="color:#71717a;">Empty Markdown document</p>'}</body></html>`;
}
