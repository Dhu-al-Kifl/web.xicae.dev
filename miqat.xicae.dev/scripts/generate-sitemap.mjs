import fs from 'fs';

const cities = JSON.parse(fs.readFileSync('./src/data/cities.json', 'utf-8'));
const supportedLangs = ['en', 'id', 'ar', 'ur', 'tr', 'bn', 'fr', 'ru', 'de', 'ms'];

const coreRoutes = [
  '',
  '/prayer-times',
  '/qibla-finder',
  '/hijri-calendar',
  '/islamic-date-today',
  '/islamic-date-converter',
  '/ramadan-2027',
  '/moon-sighting',
  '/day-of-ashura',
  '/eid-ul-fitr-2027',
  '/eid-ul-adha-2027',
  '/laylat-al-qadr',
  '/privacy',
  '/terms',
  '/about'
];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

const today = new Date().toISOString().split('T')[0];

// 1. Core pages
for (const r of coreRoutes) {
  const loc = `https://miqat.xicae.dev${r}`;
  xml += `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${r === '' ? '1.0' : '0.9'}</priority>\n`;
  for (const l of supportedLangs) {
    const alt = l === 'en' ? `https://miqat.xicae.dev${r}` : `https://miqat.xicae.dev/${l}${r}`;
    xml += `    <xhtml:link rel="alternate" hreflang="${l}" href="${alt}" />\n`;
  }
  xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="https://miqat.xicae.dev${r}" />\n  </url>\n`;
}

// 2. City prayer-times pages across all 10 languages
for (const c of cities) {
  for (const lang of supportedLangs) {
    const prefix = lang === 'en' ? '' : `/${lang}`;
    const pageUrl = `https://miqat.xicae.dev${prefix}/prayer-times/${c.slug}`;
    
    xml += `  <url>\n    <loc>${pageUrl}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n`;
    for (const l of supportedLangs) {
      const altPrefix = l === 'en' ? '' : `/${l}`;
      xml += `    <xhtml:link rel="alternate" hreflang="${l}" href="https://miqat.xicae.dev${altPrefix}/prayer-times/${c.slug}" />\n`;
    }
    xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="https://miqat.xicae.dev/prayer-times/${c.slug}" />\n  </url>\n`;
  }
}

// 3. City Ramadan & Sehri/Iftar pages across all 10 languages
for (const c of cities) {
  for (const lang of supportedLangs) {
    const prefix = lang === 'en' ? '' : `/${lang}`;
    const pageUrl = `https://miqat.xicae.dev${prefix}/sehri-iftar-times/${c.slug}`;
    
    xml += `  <url>\n    <loc>${pageUrl}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n`;
    for (const l of supportedLangs) {
      const altPrefix = l === 'en' ? '' : `/${l}`;
      xml += `    <xhtml:link rel="alternate" hreflang="${l}" href="https://miqat.xicae.dev${altPrefix}/sehri-iftar-times/${c.slug}" />\n`;
    }
    xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="https://miqat.xicae.dev/sehri-iftar-times/${c.slug}" />\n  </url>\n`;
  }
}

xml += `</urlset>\n`;

fs.writeFileSync('./public/sitemap.xml', xml, 'utf-8');
const totalUrls = coreRoutes.length + (cities.length * supportedLangs.length * 2);
console.log(`Successfully generated public/sitemap.xml with ${totalUrls} URLs across ${supportedLangs.length} languages!`);
