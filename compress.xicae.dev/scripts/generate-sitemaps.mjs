import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');
const sitemapsDir = path.join(publicDir, 'sitemaps');
const distSitemapsDir = path.join(distDir, 'sitemaps');

if (!fs.existsSync(sitemapsDir)) {
  fs.mkdirSync(sitemapsDir, { recursive: true });
}

function safeWriteFileSync(filePath, content, retries = 5, delayMs = 100) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      fs.writeFileSync(filePath, content, 'utf8');
      return;
    } catch (err) {
      if ((err.code === 'EBUSY' || err.code === 'EPERM') && attempt < retries) {
        const start = Date.now();
        while (Date.now() - start < delayMs) {}
        continue;
      }
      throw err;
    }
  }
}

function writeSitemapFile(filename, content) {
  safeWriteFileSync(path.join(publicDir, filename), content);
  if (fs.existsSync(distDir)) {
    try {
      safeWriteFileSync(path.join(distDir, filename), content);
    } catch {}
  }
}

function writeSubSitemapFile(filename, content) {
  safeWriteFileSync(path.join(sitemapsDir, filename), content);
  if (fs.existsSync(distDir)) {
    if (!fs.existsSync(distSitemapsDir)) {
      try { fs.mkdirSync(distSitemapsDir, { recursive: true }); } catch {}
    }
    try {
      safeWriteFileSync(path.join(distSitemapsDir, filename), content);
    } catch {}
  }
}

const BASE_URL = 'https://compress.xicae.dev';
const today = new Date().toISOString().split('T')[0];

