/**
 * Live Web Preview Manager — Bundles HTML, CSS, JS, and Markdown cleanly into matte-dark or webview frames
 */
import { vfs } from '../state/vfs';
import { getParentDir, normalizePath } from '../storage/pathUtils';
import { renderMarkdownDocument } from './markdownRenderer';

let previewDebounceTimer: any = null;
let lastRenderedHtml = '';

export function getLastPreviewHtml(): string {
  return lastRenderedHtml;
}

function resolveVfsAsset(htmlDir: string, refPath: string, files: ReturnType<typeof vfs.getUserFiles>) {
  const cleanRef = refPath.split('?')[0].split('#')[0].replace(/^\.\//, '');
  const joined = normalizePath(htmlDir ? `${htmlDir}/${cleanRef}` : cleanRef);
  return files.find(f => f.id === joined || f.id === normalizePath(cleanRef));
}

function buildPreviewHtml(getActiveCode?: () => string): { html: string; label: string } {
  const files = vfs.getUserFiles();
  const active = vfs.getActiveFile();
  const activeCode = active && getActiveCode ? getActiveCode() : undefined;

  if (active && active.languageId === 'markdown') {
    const md = activeCode ?? active.content;
    return { html: renderMarkdownDocument(md), label: `/${active.name}` };
  }

  const htmlFile = (active?.languageId === 'html' ? active : null)
    || files.find(f => f.name === 'index.html' || f.name.endsWith('/index.html'))
    || files.find(f => f.languageId === 'html');

  if (!htmlFile) {
    return {
      label: active ? `/${active.name}` : '/',
      html: `<!DOCTYPE html><html><body style="margin:0;background:#07080c;color:#71717a;font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;text-align:center;padding:20px;">
        <div style="font-size:12px;font-weight:600;color:#d4d4d8;margin-bottom:6px;">No HTML entry in current workspace</div>
        <div style="font-size:11px;color:#52525b;">Create or open an .html file to render live preview.</div>
      </body></html>`
    };
  }

  let htmlContent = (active && htmlFile.id === active.id && activeCode !== undefined)
    ? activeCode
    : htmlFile.content;
  const htmlDir = getParentDir(htmlFile.name);
  const injectedIds = new Set<string>();

  // Replace relative <link rel="stylesheet" href="..."> & <script src="..."> inline cleanly
  htmlContent = htmlContent.replace(/<link[^>]+href=["']([^"']+\.css)["'][^>]*>/gi, (match, href) => {
    const asset = resolveVfsAsset(htmlDir, href, files);
    if (!asset) return match;
    injectedIds.add(asset.id);
    const css = (active && asset.id === active.id && activeCode !== undefined) ? activeCode : asset.content;
    return `<style>\n${css}\n</style>`;
  });

  htmlContent = htmlContent.replace(/<script[^>]+src=["']([^"']+\.js)["'][^>]*>\s*<\/script>/gi, (match, src) => {
    const asset = resolveVfsAsset(htmlDir, src, files);
    if (!asset) return match;
    injectedIds.add(asset.id);
    const js = (active && asset.id === active.id && activeCode !== undefined) ? activeCode : asset.content;
    return `<script>\n${js}\n</script>`;
  });

  // Fallback bundle any remaining sibling root CSS/JS files not explicitly referenced
  let extraCss = '';
  let extraJs = '';
  files.forEach(f => {
    if (injectedIds.has(f.id)) return;
    if (f.languageId === 'css' || f.name.endsWith('.css')) {
      const content = (active && f.id === active.id && activeCode !== undefined) ? activeCode : f.content;
      extraCss += content + '\n';
    } else if (f.languageId === 'javascript' || f.name.endsWith('.js')) {
      const content = (active && f.id === active.id && activeCode !== undefined) ? activeCode : f.content;
      extraJs += content + '\n';
    }
  });

  if (extraCss) {
    htmlContent = htmlContent.includes('</head>')
      ? htmlContent.replace('</head>', `<style>\n${extraCss}\n</style>\n</head>`)
      : `<style>\n${extraCss}\n</style>\n${htmlContent}`;
  }
  if (extraJs) {
    htmlContent = htmlContent.includes('</body>')
      ? htmlContent.replace('</body>', `<script>\n${extraJs}\n</script>\n</body>`)
      : `${htmlContent}\n<script>\n${extraJs}\n</script>`;
  }

  const CONSOLE_BRIDGE = `<script>(function(){if(window.__wcConsoleHooked)return;window.__wcConsoleHooked=true;var send=function(l,a){try{var t=Array.prototype.map.call(a,function(x){if(typeof x==='string')return x;if(x instanceof Error)return x.stack||x.message;try{return JSON.stringify(x);}catch(e){return String(x);}}).join(' ');window.parent.postMessage({source:'webcode-preview',level:l,text:t},'*');}catch(e){}};['log','info','warn','error'].forEach(function(l){var o=console[l];console[l]=function(){send(l,arguments);if(o)return o.apply(console,arguments);};});window.addEventListener('error',function(e){send('error',[e.message+(e.lineno?' (Ln '+e.lineno+')':'')]);});window.addEventListener('unhandledrejection',function(e){send('error',['Unhandled rejection: '+((e.reason&&e.reason.message)||e.reason)]);});})();</script>`;

  if (htmlContent.includes('<head>')) {
    htmlContent = htmlContent.replace('<head>', `<head>\n${CONSOLE_BRIDGE}`);
  } else {
    htmlContent = `${CONSOLE_BRIDGE}\n${htmlContent}`;
  }

  return { html: htmlContent, label: `/${htmlFile.name}` };
}

function writeIframeSrcdoc(frame: HTMLIFrameElement | null, html: string) {
  if (!frame || !frame.parentNode) return;
  const fresh = document.createElement('iframe');
  fresh.id = frame.id;
  fresh.className = frame.className;
  fresh.setAttribute('style', frame.getAttribute('style') || '');
  fresh.setAttribute('sandbox', frame.getAttribute('sandbox') || 'allow-scripts allow-modals');
  fresh.srcdoc = html;
  frame.replaceWith(fresh);
}

export function renderPreviewNow(getActiveCode?: () => string) {
  const splitFrame = document.getElementById('desktop-split-preview-frame') as HTMLIFrameElement | null;
  const bottomFrame = document.getElementById('desktop-preview-frame') as HTMLIFrameElement | null;
  const urlLabel = document.getElementById('preview-url-label');
  const { html, label } = buildPreviewHtml(getActiveCode);
  lastRenderedHtml = html;
  if (urlLabel) urlLabel.textContent = label;
  const splitPane = document.getElementById('desktop-editor-preview-split');
  const bottomPane = document.getElementById('panel-preview') || document.getElementById('term-panel-preview');
  if (splitFrame && splitPane && !splitPane.classList.contains('hidden')) writeIframeSrcdoc(splitFrame, html);
  if (bottomFrame && bottomPane && !bottomPane.classList.contains('hidden')) writeIframeSrcdoc(bottomFrame, html);
}

export function triggerDebouncedLivePreview(getActiveCode?: () => string) {
  const splitPreviewPane = document.getElementById('desktop-editor-preview-split');
  const bottomPreviewPane = document.getElementById('panel-preview') || document.getElementById('term-panel-preview');

  const isSplitVisible = splitPreviewPane && !splitPreviewPane.classList.contains('hidden');
  const isBottomVisible = bottomPreviewPane && !bottomPreviewPane.classList.contains('hidden');

  if (!isSplitVisible && !isBottomVisible) return;

  clearTimeout(previewDebounceTimer);
  previewDebounceTimer = setTimeout(() => {
    renderPreviewNow(getActiveCode);
  }, 220);
}

if (typeof window !== 'undefined') {
  window.addEventListener('webcode:preview-html', (e: any) => {
    const html = e.detail?.html;
    if (typeof html !== 'string') return;
    lastRenderedHtml = html;
    const splitFrame = document.getElementById('desktop-split-preview-frame') as HTMLIFrameElement | null;
    const bottomFrame = document.getElementById('desktop-preview-frame') as HTMLIFrameElement | null;
    writeIframeSrcdoc(splitFrame, html);
    writeIframeSrcdoc(bottomFrame, html);
  });

  window.addEventListener('message', (e: MessageEvent) => {
    const data = e.data;
    if (data && data.source === 'webcode-preview' && typeof data.text === 'string') {
      import('./TerminalManager').then(m => {
        const tag = data.level === 'error' ? '\x1b[31m[preview:err]\x1b[0m' : data.level === 'warn' ? '\x1b[33m[preview:warn]\x1b[0m' : '\x1b[36m[preview]\x1b[0m';
        m.writeToTerminal(`${tag} ${data.text}\r\n`);
      }).catch(() => {});
    }
  });
}
