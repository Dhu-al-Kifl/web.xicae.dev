import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const rawHubs = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/master-hubs.json'), 'utf8'));
const MUST_HAVE_SLUGS = new Set([
  'mecca', 'medina', 'jerusalem', 'cairo', 'istanbul', 'riyadh', 'dubai', 'london', 
  'new-york', 'tokyo', 'paris', 'berlin', 'toronto', 'sydney', 'karachi', 'lahore', 
  'dhaka', 'jakarta', 'kuala-lumpur', 'delhi', 'mumbai', 'singapore', 'beirut', 
  'amman', 'baghdad', 'doha', 'kuwait-city', 'muscat', 'manama', 'abu-dhabi'
]);
const masterHubs = rawHubs;
const majorHubs = rawHubs.filter(h => (h.population || 0) >= 300000 || MUST_HAVE_SLUGS.has(h.slug));

const BASE_URL = 'https://miqat.xicae.dev';
const TODAY = new Date().toISOString().split('T')[0];

function urlXml(locPath, priority = '0.8', changefreq = 'daily') {
  return `  <url>\n    <loc>${BASE_URL}${locPath}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
}

function wrapUrlset(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>`;
}

async function main() {
  console.log('Generating verified static XML sitemaps...');
  const publicDir = path.join(rootDir, 'public');
  const sitemapsDir = path.join(publicDir, 'sitemaps');
  if (!fs.existsSync(sitemapsDir)) {
    fs.mkdirSync(sitemapsDir, { recursive: true });
  }

  // 1. Core Pages
  const corePages = [
    '/', '/prayer-times', '/qibla', '/sehri-iftar-times',
    '/hijri-calendar', '/ramadan-2027', '/islamic-date-converter',
    '/islamic-date-today', '/moon-sighting', '/day-of-ashura',
    '/eid-ul-adha-2027', '/eid-ul-fitr-2027', '/laylat-al-qadr',
    '/settings', '/about', '/privacy', '/terms'
  ];
  const coreUrls = corePages.map(p => urlXml(p, p === '/' ? '1.0' : '0.9', 'weekly'));
  fs.writeFileSync(path.join(publicDir, 'sitemap-core.xml'), wrapUrlset(coreUrls), 'utf8');

  // 2. Countries Directory
  const countrySlugs = new Set();
  for (const h of masterHubs) {
    const slug = h.country.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    countrySlugs.add(slug);
  }
  const countryUrls = Array.from(countrySlugs).map(slug => urlXml(`/prayer-times/country/${slug}`, '0.85', 'weekly'));
  fs.writeFileSync(path.join(publicDir, 'sitemap-country.xml'), wrapUrlset(countryUrls), 'utf8');

  // 3. Master Hubs Chunked (5,000 per sitemap)
  const CHUNK_SIZE = 5000;
  const ptSitemaps = [];
  for (let i = 0; i < masterHubs.length; i += CHUNK_SIZE) {
    const idx = Math.floor(i / CHUNK_SIZE) + 1;
    const chunkUrls = masterHubs.slice(i, i + CHUNK_SIZE).map(h => urlXml(`/prayer-times/${h.slug}`, '0.8', 'daily'));
    const fileName = `prayer-times-${idx}.xml`;
    fs.writeFileSync(path.join(sitemapsDir, fileName), wrapUrlset(chunkUrls), 'utf8');
    ptSitemaps.push(`  <sitemap>\n    <loc>${BASE_URL}/sitemaps/${fileName}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </sitemap>`);
  }

  // 4. Qibla & Sehri/Iftar Major Hubs
  const qiblaUrls = majorHubs.map(h => urlXml(`/qibla/${h.slug}`, '0.85', 'weekly'));
  const fastingUrls = majorHubs.map(h => urlXml(`/sehri-iftar-times/${h.slug}`, '0.85', 'daily'));
  fs.writeFileSync(path.join(sitemapsDir, 'qibla.xml'), wrapUrlset(qiblaUrls), 'utf8');
  fs.writeFileSync(path.join(sitemapsDir, 'sehri-iftar.xml'), wrapUrlset(fastingUrls), 'utf8');

  // 5. Root Sitemap Index
  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/sitemap-core.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-country.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
${ptSitemaps.join('\n')}
  <sitemap>
    <loc>${BASE_URL}/sitemaps/qibla.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemaps/sehri-iftar.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
</sitemapindex>\n`;

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapIndex, 'utf8');
  console.log(`Generated root sitemap.xml indexing ${corePages.length} core, ${countrySlugs.size} countries, ${masterHubs.length} prayer hubs, ${majorHubs.length} qibla hubs, and ${majorHubs.length} sehri-iftar hubs.`);
}

main().catch(err => {
  console.error('Error generating sitemaps:', err);
  process.exit(1);
});