function buildUrlEntry(loc, priority = '0.8', changefreq = 'weekly') {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

function wrapSitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>\n`;
}

async function main() {
  console.log('[SITEMAP] Generating verified XML sitemaps for 10,000+ pages...');

  const masterPresetsPath = path.join(rootDir, 'src', 'data', 'master-presets.json');
  let masterPresets = [];
  if (fs.existsSync(masterPresetsPath)) {
    masterPresets = JSON.parse(fs.readFileSync(masterPresetsPath, 'utf8'));
  }

  // 1. Core Pages & Category Hubs
  let seoMatrix = { CONVERSION_PAIRS: [], PLATFORM_PRESETS: [], FORMAT_COMPRESSIONS: [] };
  try {
    seoMatrix = await import('../src/data/seo-matrix.ts');
  } catch (err) {
    console.warn('[SITEMAP] Could not dynamically import seo-matrix.ts:', err.message);
  }

  const formatList = ['mp4', 'jpeg', 'png', 'webp', 'pdf', 'heic', 'bmp', 'wav', 'mkv', 'flac', 'mp3', 'ico', 'mov'];
  const platformList = seoMatrix.PLATFORM_PRESETS?.map((p) => p.slug) || ['discord-video-compressor', 'whatsapp-video-compressor', 'email-video-compressor', 'twitter-video-compressor'];
  const conversionList = seoMatrix.CONVERSION_PAIRS?.map((p) => p.slug) || [];

  const coreUrls = new Set();
  coreUrls.add('/');
  coreUrls.add('/studio/audio');

  // Format Compression Hubs (EN + Top 5 localized)
  for (const fmt of formatList) {
    coreUrls.add(`/compress/${fmt}`);
    for (const lang of ['es', 'pt', 'de', 'fr', 'hi']) {
      coreUrls.add(`/${lang}/compress/${fmt}`);
    }
  }

  // Platform Hubs (EN + Top 5 localized)
  for (const plat of platformList) {
    coreUrls.add(`/for/${plat}`);
    for (const lang of ['es', 'pt', 'de', 'fr', 'hi']) {
      coreUrls.add(`/${lang}/for/${plat}`);
    }
  }

  // Conversion Hubs (EN + Top 5 localized)
  for (const conv of conversionList) {
    coreUrls.add(`/convert/${conv}`);
    for (const lang of ['es', 'pt', 'de', 'fr', 'hi']) {
      coreUrls.add(`/${lang}/convert/${conv}`);
    }
  }

  // Localized Homepages
  for (const lang of ['es', 'pt', 'de', 'fr', 'hi', 'id', 'ar', 'tr', 'ja']) {
    coreUrls.add(`/${lang}`);
  }

  const coreEntries = Array.from(coreUrls).map((p) => {
    const isHome = p === '/' || ['/es', '/pt', '/de', '/fr', '/hi', '/id', '/ar', '/tr', '/ja'].includes(p);
    return buildUrlEntry(`${BASE_URL}${p}`, isHome ? '1.0' : '0.9', isHome ? 'daily' : 'weekly');
  });
  writeSitemapFile('sitemap-core.xml', wrapSitemap(coreEntries));

  // 1b. High-Priority Curated Sitemap (sitemap-priority.xml)
  const prioritySlugs = [
    // Platforms & Social Limits
    'discord-video-compressor-25mb',
    'discord-nitro-video-compressor-500mb',
    'discord-emoji-compressor-256kb',
    'whatsapp-video-compressor-16mb',
    'whatsapp-document-compressor-2gb',
    'whatsapp-sticker-converter-webp',
    'instagram-reels-video-compressor',
    'tiktok-video-compressor-287mb',
    'youtube-shorts-video-compressor',
    'youtube-thumbnail-compressor-2mb',
    'twitter-video-compressor-512mb',
    'gmail-attachment-compressor-25mb',
    'outlook-email-attachment-compressor-20mb',
    'linkedin-document-pdf-compressor-100mb',
    'slack-emoji-compressor-128kb',
    'canvas-lms-video-compressor-500mb',
    // High-Demand PDF Targets
    'compress-pdf-to-100kb',
    'compress-pdf-to-200kb',
    'compress-pdf-to-300kb',
    'compress-pdf-to-500kb',
    'compress-pdf-to-1mb',
    'compress-pdf-to-2mb',
    // High-Demand Image Targets
    'compress-image-to-20kb',
    'compress-image-to-50kb',
    'compress-image-to-100kb',
    'compress-image-to-200kb',
    'compress-jpg-to-50kb',
    'compress-jpg-to-100kb',
    'compress-jpg-to-200kb',
    'compress-png-to-100kb',
    // High-Demand Video Targets
    'compress-video-to-10mb',
    'compress-video-to-25mb',
    'compress-video-to-50mb',
    'compress-video-to-100mb',
    // Official Document & Passport Targets
    'passport-seva-photo-compressor-india',
    'passport-seva-signature-compressor'
  ];

  const priorityUrls = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/llms.txt', priority: '0.9', changefreq: 'weekly' },
    { url: '/llms-full.txt', priority: '0.8', changefreq: 'weekly' },
    { url: '/studio/audio', priority: '0.9', changefreq: 'weekly' },
    ...['mp4', 'pdf', 'webp', 'jpeg', 'png', 'heic', 'wav', 'mkv', 'mov', 'mp3', 'flac'].map((f) => ({
      url: `/compress/${f}`,
      priority: '0.9',
      changefreq: 'weekly'
    })),
    ...platformList.map((p) => ({
      url: `/for/${p}`,
      priority: '0.9',
      changefreq: 'weekly'
    })),
    ...['mov-to-mp4', 'mkv-to-mp4', 'webm-to-mp4', 'heic-to-jpg', 'heic-to-png', 'webp-to-png', 'png-to-webp', 'mp4-to-mp3', 'wav-to-mp3'].map((c) => ({
      url: `/convert/${c}`,
      priority: '0.9',
      changefreq: 'weekly'
    })),
    ...prioritySlugs.map((s) => ({
      url: `/tool/${s}`,
      priority: '0.9',
      changefreq: 'weekly'
    }))
  ];

  const priorityEntries = priorityUrls.map((item) =>
    buildUrlEntry(`${BASE_URL}${item.url}`, item.priority, item.changefreq)
  );
  writeSitemapFile('sitemap-priority.xml', wrapSitemap(priorityEntries));

  // 2. Programmatic Tool Sitemaps per Language
  const ALL_LANGS = [
    { code: 'en', prefix: '' },
    { code: 'es', prefix: '/es' },
    { code: 'pt', prefix: '/pt' },
    { code: 'de', prefix: '/de' },
    { code: 'fr', prefix: '/fr' },
    { code: 'hi', prefix: '/hi' },
    { code: 'id', prefix: '/id' },
    { code: 'ar', prefix: '/ar' },
    { code: 'tr', prefix: '/tr' },
    { code: 'ja', prefix: '/ja' }
  ];

  const subSitemapFiles = [];
  let totalIndexedTools = 0;

  for (const lang of ALL_LANGS) {
    const filename = `tools-${lang.code}.xml`;
    subSitemapFiles.push(`sitemaps/${filename}`);

    const entries = masterPresets.map((p) =>
      buildUrlEntry(`${BASE_URL}${lang.prefix}/tool/${p.slug}`, '0.8', 'weekly')
    );

    writeSubSitemapFile(filename, wrapSitemap(entries));
    totalIndexedTools += entries.length;
  }

  // 3. Master Root Sitemap Index
  const allSitemaps = [
    'sitemap-priority.xml',
    'sitemap-core.xml',
    ...subSitemapFiles
  ];

  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allSitemaps.map((sm) => `  <sitemap>
    <loc>${BASE_URL}/${sm}</loc>
    <lastmod>${today}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>\n`;

  writeSitemapFile('sitemap-index.xml', sitemapIndex);
  writeSitemapFile('sitemap.xml', sitemapIndex);

  // 4. Update robots.txt
  const robotsTxt = `# robots.txt for compress.xicae.dev
User-agent: *
Allow: /

# Canonical XML Sitemaps
Sitemap: ${BASE_URL}/sitemap-priority.xml
Sitemap: ${BASE_URL}/sitemap-core.xml
Sitemap: ${BASE_URL}/sitemap-index.xml
Sitemap: ${BASE_URL}/sitemap.xml
`;
  writeSitemapFile('robots.txt', robotsTxt);

  console.log(`[SITEMAP] Generated master sitemap index with ${allSitemaps.length} sitemaps:`);
  console.log(` - Core URLs: ${coreEntries.length}`);
  console.log(` - Localized Tool URLs: ${totalIndexedTools} across ${ALL_LANGS.length} languages`);
  console.log(` - Master index: ${path.join(publicDir, 'sitemap-index.xml')}`);
}

main().catch((err) => {
  console.error('[SITEMAP] Error generating sitemaps:', err);
});
