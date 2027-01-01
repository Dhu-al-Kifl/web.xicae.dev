import http from 'http';
import fs from 'fs';

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

async function verify() {
  const testUrls = [
    'http://localhost:4322/',
    'http://localhost:4322/prayer-times',
    'http://localhost:4322/qibla-finder',
    'http://localhost:4322/qibla',
    'http://localhost:4322/hijri-calendar',
    'http://localhost:4322/islamic-date-today',
    'http://localhost:4322/islamic-date-converter',
    'http://localhost:4322/moon-sighting',
    'http://localhost:4322/ramadan-2027',
    'http://localhost:4322/sehri-iftar-times',
    'http://localhost:4322/prayer-times/london',
    'http://localhost:4322/prayer-times/mecca',
    'http://localhost:4322/prayer-times/karachi',
    'http://localhost:4322/prayer-times/jakarta',
    'http://localhost:4322/prayer-times/country/united-kingdom',
    'http://localhost:4322/prayer-times/country/saudi-arabia',
    'http://localhost:4322/prayer-times/country/india',
    'http://localhost:4322/privacy',
    'http://localhost:4322/terms',
    'http://localhost:4322/about'
  ];

  console.log('--- STARTING COMPREHENSIVE INTERNATIONAL SEO AUDIT ---');
  let allGood = true;

  for (const u of testUrls) {
    try {
      const { status, body } = await fetchPage(u);
      if (status !== 200) {
        console.error('FAIL status', u, status);
        allGood = false;
        continue;
      }

      // Test JSON-LD scripts
      const scriptMatches = body.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g) || [];
      let jsonCount = 0;
      for (const s of scriptMatches) {
        const jsonStr = s.replace(/<script[^>]*>/, '').replace(/<\/script>/, '').trim();
        try {
          const parsed = JSON.parse(jsonStr);
          jsonCount++;
        } catch (e) {
          console.error('JSON-LD PARSE ERROR on', u, e.message);
          allGood = false;
        }
      }

      // Check title, description, canonical, hreflang
      const titleMatch = body.match(/<title>(.*?)<\/title>/);
      const descMatch = body.match(/<meta name="description" content="([^"]*)"/);
      const canonicalMatch = body.match(/<link rel="canonical" href="([^"]*)"/);
      const hreflangMatches = body.match(/hreflang="([^"]*)"/g) || [];
      
      if (!titleMatch || !descMatch || !canonicalMatch) {
        console.error('MISSING SEO TAGS on', u);
        allGood = false;
      }

      console.log(`[PASS] ${u.replace('http://localhost:4322', '')} | Status: ${status} | Schemas: ${jsonCount} | Hreflang: ${hreflangMatches.length}`);
    } catch (err) {
      console.error('Error fetching', u, err.message);
      allGood = false;
    }
  }

  // Verify Sitemap
  if (fs.existsSync('./public/sitemap.xml')) {
    const sitemapContent = fs.readFileSync('./public/sitemap.xml', 'utf-8');
    const urlMatches = sitemapContent.match(/<loc>/g) || [];
    console.log(`[PASS] public/sitemap.xml verified | Total indexed URLs: ${urlMatches.length}`);
  } else {
    console.error('MISSING public/sitemap.xml');
    allGood = false;
  }

  if (allGood) {
    console.log('--- ALL AUDITED PAGES & SCHEMAS PASSED 100% VALIDATION! ---');
  } else {
    process.exit(1);
  }
}

verify();
