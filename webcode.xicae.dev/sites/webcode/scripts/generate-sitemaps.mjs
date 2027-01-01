import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const BASE_URL = 'https://webcode.xicae.dev';
const TODAY = new Date().toISOString().split('T')[0];

function urlXml(locPath, priority = '0.8', changefreq = 'weekly') {
  const clean = locPath === '/' ? '/' : `${locPath.replace(/^\/+|\/+$/g, '')}/`;
  const fullLoc = locPath === '/' ? `${BASE_URL}/` : `${BASE_URL}/${clean}`;
  return `  <url>\n    <loc>${fullLoc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
}

export function generateSitemaps() {
  console.log('🚀 Generating WebCode XML Sitemap (Core Runtimes & Studio)...');
  
  const coreUrls = [
    urlXml('/', '1.0', 'daily'),
    urlXml('/editor', '0.9', 'daily'),
    urlXml('/projects', '0.7', 'weekly')
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${coreUrls.join('')}</urlset>\n`;

  fs.writeFileSync(path.join(rootDir, 'public/sitemap.xml'), xml);
  console.log('✅ Clean Core Sitemap generated: 3 URLs');
}

generateSitemaps();
