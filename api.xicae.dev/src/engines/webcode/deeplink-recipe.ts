/**
 * deeplink-recipe.ts — WebCode Interactive Runnable Share URL Generator
 * Generates direct execution deep-links to webcode.xicae.dev compilers and editor.
 * Strictly < 120 lines.
 */

export interface DeepLinkRequest {
  language: 'python' | 'javascript' | 'typescript' | 'sqlite' | 'cpp' | 'html' | 'lua' | 'ruby' | 'shell' | 'markdown' | 'json';
  code?: string;
  packages?: string[];
  dataset?: 'northwind' | 'chinook';
  title?: string;
}

export interface DeepLinkResponse {
  language: string;
  runnableUrl: string;
  editorUrl: string;
  slug: string;
  title: string;
  instructions: string;
}

const LANGUAGE_SLUG_MAP: Record<string, string> = {
  python: 'python-online-compiler',
  javascript: 'javascript-online-compiler',
  typescript: 'typescript-online-compiler',
  sqlite: 'sqlite-online-compiler',
  cpp: 'cpp-online-compiler',
  html: 'html-css-js-editor',
  lua: 'lua-online-compiler',
  ruby: 'ruby-online-compiler',
  shell: 'bash-shell-online',
  markdown: 'markdown-live-editor',
  json: 'json-formatter-validator'
};

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function createWebCodeDeepLink(req: DeepLinkRequest): DeepLinkResponse {
  const lang = req.language || 'python';
  const slug = LANGUAGE_SLUG_MAP[lang] || 'python-online-compiler';
  const baseUrl = 'https://webcode.xicae.dev';

  const params = new URLSearchParams();
  if (req.code) {
    // URL-safe base64 encoding without Node Buffer
    const b64 = toBase64Url(req.code);
    params.set('code_b64', b64);
  }
  if (req.packages && req.packages.length > 0) {
    params.set('packages', req.packages.join(','));
  }
  if (req.dataset && lang === 'sqlite') {
    params.set('dataset', req.dataset);
  }

  const queryStr = params.toString();
  const runnableUrl = queryStr ? `${baseUrl}/${slug}/?${queryStr}` : `${baseUrl}/${slug}/`;
  const editorUrl = queryStr ? `${baseUrl}/editor/?lang=${lang}&${queryStr}` : `${baseUrl}/editor/?lang=${lang}`;

  return {
    language: lang,
    runnableUrl,
    editorUrl,
    slug,
    title: req.title || `WebCode ${lang.toUpperCase()} Sandbox`,
    instructions: 'Open the URL in any modern browser to immediately run, edit, and inspect the code without server compute or installation.'
  };
}
