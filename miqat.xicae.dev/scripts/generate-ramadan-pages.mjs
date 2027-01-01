import fs from 'fs';
import path from 'path';
import { computePrayerTimes, hijriToGregorian } from '../src/utils/islamic-engine.js';

const cities = JSON.parse(fs.readFileSync('./src/data/cities.json', 'utf-8'));
const ramadanDict = JSON.parse(fs.readFileSync('./src/data/ramadan-dictionary.json', 'utf-8'));
const supportedLangs = ['en', 'id', 'ar', 'ur', 'tr', 'bn', 'fr', 'ru', 'de', 'ms'];

// Precompute 30 Ramadan 1448 Gregorian dates
// 1 Ramadan 1448 is 2027-02-08
const ramadanDaysCount = 30;
const ramadanStartGDate = hijriToGregorian(1448, 9, 1);

let totalGenerated = 0;

for (const lang of supportedLangs) {
  const dict = ramadanDict[lang] || ramadanDict['en'];
  const isRtl = dict.isRtl;

  for (const city of cities) {
    const cityName = city.names[lang] || city.names['en'] || city.name;
    const countryName = city.countries[lang] || city.countries['en'] || city.country;
    const methodName = city.method || city.methodName || 'Muslim World League';
    const methodKey = city.methodKey || 'MWL';

    const routeDir = lang === 'en'
      ? path.resolve(`src/pages/sehri-iftar-times/${city.slug}`)
      : path.resolve(`src/pages/${lang}/sehri-iftar-times/${city.slug}`);

    fs.mkdirSync(routeDir, { recursive: true });

    const title = dict.titleTemplate
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName);

    const description = dict.descTemplate
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName);

    const heading = dict.heading.replaceAll('{city}', cityName);
    const subheading = dict.subheading
      .replaceAll('{country}', countryName)
      .replaceAll('{method}', methodName);

    const todayFastingHeading = dict.todayFastingHeading.replaceAll('{city}', cityName);
    const tableHeading = dict.tableHeading.replaceAll('{city}', cityName);
    const aboutHeading = dict.aboutHeading.replaceAll('{city}', cityName);
    const aboutText = dict.aboutText
      .replaceAll('{city}', cityName)
      .replaceAll('{country}', countryName)
      .replaceAll('{method}', methodName);

    const faqHeading = dict.faqHeading.replaceAll('{city}', cityName);
    const otherCitiesHeading = dict.otherCitiesHeading;
    const viewDailyPrayerTimes = dict.viewDailyPrayerTimes.replaceAll('{city}', cityName);

    const faqs = dict.faqs.map(f => ({
      q: f.q.replaceAll('{city}', cityName).replaceAll('{country}', countryName).replaceAll('{method}', methodName),
      a: f.a.replaceAll('{city}', cityName).replaceAll('{country}', countryName).replaceAll('{method}', methodName)
    }));

    // Pre-calculate 30 days of Ramadan timetable at SSG build time
    const timetable = [];
    const baseMs = ramadanStartGDate.getTime();

    for (let rDay = 1; rDay <= ramadanDaysCount; rDay++) {
      const gDate = new Date(baseMs + (rDay - 1) * 86400000);
      const times = computePrayerTimes(gDate, city.lat, city.lon, city.tzOffset, 'standard', city.tzName, methodKey);
      
      const dateStr = gDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

      timetable.push({
        day: rDay,
        date: dateStr,
        sehri: times.fajrFormatted || times.fajr?.timeFormatted || '--:--',
        sunrise: times.sunriseFormatted || times.sunrise?.timeFormatted || '--:--',
        dhuhr: times.dhuhrFormatted || times.dhuhr?.timeFormatted || '--:--',
        asr: times.asrFormatted || times.asr?.timeFormatted || '--:--',
        iftar: times.maghribFormatted || times.maghrib?.timeFormatted || '--:--',
        isha: times.ishaFormatted || times.isha?.timeFormatted || '--:--'
      });
    }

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
        { "@type": "ListItem", "position": 2, "name": "Ramadan Timetable", "item": "https://miqat.xicae.dev/sehri-iftar-times" },
        { "@type": "ListItem", "position": 3, "name": cityName, "item": `https://miqat.xicae.dev${lang === 'en' ? '' : '/' + lang}/sehri-iftar-times/${city.slug}` }
      ]
    };

    const importPrefix = lang === 'en' ? '../../..' : '../../../..';
    const canonicalPath = lang === 'en' ? `/sehri-iftar-times/${city.slug}` : `/${lang}/sehri-iftar-times/${city.slug}`;
    const prayerTimesPath = lang === 'en' ? `/prayer-times/${city.slug}` : `/${lang}/prayer-times/${city.slug}`;

    const otherCitiesHtml = cities
      .filter(c => c.slug !== city.slug)
      .slice(0, 16)
      .map(c => {
        const cName = c.names[lang] || c.names['en'] || c.name;
        const linkPath = lang === 'en' ? `/sehri-iftar-times/${c.slug}` : `/${lang}/sehri-iftar-times/${c.slug}`;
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
const timetable = ${JSON.stringify(timetable)};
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
      <a href="${canonicalPath}" class="hover:text-celestial-emerald">Ramadan Timetable</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">${cityName}</span>
    </nav>

    <!-- Header Card -->
    <div class="relative rounded-[32px] sm:rounded-[40px] border border-white/20 dark:border-white/10 bg-white/25 dark:bg-black/30 p-6 sm:p-10 shadow-2xl backdrop-blur-md overflow-hidden text-center sm:text-left">
      <div class="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-radial from-celestial-gold/15 via-transparent to-transparent blur-3xl"></div>

      <div class="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/15 dark:border-white/10">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-celestial-gold/15 border border-celestial-gold/30 text-celestial-gold text-xs font-sans font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-celestial-gold animate-pulse"></span>
            <span>${subheading}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">
            ${heading}
          </h1>
          <p class="font-arabic text-xl sm:text-2xl text-celestial-gold font-bold mt-1">
            إمْسَاكِيَّةُ رَمَضَانَ فِي ${(city.names['ar'] || cityName).toUpperCase()}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-2 text-center sm:text-right">
          <a href="${prayerTimesPath}" class="px-4 py-2 rounded-full bg-white/50 dark:bg-white/10 border border-white/20 hover:border-celestial-emerald/40 text-xs font-sans font-bold text-slate-900 dark:text-white transition-all">
            ${viewDailyPrayerTimes}
          </a>
          <div class="flex items-center gap-2">
            <button id="whatsapp-share-btn" class="px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer">
              <span>💬</span>
              <span>${dict.shareWhatsApp}</span>
            </button>
            <button onclick="window.print()" class="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/5 hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer">
              <span>🖨️</span>
              <span>${dict.printSchedule}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Live Fasting Hero Display -->
      <div class="relative z-10 pt-6 space-y-6">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-celestial-gold/10 border border-celestial-gold/20">
          <div class="flex items-center gap-3">
            <span class="text-3xl animate-bounce">🌙</span>
            <div>
              <p id="fasting-countdown-label" class="text-xs font-bold text-celestial-gold uppercase tracking-wider">
                ${dict.countdownLabelFasting}
              </p>
              <p id="live-fasting-countdown" class="text-2xl sm:text-3xl font-mono-tech font-extrabold text-slate-900 dark:text-white">
                --:--:--
              </p>
            </div>
          </div>
          <div class="w-full sm:w-64">
            <div class="flex justify-between text-[11px] text-slate-500 font-mono-tech mb-1">
              <span>Fajr</span>
              <span id="fasting-pct-text">--%</span>
              <span>Maghrib</span>
            </div>
            <div class="w-full h-2 rounded-full bg-white/20 dark:bg-white/10 overflow-hidden">
              <div id="fasting-progress-bar" class="h-full bg-gradient-to-r from-celestial-gold to-celestial-emerald rounded-full transition-all duration-500" style="width: 50%;"></div>
            </div>
          </div>
        </div>

        <!-- Dual Sehri / Iftar Metric Tiles -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Sehri Card -->
          <div class="p-6 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono-tech">${dict.sehriLabel}</span>
              <p class="text-xs text-slate-400 mt-0.5">${dict.sehriSub}</p>
              <p id="live-sehri-time" class="text-3xl sm:text-4xl font-extrabold font-mono-tech text-slate-900 dark:text-white mt-2">--:--</p>
              <p class="text-[11px] text-amber-500/90 font-medium mt-1">⚠️ ${dict.imsakNote}</p>
            </div>
            <span class="text-4xl">🌅</span>
          </div>

          <!-- Iftar Card -->
          <div class="p-6 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-celestial-gold font-mono-tech">${dict.iftarLabel}</span>
              <p class="text-xs text-slate-400 mt-0.5">${dict.iftarSub}</p>
              <p id="live-iftar-time" class="text-3xl sm:text-4xl font-extrabold font-mono-tech text-celestial-gold mt-2">--:--</p>
              <p class="text-[11px] text-celestial-emerald font-medium mt-1">✨ Sunnah Fast-Breaking Time</p>
            </div>
            <span class="text-4xl">🌇</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Authentic Duas Section -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <span>🤲</span>
        <span>${dict.duasHeading}</span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Suhoor Dua -->
        <div class="p-5 rounded-2xl bg-white/30 dark:bg-white/[0.03] border border-white/10 space-y-2.5">
          <span class="text-xs font-bold uppercase tracking-wider text-celestial-emerald font-mono-tech">
            ${dict.suhoorDuaTitle}
          </span>
          <p class="font-arabic text-xl sm:text-2xl text-slate-900 dark:text-white leading-relaxed text-right dir-rtl">
            ${dict.suhoorDuaArabic}
          </p>
          <p class="text-xs italic text-slate-600 dark:text-slate-400 font-serif">
            "${dict.suhoorDuaTranslit}"
          </p>
          <p class="text-xs text-slate-700 dark:text-slate-300 border-t border-white/5 pt-2">
            ${dict.suhoorDuaTrans}
          </p>
        </div>

        <!-- Iftar Dua -->
        <div class="p-5 rounded-2xl bg-white/30 dark:bg-white/[0.03] border border-white/10 space-y-2.5">
          <span class="text-xs font-bold uppercase tracking-wider text-celestial-gold font-mono-tech">
            ${dict.iftarDuaTitle}
          </span>
          <p class="font-arabic text-xl sm:text-2xl text-slate-900 dark:text-white leading-relaxed text-right dir-rtl">
            ${dict.iftarDuaArabic}
          </p>
          <p class="text-xs italic text-slate-600 dark:text-slate-400 font-serif">
            "${dict.iftarDuaTranslit}"
          </p>
          <p class="text-xs text-slate-700 dark:text-slate-300 border-t border-white/5 pt-2">
            ${dict.iftarDuaTrans}
          </p>
        </div>
      </div>
    </div>

    <!-- 30-Day Ramadan Table -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          ${tableHeading}
        </h3>
        <span class="text-xs font-mono-tech text-slate-500">1448 AH / 2027 CE • ${methodName}</span>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-white/10">
        <table class="w-full text-left text-xs sm:text-sm font-mono-tech">
          <thead class="bg-white/40 dark:bg-white/5 border-b border-white/10 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
            <tr>
              <th class="p-3 font-bold">${dict.tableColDay}</th>
              <th class="p-3 font-bold">${dict.tableColDate}</th>
              <th class="p-3 font-bold text-celestial-emerald">${dict.tableColSehri}</th>
              <th class="p-3 font-bold">${dict.tableColSunrise}</th>
              <th class="p-3 font-bold">${dict.tableColDhuhr}</th>
              <th class="p-3 font-bold">${dict.tableColAsr}</th>
              <th class="p-3 font-bold text-celestial-gold">${dict.tableColIftar}</th>
              <th class="p-3 font-bold">${dict.tableColIsha}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            {timetable.map((row) => (
              <tr class="hover:bg-white/30 dark:hover:bg-white/[0.04] transition-colors">
                <td class="p-3 font-bold text-slate-900 dark:text-white">Day {row.day}</td>
                <td class="p-3 text-slate-500 whitespace-nowrap">{row.date}</td>
                <td class="p-3 font-bold text-celestial-emerald whitespace-nowrap">{row.sehri}</td>
                <td class="p-3 text-slate-500 whitespace-nowrap">{row.sunrise}</td>
                <td class="p-3 text-slate-500 whitespace-nowrap">{row.dhuhr}</td>
                <td class="p-3 text-slate-500 whitespace-nowrap">{row.asr}</td>
                <td class="p-3 font-bold text-celestial-gold whitespace-nowrap">{row.iftar}</td>
                <td class="p-3 text-slate-500 whitespace-nowrap">{row.isha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <!-- About Fasting in City -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white">
        ${aboutHeading}
      </h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        ${aboutText}
      </p>
      <p class="text-xs text-slate-500 font-mono-tech">
        Coordinates: ${city.lat}° N, ${city.lon}° E • Timezone: ${city.tzName} • Calculation Standard: ${methodName}
      </p>
    </div>

    <!-- Collapsible FAQs (Zone 4 SEO) -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-4">
      <h3 class="text-lg font-bold text-slate-900 dark:text-white font-sans">
        ${faqHeading}
      </h3>
      <div class="space-y-3">
        ${faqs.map(f => `
        <details class="group rounded-2xl border border-white/10 bg-white/30 dark:bg-white/[0.02] p-4 transition-all">
          <summary class="font-bold text-sm cursor-pointer text-slate-800 dark:text-slate-200 list-none flex justify-between items-center select-none">
            <span>${f.q}</span>
            <span class="text-celestial-gold transition-transform duration-200 group-open:rotate-180">▾</span>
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
    const methodKey = '${methodKey}';
    const cityName = "${cityName}";

    function parseFormattedTimeToDate(timeStr, baseDate) {
      if (!timeStr) return null;
      const match = timeStr.match(/(\\d+):(\\d+)\\s*(AM|PM)/i);
      if (!match) return null;
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const ampm = match[3].toUpperCase();
      if (ampm === 'PM' && h < 12) h += 12;
      if (ampm === 'AM' && h === 12) h = 0;
      const d = new Date(baseDate);
      d.setHours(h, m, 0, 0);
      return d;
    }

    function refreshLiveFasting() {
      const now = new Date();
      const res = computePrayerTimes(now, cityLat, cityLon, cityTzOffset, 'standard', cityTzName, methodKey);

      const fTime = res.fajrFormatted || res.fajr?.timeFormatted;
      const mTime = res.maghribFormatted || res.maghrib?.timeFormatted;

      const sEl = document.getElementById('live-sehri-time');
      const iEl = document.getElementById('live-iftar-time');
      if (sEl && fTime) sEl.textContent = fTime;
      if (iEl && mTime) iEl.textContent = mTime;

      // Countdown logic
      const fajrDate = parseFormattedTimeToDate(fTime, now);
      const maghribDate = parseFormattedTimeToDate(mTime, now);

      const cdLabel = document.getElementById('fasting-countdown-label');
      const cdEl = document.getElementById('live-fasting-countdown');
      const pBar = document.getElementById('fasting-progress-bar');
      const pText = document.getElementById('fasting-pct-text');

      if (!fajrDate || !maghribDate || !cdEl) return;

      const nowMs = now.getTime();
      let targetMs = 0;
      let isCurrentlyFasting = false;

      if (nowMs >= fajrDate.getTime() && nowMs < maghribDate.getTime()) {
        // Fasting now -> countdown to Iftar
        isCurrentlyFasting = true;
        targetMs = maghribDate.getTime();
        if (cdLabel) cdLabel.textContent = "${dict.countdownLabelFasting}";

        // Fasting progress %
        const totalFastingMs = maghribDate.getTime() - fajrDate.getTime();
        const elapsedMs = nowMs - fajrDate.getTime();
        const pct = Math.min(100, Math.max(0, Math.round((elapsedMs / totalFastingMs) * 100)));
        if (pBar) pBar.style.width = pct + '%';
        if (pText) pText.textContent = pct + '%';
      } else {
        // Not fasting -> countdown to Sehri (Fajr)
        isCurrentlyFasting = false;
        if (cdLabel) cdLabel.textContent = "${dict.countdownLabelNonFasting}";
        if (nowMs >= maghribDate.getTime()) {
          // Fajr is tomorrow
          fajrDate.setDate(fajrDate.getDate() + 1);
        }
        targetMs = fajrDate.getTime();
        if (pBar) pBar.style.width = '0%';
        if (pText) pText.textContent = '0%';
      }

      const diffMs = Math.max(0, targetMs - nowMs);
      const diffSec = Math.floor(diffMs / 1000);
      const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
      const secs = String(diffSec % 60).padStart(2, '0');
      cdEl.textContent = \`\${hrs}:\${mins}:\${secs}\`;
    }

    refreshLiveFasting();
    setInterval(refreshLiveFasting, 1000);

    // WhatsApp Share Button
    const waBtn = document.getElementById('whatsapp-share-btn');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const sTime = document.getElementById('live-sehri-time')?.textContent || '';
        const iTime = document.getElementById('live-iftar-time')?.textContent || '';
        const msg = encodeURIComponent(
          \`🌙 *Miqat Ramadan & Fasting Schedule - \${cityName}*\\n\\n\` +
          \`🌅 *Sehri Ends (Fajr):* \${sTime}\\n\` +
          \`🌇 *Iftar Time (Maghrib):* \${iTime}\\n\\n\` +
          \`Verified daily fasting coordinates & 30-day timetable:\\nhttps://miqat.xicae.dev${canonicalPath}\`
        );
        window.open('https://api.whatsapp.com/send?text=' + msg, '_blank');
      });
    }
  </script>

  <!-- Google Rich Snippets: FAQPage & BreadcrumbList -->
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

console.log(`Successfully generated ${totalGenerated} Ramadan & Sehri/Iftar pages across ${supportedLangs.length} languages!`);
