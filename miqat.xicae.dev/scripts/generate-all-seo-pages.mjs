import fs from 'fs';
import path from 'path';

const cities = JSON.parse(fs.readFileSync('./src/data/cities.json', 'utf-8'));
const seoDictionary = JSON.parse(fs.readFileSync('./src/data/seo-dictionary.json', 'utf-8'));
const supportedLangs = ['en', 'id', 'ar', 'ur', 'tr', 'bn', 'fr', 'ru', 'de', 'ms'];

let totalGenerated = 0;

for (const lang of supportedLangs) {
  const dict = seoDictionary[lang] || seoDictionary['en'];
  const isRtl = dict.isRtl;

  for (const city of cities) {
    const cityName = city.names[lang] || city.names['en'] || city.name;
    const countryName = city.countries[lang] || city.countries['en'] || city.country;
    const methodName = city.method || city.methodName || 'Muslim World League';

    const routeDir = lang === 'en'
      ? path.resolve(`src/pages/prayer-times/${city.slug}`)
      : path.resolve(`src/pages/${lang}/prayer-times/${city.slug}`);

    fs.mkdirSync(routeDir, { recursive: true });

    const title = dict.titleTemplate
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName);

    const description = dict.descTemplate
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName)
      .replaceAll('{qibla}', city.qibla);

    const heading = dict.heading.replaceAll('{city}', cityName);
    const subheading = dict.subheading
      .replaceAll('{country}', countryName)
      .replaceAll('{method}', methodName);

    const aboutHeading = dict.aboutHeading.replaceAll('{city}', cityName);
    const faqHeading = dict.faqHeading.replaceAll('{city}', cityName);
    const otherCitiesHeading = dict.otherCitiesHeading;

    const communityText = dict.communityText
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName)
      .replaceAll('{method}', methodName);

    const faqs = dict.faqs.map(f => ({
      q: f.q.replaceAll('{city}', cityName).replaceAll('{country}', countryName).replaceAll('{qibla}', city.qibla).replaceAll('{method}', methodName),
      a: f.a.replaceAll('{city}', cityName).replaceAll('{country}', countryName).replaceAll('{qibla}', city.qibla).replaceAll('{method}', methodName)
    }));

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.a
        }
      }))
    };

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Miqat", "item": "https://miqat.xicae.dev" },
        { "@type": "ListItem", "position": 2, "name": "Prayer Times", "item": "https://miqat.xicae.dev/prayer-times" },
        { "@type": "ListItem", "position": 3, "name": cityName, "item": `https://miqat.xicae.dev${lang === 'en' ? '' : '/' + lang}/prayer-times/${city.slug}` }
      ]
    };

    const importPrefix = lang === 'en' ? '../../..' : '../../../..';
    const canonicalPath = lang === 'en' ? `/prayer-times/${city.slug}` : `/${lang}/prayer-times/${city.slug}`;

    const otherCitiesHtml = cities
      .filter(c => c.slug !== city.slug)
      .slice(0, 16)
      .map(c => {
        const cName = c.names[lang] || c.names['en'] || c.name;
        const linkPath = lang === 'en' ? `/prayer-times/${c.slug}` : `/${lang}/prayer-times/${c.slug}`;
        return `<a href="${linkPath}" class="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/[0.04] border border-white/10 hover:border-celestial-emerald/40 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all">${cName}</a>`;
      })
      .join('\n        ');

    const fileContent = `---
import Layout from '${importPrefix}/layouts/Layout.astro';
import Header from '${importPrefix}/components/Header.astro';
import LocationModal from '${importPrefix}/components/LocationModal.astro';
import '${importPrefix}/styles/global.css';

const city = ${JSON.stringify(city, null, 2)};
const lang = "${lang}";
const isRtl = ${isRtl};
const title = "${title.replace(/"/g, '\\"')}";
const description = "${description.replace(/"/g, '\\"')}";
---

<Layout 
  title={title} 
  description={description} 
  canonicalPath="${canonicalPath}"
  lang={lang}
  isRtl={isRtl}
>
  <Header />

  <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
    
    <!-- Breadcrumb -->
    <nav class="text-xs font-mono-tech text-slate-500 flex items-center gap-2">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <a href="/prayer-times" class="hover:text-celestial-emerald">Prayer Times</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">${cityName}</span>
    </nav>

    <!-- City Header Card -->
    <div class="relative rounded-[32px] sm:rounded-[40px] border border-white/20 dark:border-white/10 bg-white/25 dark:bg-black/30 p-6 sm:p-10 shadow-2xl backdrop-blur-md overflow-hidden text-center sm:text-left">
      <div class="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-radial from-celestial-emerald/15 via-transparent to-transparent blur-3xl"></div>

      <div class="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/15 dark:border-white/10">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-celestial-emerald/15 border border-celestial-emerald/30 text-celestial-emerald dark:text-celestial-emerald-light text-xs font-sans font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-celestial-emerald animate-pulse"></span>
            <span>${subheading}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">
            ${heading}
          </h1>
          <p class="font-arabic text-xl sm:text-2xl text-celestial-emerald dark:text-celestial-emerald-light font-bold mt-1">
            مَوَاقِيتُ الصَّلَاةِ فِي ${(city.names['ar'] || cityName).toUpperCase()}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-1.5 text-center sm:text-right">
          <div class="px-3.5 py-1.5 rounded-full bg-white/50 dark:bg-white/10 border border-white/20 text-xs font-mono-tech font-bold text-slate-900 dark:text-white">
            📍 ${city.lat}° N, ${city.lon}° E
          </div>
          <a href="/qibla-finder" class="text-xs text-celestial-gold font-bold hover:underline">
            🕋 Qibla: ${city.qibla}° from ${cityName} →
          </a>
        </div>
      </div>

      <!-- Live Prayer Grid -->
      <div class="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-6">
        
        <!-- Fajr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌅</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.fajr}</p>
          <p class="font-arabic text-[11px] text-slate-400">الفَجْر</p>
          <p id="city-pt-fajr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Dawn / Imsak</p>
        </div>

        <!-- Sunrise -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌄</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.sunrise}</p>
          <p class="font-arabic text-[11px] text-slate-400">الشُّرُوق</p>
          <p id="city-pt-sunrise" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Sunrise</p>
        </div>

        <!-- Dhuhr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">☀️</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.dhuhr}</p>
          <p class="font-arabic text-[11px] text-slate-400">الظُّهْر</p>
          <p id="city-pt-dhuhr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Midday</p>
        </div>

        <!-- Asr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌤️</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.asr}</p>
          <p class="font-arabic text-[11px] text-slate-400">العَصْر</p>
          <p id="city-pt-asr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Afternoon</p>
        </div>

        <!-- Maghrib -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌇</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.maghrib}</p>
          <p class="font-arabic text-[11px] text-slate-400">المَغْرِب</p>
          <p id="city-pt-maghrib" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Sunset / Iftar</p>
        </div>

        <!-- Isha -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌙</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${dict.prayers.isha}</p>
          <p class="font-arabic text-[11px] text-slate-400">العِشَاء</p>
          <p id="city-pt-isha" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Nightfall</p>
        </div>
      </div>
    </div>

    <!-- About City & Community Guide (Zone 3 SEO) -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white">
        ${aboutHeading}
      </h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        ${communityText}
      </p>
      <p class="text-xs text-slate-500 font-mono-tech">
        Coordinates: ${city.lat}° N, ${city.lon}° E • Timezone: ${city.tzName} • Method: ${methodName}
      </p>
    </div>

    <!-- Collapsible FAQ Accordion (100% Crawlable, 0% Mobile Clutter) -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-4">
      <h3 class="text-lg font-bold text-slate-900 dark:text-white font-sans">
        ${faqHeading}
      </h3>
      <div class="space-y-3">
        ${faqs.map(f => `
        <details class="group rounded-2xl border border-white/10 bg-white/30 dark:bg-white/[0.02] p-4 transition-all">
          <summary class="font-bold text-sm cursor-pointer text-slate-800 dark:text-slate-200 list-none flex justify-between items-center select-none">
            <span>${f.q}</span>
            <span class="text-celestial-emerald transition-transform duration-200 group-open:rotate-180">▾</span>
          </summary>
          <p class="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-white/5 pt-2.5">
            ${f.a}
          </p>
        </details>
        `).join('')}
      </div>
    </div>

    <!-- Other Major Cities -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-4">
      <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase font-mono-tech">
        ${otherCitiesHeading}
      </h3>
      <div class="flex flex-wrap gap-2">
        ${otherCitiesHtml}
      </div>
    </div>

  </main>

  <LocationModal />

  <script>
    import { computePrayerTimes } from '${importPrefix}/utils/islamic-engine.js';

    const cityLat = ${city.lat};
    const cityLon = ${city.lon};
    const cityTzOffset = ${city.tzOffset};
    const cityTzName = '${city.tzName}';
    const methodKey = '${city.methodKey || 'MWL'}';

    function refresh() {
      const now = new Date();
      const res = computePrayerTimes(now, cityLat, cityLon, cityTzOffset, 'standard', cityTzName, methodKey);

      const fEl = document.getElementById('city-pt-fajr');
      const sEl = document.getElementById('city-pt-sunrise');
      const dEl = document.getElementById('city-pt-dhuhr');
      const aEl = document.getElementById('city-pt-asr');
      const mEl = document.getElementById('city-pt-maghrib');
      const iEl = document.getElementById('city-pt-isha');

      if (fEl) fEl.textContent = res.fajrFormatted || res.fajr.timeFormatted;
      if (sEl) sEl.textContent = res.sunriseFormatted || res.sunrise.timeFormatted;
      if (dEl) dEl.textContent = res.dhuhrFormatted || res.dhuhr.timeFormatted;
      if (aEl) aEl.textContent = res.asrFormatted || res.asr.timeFormatted;
      if (mEl) mEl.textContent = res.maghribFormatted || res.maghrib.timeFormatted;
      if (iEl) iEl.textContent = res.ishaFormatted || res.isha.timeFormatted;
    }

    refresh();
    setInterval(refresh, 30000);
  </script>

  <!-- Google Rich Snippet Structured Data: FAQPage & BreadcrumbList -->
  <script type="application/ld+json" is:inline>
    ${JSON.stringify(faqSchema, null, 2)}
  </script>
  <script type="application/ld+json" is:inline>
    ${JSON.stringify(breadcrumbSchema, null, 2)}
  </script>
</Layout>
`;

    fs.writeFileSync(path.join(routeDir, 'index.astro'), fileContent, 'utf-8');
    totalGenerated++;
  }
}

console.log(`Successfully generated ${totalGenerated} localized city prayer pages across ${supportedLangs.length} languages!`);
