/**
 * IndexNow Submission Engine for WebCode IDE
 * Submits static URLs directly to search engines (Bing, Yandex, Naver).
 * Strictly < 100 lines.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const host = 'webcode.xicae.dev';
const key = 'c4b8e9a2f71d4e3a8905b1c2d3e4f5a6';
const keyLocation = `https://${host}/${key}.txt`;

const COMPILERS = [
  'python-online-compiler',
  'javascript-online-compiler',
  'typescript-online-compiler',
  'sqlite-online-compiler',
  'cpp-online-compiler',
  'html-css-js-editor',
  'lua-online-compiler',
  'ruby-online-compiler',
  'bash-shell-online',
  'markdown-live-editor',
  'json-formatter-validator'
];

const urlList = [
  `https://${host}/`,
  `https://${host}/editor`
];

for (const c of COMPILERS) {
  urlList.push(`https://${host}/${c}`);
}

const hubsPath = path.join(rootDir, 'src/data/master-developer-hubs.json');
if (fs.existsSync(hubsPath)) {
  try {
    const hubs = JSON.parse(fs.readFileSync(hubsPath, 'utf8'));
    for (const h of hubs) {
      if (urlList.length < 10000) {
        urlList.push(`https://${host}/${h.slug}`);
      }
    }
  } catch {}
}

console.log(`📡 Preparing ${urlList.length} priority URLs for IndexNow ping...`);

async function sendIndexNow() {
  const payload = {
    host,
    key,
    keyLocation,
    urlList: urlList.slice(0, 10000)
  };

  try {
    const res = await fetch('https://api.indexnow.org/IndexNow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });

    console.log(`IndexNow Response Status: ${res.status} ${res.statusText}`);
    if (res.status === 200 || res.status === 202) {
      console.log('✅ URLs successfully submitted to IndexNow search engines!');
    } else {
      const txt = await res.text();
      console.log('IndexNow notice:', txt);
    }
  } catch (err) {
    console.error('IndexNow ping error:', err.message);
  }
}

sendIndexNow();
