import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const worldCities = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/world-cities.json'), 'utf-8'));
const today = new Date().toISOString().split('T')[0];

const coreRoutes = [
  '',
  '/prayer-times',
  '/qibla-finder',
  '/hijri-calendar',
  '/islamic-date-today',
  '/islamic-date-converter',
  '/ramadan-2027',
  '/sehri-iftar-times',
  '/moon-sighting',
  '/day-of-ashura',
  '/eid-ul-fitr-2027',
  '/eid-ul-adha-2027',
  '/laylat-al-qadr',
  '/privacy',
  '/terms',
  '/about'
];

console.log(`Generating comprehensive sitemaps for ${worldCities.length} world cities...`);

// 1. Core Pages Sitemap (sitemap-core.xml)
let coreXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
for (const r of coreRoutes) {
  coreXml += `  <url>\n    <loc>https://miqat.xicae.dev${r}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${r === '' ? '1.0' : '0.9'}</priority>\n  </url>\n`;
}
coreXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-core.xml'), coreXml, 'utf-8');

// 2. Qibla Finder Cities Sitemap (sitemap-qibla.xml)
let qiblaXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
qiblaXml += `  <url>\n    <loc>https://miqat.xicae.dev/qibla-finder</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;
for (const c of worldCities) {
  qiblaXml += `  <url>\n    <loc>https://miqat.xicae.dev/qibla-finder/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
}
qiblaXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-qibla.xml'), qiblaXml, 'utf-8');

// 3. Prayer Times Cities Sitemap (sitemap-prayer.xml)
let prayerXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
prayerXml += `  <url>\n    <loc>https://miqat.xicae.dev/prayer-times</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;
for (const c of worldCities) {
  prayerXml += `  <url>\n    <loc>https://miqat.xicae.dev/prayer-times/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
}
prayerXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-prayer.xml'), prayerXml, 'utf-8');

// 4. Fasting & Ramadan Cities Sitemap (sitemap-fasting.xml)
let fastingXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
fastingXml += `  <url>\n    <loc>https://miqat.xicae.dev/sehri-iftar-times</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
fastingXml += `  <url>\n    <loc>https://miqat.xicae.dev/ramadan-2027</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
for (const c of worldCities) {
  fastingXml += `  <url>\n    <loc>https://miqat.xicae.dev/sehri-iftar-times/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  fastingXml += `  <url>\n    <loc>https://miqat.xicae.dev/ramadan-2027/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
}
fastingXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-fasting.xml'), fastingXml, 'utf-8');

// 5. Tier 2: Specific Namaz Times Sitemap (sitemap-namaz.xml)
const prayerPrefixes = ['fajr-time', 'dhuhr-time', 'asr-time', 'maghrib-time', 'isha-time', 'jummah-time', 'tahajjud-time'];
let namazXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
// Top 500 cities for prayer-specific sitemap indexation
const topCities = worldCities.slice(0, 500);
for (const prefix of prayerPrefixes) {
  for (const c of topCities) {
    namazXml += `  <url>\n    <loc>https://miqat.xicae.dev/${prefix}/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  }
}
namazXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-namaz.xml'), namazXml, 'utf-8');

// 6. Tier 7: Country Hubs Sitemap (sitemap-country.xml)
function toCountrySlug(c) {
  return c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
const countries = [...new Set(worldCities.map(c => toCountrySlug(c.country)))];
let countryXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
for (const slug of countries) {
  countryXml += `  <url>\n    <loc>https://miqat.xicae.dev/prayer-times/country/${slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
}
countryXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-country.xml'), countryXml, 'utf-8');

// 7. Tier 4: Islamic Events Sitemap (sitemap-events.xml)
const islamicEvents = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/islamic-events.json'), 'utf-8'));
let eventsXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
for (const e of islamicEvents) {
  for (const c of topCities) {
    eventsXml += `  <url>\n    <loc>https://miqat.xicae.dev/islamic-events/${e.slug}/${c.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  }
}
eventsXml += `</urlset>\n`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap-events.xml'), eventsXml, 'utf-8');

// 8. Master Sitemap Index (sitemap.xml)
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-core.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-qibla.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-prayer.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-fasting.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-namaz.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-country.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://miqat.xicae.dev/sitemap-events.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>
`;
fs.writeFileSync(path.join(__dirname, '../public/sitemap.xml'), indexXml, 'utf-8');

console.log('Successfully generated multi-part sitemaps in public/:');
console.log(' - public/sitemap.xml (Master Sitemap Index)');
console.log(' - public/sitemap-core.xml');
console.log(' - public/sitemap-qibla.xml');
console.log(' - public/sitemap-prayer.xml');
console.log(' - public/sitemap-fasting.xml');
console.log(' - public/sitemap-namaz.xml');
console.log(' - public/sitemap-country.xml');
