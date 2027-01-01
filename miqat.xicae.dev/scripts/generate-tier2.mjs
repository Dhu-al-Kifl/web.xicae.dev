import fs from 'fs';
import path from 'path';

const prayerConfigs = [
  {
    slug: 'fajr-time',
    prayerKey: 'fajr',
    nameEn: 'Fajr',
    icon: '🌅',
    arabic: 'صَلَاةُ الفَجْرِ',
    titleSuffix: 'Morning Prayer & Dawn Time',
    descText: 'Verified astronomical dawn timing, Suhoor cut-off, live countdown, and Qibla direction.',
    faqQ1: 'What time is Fajr in {city} today?',
    faqA1: 'Fajr time in {city} begins at true dawn when horizontal morning light appears on the eastern horizon.',
    faqQ2: 'When does Fajr time end in {city}?',
    faqA2: 'Fajr prayer time in {city} ends at the exact moment of Sunrise. After sunrise, the prayer becomes Qada.'
  },
  {
    slug: 'dhuhr-time',
    prayerKey: 'dhuhr',
    nameEn: 'Dhuhr',
    icon: '☀️',
    arabic: 'صَلَاةُ الظُّهْرِ',
    titleSuffix: 'Midday Noon Prayer Schedule',
    descText: 'Exact solar noon transit time, live countdown, Zawal time, and Qibla compass.',
    faqQ1: 'What time is Dhuhr in {city} today?',
    faqA1: 'Dhuhr begins right after true solar noon (Zawal) when the sun passes the meridian in {city}.',
    faqQ2: 'What is Zawal time in {city}?',
    faqA2: 'Zawal is the exact minute the sun is at its zenith when praying is disliked until the sun begins to decline.'
  },
  {
    slug: 'asr-time',
    prayerKey: 'asr',
    nameEn: 'Asr',
    icon: '🌤️',
    arabic: 'صَلَاةُ العَصْرِ',
    titleSuffix: 'Afternoon Prayer Schedule',
    descText: 'Standard Shafi/Maliki/Hanbali and Hanafi Asr calculation, live countdown, and Kaaba direction.',
    faqQ1: 'What time is Asr in {city} today?',
    faqA1: 'Asr starts when shadow of an object equals its length plus midday shadow (Standard) or double length (Hanafi).',
    faqQ2: 'Why are there two different Asr times in {city}?',
    faqA2: 'The majority (Shafi, Maliki, Hanbali) start when shadow equals 1x object height; the Hanafi school uses 2x object height.'
  },
  {
    slug: 'maghrib-time',
    prayerKey: 'maghrib',
    nameEn: 'Maghrib',
    icon: '🌇',
    arabic: 'صَلَاةُ المَغْرِبِ',
    titleSuffix: 'Sunset Prayer & Iftar Schedule',
    descText: 'Exact sunset time, daily Iftar fast-breaking schedule, and live countdown.',
    faqQ1: 'What time is Maghrib in {city} today?',
    faqA1: 'Maghrib begins at the exact sunset when the sun completely disappears below the horizon in {city}.',
    faqQ2: 'Is Iftar time identical to Maghrib in {city}?',
    faqA2: 'Yes, fast-breaking (Iftar) begins at the exact second Maghrib adhan starts upon complete sunset.'
  },
  {
    slug: 'isha-time',
    prayerKey: 'isha',
    nameEn: 'Isha',
    icon: '🌙',
    arabic: 'صَلَاةُ العِشَاءِ',
    titleSuffix: 'Nightfall Prayer Schedule',
    descText: 'Night prayer schedule, Witr time, twilight disappearance, and live countdown.',
    faqQ1: 'What time is Isha in {city} today?',
    faqA1: 'Isha begins when the red afterglow completely disappears from the western horizon in {city}.',
    faqQ2: 'Until what time can Isha be prayed in {city}?',
    faqA2: 'Isha can be prayed until Islamic midnight (halfway point between Maghrib and Fajr).'
  },
  {
    slug: 'jummah-time',
    prayerKey: 'dhuhr',
    nameEn: 'Jummah',
    icon: '🕌',
    arabic: 'صَلَاةُ الجُمُعَةِ',
    titleSuffix: 'Friday Khutbah & Congregation',
    descText: 'Friday congregation schedule, Dhuhr start, khutbah timings, and mosque Qibla.',
    faqQ1: 'What time is Jummah prayer in {city} on Friday?',
    faqA1: 'Jummah prayer takes place during the Dhuhr time window on Fridays, typically starting with the Khutbah at solar noon.',
    faqQ2: 'Can Jummah be prayed alone at home in {city}?',
    faqA2: 'No, Jummah must be prayed in congregation with a Khutbah. If missed, 4 rakaats of regular Dhuhr are prayed.'
  },
  {
    slug: 'tahajjud-time',
    prayerKey: 'tahajjud',
    nameEn: 'Tahajjud',
    icon: '✨',
    arabic: 'صَلَاةُ التَّهَجُّدِ',
    titleSuffix: 'Last Third of Night Calculator',
    descText: 'Exact Tahajjud prayer time tonight. Calculated last third of the night window before Fajr dawn.',
    faqQ1: 'What time is Tahajjud in {city} tonight?',
    faqA1: 'The optimal Tahajjud time begins during the last third of the night between Maghrib and Fajr.',
    faqQ2: 'How is the last third of the night calculated in {city}?',
    faqA2: 'Divide the total hours between sunset (Maghrib) and dawn (Fajr) by 3. The final third is the prime Tahajjud window.'
  }
];

function generateEnglishTemplate(cfg) {
  return `---
import Layout from '../../layouts/Layout.astro';
import Header from '../../components/Header.astro';
import LocationModal from '../../components/LocationModal.astro';
import MonetizationSlot from '../../components/MonetizationSlot.astro';
import ShareBar from '../../components/ShareBar.astro';
import worldCities from '../../data/world-cities.json';
import '../../styles/global.css';

const cityMap = new Map(worldCities.map(c => [c.slug, c]));

const { city: citySlug } = Astro.params;
const city = cityMap.get(citySlug);

if (!city) {
  return new Response(null, { status: 404, statusText: 'Not Found' });
}

Astro.response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');

const relatedCities = worldCities
  .filter(c => c.country === city.country && c.slug !== city.slug)
  .slice(0, 8);

const title = \`${cfg.nameEn} Time in \${city.name}, \${city.country} Today • ${cfg.titleSuffix} | Miqat\`;
const description = \`Accurate ${cfg.nameEn} prayer time in \${city.name} (\${city.country}) today: ${cfg.descText} Compass bearing \${city.qibla}°.\`;
---

<Layout 
  title={title} 
  description={description} 
  canonicalPath={\`/${cfg.slug}/\${city.slug}\`}
>
  <Header />

  <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
    
    <!-- Breadcrumb -->
    <nav class="text-xs font-mono-tech text-slate-400 flex items-center gap-2">
      <a href="/" class="hover:text-emerald-400 transition-colors">Miqat</a>
      <span>/</span>
      <a href="/prayer-times" class="hover:text-emerald-400 transition-colors">Prayer Times</a>
      <span>/</span>
      <a href={\`/prayer-times/\${city.slug}\`} class="hover:text-emerald-400 transition-colors">{city.name}</a>
      <span>/</span>
      <span class="text-white font-bold">${cfg.nameEn}</span>
    </nav>

    <!-- Specific Prayer Hero Card -->
    <div class="relative rounded-[32px] sm:rounded-[40px] border border-white/10 bg-[#12161F]/70 p-6 sm:p-10 shadow-2xl backdrop-blur-md overflow-hidden text-center sm:text-left">
      <div class="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-radial from-emerald-500/15 via-transparent to-transparent blur-3xl"></div>

      <div class="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-sans font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{city.country} • {city.method}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white font-sans tracking-tight">
            ${cfg.nameEn} Time in {city.name}
          </h1>
          <p class="font-arabic text-xl sm:text-2xl text-emerald-400 font-bold mt-1">
            ${cfg.arabic} فِي {city.name.toUpperCase()}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-1.5 text-center sm:text-right">
          <div class="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono-tech font-bold text-white">
            📍 {city.lat}° N, {city.lon}° E
          </div>
          <a href={\`/qibla-finder/\${city.slug}\`} class="text-xs text-amber-400 font-bold hover:underline">
            🕋 Qibla: {city.qibla}° {city.cardinal} ({city.distanceKm.toLocaleString()} km) →
          </a>
        </div>
      </div>

      <!-- Live Prayer Focus Display -->
      <div class="relative z-10 py-8 text-center space-y-3">
        <span class="text-5xl">${cfg.icon}</span>
        <p class="text-xs font-mono-tech uppercase tracking-widest text-slate-400">${cfg.nameEn} Prayer Time Today in {city.name}</p>
        <p id="target-prayer-display" class="text-5xl sm:text-6xl md:text-7xl font-extrabold font-mono-tech text-emerald-400">--:--</p>
        <p id="target-prayer-countdown" class="text-xs text-slate-300 font-mono-tech">Calculating exact solar coordinates...</p>
      </div>

      <!-- Quick Action Bar -->
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 mt-2">
        <div class="flex flex-wrap items-center gap-2">
          <a 
            href={\`/prayer-times/\${city.slug}\`}
            class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sans font-medium text-slate-300 hover:text-white transition-colors"
          >
            🕌 All 5 Prayers in {city.name} →
          </a>
          <a 
            href={\`/sehri-iftar-times/\${city.slug}\`}
            class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sans font-medium text-slate-300 hover:text-white transition-colors"
          >
            🌙 Sehri & Iftar Times →
          </a>
        </div>

        <ShareBar 
          title={title} 
          text={\`${cfg.nameEn} Time for \${city.name} (\${city.country}) today.\`} 
        />
      </div>

    </div>

    <!-- Monetization Slot -->
    <MonetizationSlot slotId="prayer-slot-top" />

    <!-- FAQ Section for Specific Prayer -->
    <div class="rounded-3xl border border-white/10 bg-[#12161F]/40 p-6 sm:p-8 space-y-4">
      <h2 class="text-xl font-bold text-white font-sans">
        Frequently Asked Questions about ${cfg.nameEn} Time in {city.name}
      </h2>
      <div class="space-y-3">
        <details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-4" open>
          <summary class="flex items-center justify-between gap-4 cursor-pointer text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
            <span>${cfg.faqQ1}</span>
            <span class="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <p class="mt-2 text-xs leading-relaxed text-slate-300 pt-2 border-t border-white/5">
            ${cfg.faqA1}
          </p>
        </details>
        <details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-4">
          <summary class="flex items-center justify-between gap-4 cursor-pointer text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
            <span>${cfg.faqQ2}</span>
            <span class="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <p class="mt-2 text-xs leading-relaxed text-slate-300 pt-2 border-t border-white/5">
            ${cfg.faqA2}
          </p>
        </details>
      </div>
    </div>

    <!-- Related Cities Grid -->
    {relatedCities.length > 0 && (
      <div class="rounded-3xl border border-white/10 bg-[#12161F]/40 p-6 sm:p-8 space-y-4">
        <h2 class="text-lg font-bold text-white font-sans">
          ${cfg.nameEn} Time in Other Cities ({city.country})
        </h2>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {relatedCities.map(rc => (
            <a 
              href={\`/${cfg.slug}/\${rc.slug}\`}
              class="p-3 rounded-xl bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all text-center group"
            >
              <span class="text-xs font-bold text-white group-hover:text-emerald-300 block truncate">{rc.name}</span>
              <span class="text-[10px] text-slate-400 block truncate">{rc.country} • ${cfg.nameEn} →</span>
            </a>
          ))}
        </div>
      </div>
    )}

  </main>

  <LocationModal />

  <!-- City Telemetry Metadata Container -->
  <div 
    id="city-prayer-meta" 
    class="hidden"
    data-lat={city.lat}
    data-lon={city.lon}
    data-tz-offset={city.tzOffset}
    data-tz-name={city.tzName}
    data-method-key={city.methodKey}
    data-prayer-target="${cfg.prayerKey}"
  ></div>

  <script>
    import { computePrayerTimes } from '../../utils/islamic-engine.js';

    const meta = document.getElementById('city-prayer-meta');
    if (meta) {
      const cityLat = parseFloat(meta.dataset.lat || '0');
      const cityLon = parseFloat(meta.dataset.lon || '0');
      const cityTzOffset = parseFloat(meta.dataset.tzOffset || '0');
      const cityTzName = meta.dataset.tzName || 'UTC';
      const methodKey = meta.dataset.methodKey || 'MWL';
      const target = meta.dataset.prayerTarget || 'fajr';

      function refresh() {
        const now = new Date();
        const res = computePrayerTimes(now, cityLat, cityLon, cityTzOffset, 'standard', cityTzName, methodKey);
        const displayEl = document.getElementById('target-prayer-display');

        if (displayEl && res) {
          if (target === 'tahajjud') {
            const maghribDec = res.maghrib ? res.maghrib.timeDec : 18;
            const fajrDec = res.fajr ? res.fajr.timeDec : 5;
            const nightDuration = (fajrDec + 24 - maghribDec) % 24;
            const tahajjudDec = (maghribDec + (2 * nightDuration / 3)) % 24;
            const h = Math.floor(tahajjudDec);
            const m = Math.floor((tahajjudDec - h) * 60);
            const ampm = h >= 12 ? 'PM' : 'AM';
            const displayH = h % 12 || 12;
            displayEl.textContent = \`\${displayH}:\${String(m).padStart(2, '0')} \${ampm}\`;
          } else if (res[target]) {
            displayEl.textContent = res[target].timeFormatted || '--:--';
          }
        }
      }

      refresh();
      setInterval(refresh, 30000);
    }
  </script>
</Layout>
`;
}

function generateMultilingualTemplate(cfg) {
  return `---
import Layout from '../../../layouts/Layout.astro';
import Header from '../../../components/Header.astro';
import LocationModal from '../../../components/LocationModal.astro';
import MonetizationSlot from '../../../components/MonetizationSlot.astro';
import ShareBar from '../../../components/ShareBar.astro';
import worldCities from '../../../data/world-cities.json';
import { 
  getLangMeta, 
  getDictionary, 
  interpolate, 
  getLocalizedCityName, 
  getLocalizedCountryName, 
  isSupportedLang 
} from '../../../i18n/index';
import '../../../styles/global.css';

const { lang = 'en', city: citySlug } = Astro.params;

if (!isSupportedLang(lang)) {
  return new Response(null, { status: 404, statusText: 'Language Not Found' });
}

if (lang === 'en') {
  return Astro.redirect(\`/${cfg.slug}/\${citySlug}\`, 301);
}

const cityMap = new Map(worldCities.map(c => [c.slug, c]));
const city = cityMap.get(citySlug || '');

if (!city) {
  return new Response(null, { status: 404, statusText: 'City Not Found' });
}

Astro.response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');

const langMeta = getLangMeta(lang);
const dict = getDictionary(lang);
const isRtl = langMeta.isRtl;

const localizedCity = getLocalizedCityName(city, lang);
const localizedCountry = getLocalizedCountryName(city, lang);

const relatedCities = worldCities
  .filter(c => c.country === city.country && c.slug !== city.slug)
  .slice(0, 8);

const localizedPrayerName = dict.prayers[${JSON.stringify(cfg.prayerKey)}] || ${JSON.stringify(cfg.nameEn)};

const title = \`\${localizedPrayerName} in \${localizedCity}, \${localizedCountry} • ${cfg.titleSuffix} | Miqat\`;
const description = \`\${localizedPrayerName} prayer time in \${localizedCity} (\${localizedCountry}) today: ${cfg.descText} Qibla \${city.qibla}°.\`;
---

<Layout 
  title={title} 
  description={description} 
  canonicalPath={\`/\${lang}/${cfg.slug}/\${city.slug}\`}
  lang={lang}
  isRtl={isRtl}
>
  <Header />

  <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8" dir={isRtl ? 'rtl' : 'ltr'}>
    
    <!-- Breadcrumb -->
    <nav class="text-xs font-mono-tech text-slate-400 flex items-center gap-2">
      <a href="/" class="hover:text-emerald-400 transition-colors">Miqat</a>
      <span>/</span>
      <a href={\`/\${lang}/prayer-times\`} class="hover:text-emerald-400 transition-colors">{dict.prayers.fajr}</a>
      <span>/</span>
      <a href={\`/\${lang}/prayer-times/\${city.slug}\`} class="hover:text-emerald-400 transition-colors">{localizedCity}</a>
      <span>/</span>
      <span class="text-white font-bold">{localizedPrayerName}</span>
    </nav>

    <!-- Specific Prayer Hero Card -->
    <div class="relative rounded-[32px] sm:rounded-[40px] border border-white/10 bg-[#12161F]/70 p-6 sm:p-10 shadow-2xl backdrop-blur-md overflow-hidden text-center sm:text-left">
      <div class="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-radial from-emerald-500/15 via-transparent to-transparent blur-3xl"></div>

      <div class="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-sans font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{localizedCountry} • {city.method}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white font-sans tracking-tight">
            {localizedPrayerName} - {localizedCity}
          </h1>
          <p class="font-arabic text-xl sm:text-2xl text-emerald-400 font-bold mt-1">
            ${cfg.arabic} فِي {localizedCity.toUpperCase()}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-1.5 text-center sm:text-right">
          <div class="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono-tech font-bold text-white">
            📍 {city.lat.toFixed(4)}° N, {city.lon.toFixed(4)}° E
          </div>
          <a href={\`/\${lang}/qibla-finder/\${city.slug}\`} class="text-xs text-amber-400 font-bold hover:underline">
            🕋 Qibla: {city.qibla}° {city.cardinal} ({city.distanceKm.toLocaleString()} km) →
          </a>
        </div>
      </div>

      <!-- Live Prayer Focus Display -->
      <div class="relative z-10 py-8 text-center space-y-3">
        <span class="text-5xl">${cfg.icon}</span>
        <p class="text-xs font-mono-tech uppercase tracking-widest text-slate-400">{localizedPrayerName} - {localizedCity}</p>
        <p id="target-prayer-display" class="text-5xl sm:text-6xl md:text-7xl font-extrabold font-mono-tech text-emerald-400">--:--</p>
      </div>

      <!-- Quick Action Bar -->
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 mt-2">
        <div class="flex flex-wrap items-center gap-2">
          <a 
            href={\`/\${lang}/prayer-times/\${city.slug}\`}
            class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sans font-medium text-slate-300 hover:text-white transition-colors"
          >
            🕌 5 Daily Prayers in {localizedCity} →
          </a>
          <a 
            href={\`/\${lang}/sehri-iftar-times/\${city.slug}\`}
            class="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sans font-medium text-slate-300 hover:text-white transition-colors"
          >
            🌙 Sehri & Iftar Times →
          </a>
        </div>

        <ShareBar 
          title={title} 
          text={\`\${localizedPrayerName} for \${localizedCity} (\${localizedCountry}) today.\`} 
        />
      </div>

    </div>

    <!-- Monetization Slot -->
    <MonetizationSlot slotId="prayer-slot-top" />

    <!-- Related Cities Grid -->
    {relatedCities.length > 0 && (
      <div class="rounded-3xl border border-white/10 bg-[#12161F]/40 p-6 sm:p-8 space-y-4">
        <h2 class="text-lg font-bold text-white font-sans">
          {localizedPrayerName} in Other Cities ({localizedCountry})
        </h2>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {relatedCities.map(rc => (
            <a 
              href={\`/\${lang}/${cfg.slug}/\${rc.slug}\`}
              class="p-3 rounded-xl bg-white/[0.03] hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all text-center group"
            >
              <span class="text-xs font-bold text-white group-hover:text-emerald-300 block truncate">{getLocalizedCityName(rc, lang)}</span>
              <span class="text-[10px] text-slate-400 block truncate">{rc.country} • {localizedPrayerName} →</span>
            </a>
          ))}
        </div>
      </div>
    )}

  </main>

  <LocationModal />

  <!-- City Telemetry Metadata Container -->
  <div 
    id="city-prayer-meta" 
    class="hidden"
    data-lat={city.lat}
    data-lon={city.lon}
    data-tz-offset={city.tzOffset}
    data-tz-name={city.tzName}
    data-method-key={city.methodKey}
    data-prayer-target="${cfg.prayerKey}"
  ></div>

  <script>
    import { computePrayerTimes } from '../../../utils/islamic-engine.js';

    const meta = document.getElementById('city-prayer-meta');
    if (meta) {
      const cityLat = parseFloat(meta.dataset.lat || '0');
      const cityLon = parseFloat(meta.dataset.lon || '0');
      const cityTzOffset = parseFloat(meta.dataset.tzOffset || '0');
      const cityTzName = meta.dataset.tzName || 'UTC';
      const methodKey = meta.dataset.methodKey || 'MWL';
      const target = meta.dataset.prayerTarget || 'fajr';

      function refresh() {
        const now = new Date();
        const res = computePrayerTimes(now, cityLat, cityLon, cityTzOffset, 'standard', cityTzName, methodKey);
        const displayEl = document.getElementById('target-prayer-display');

        if (displayEl && res) {
          if (target === 'tahajjud') {
            const maghribDec = res.maghrib ? res.maghrib.timeDec : 18;
            const fajrDec = res.fajr ? res.fajr.timeDec : 5;
            const nightDuration = (fajrDec + 24 - maghribDec) % 24;
            const tahajjudDec = (maghribDec + (2 * nightDuration / 3)) % 24;
            const h = Math.floor(tahajjudDec);
            const m = Math.floor((tahajjudDec - h) * 60);
            const ampm = h >= 12 ? 'PM' : 'AM';
            const displayH = h % 12 || 12;
            displayEl.textContent = \`\${displayH}:\${String(m).padStart(2, '0')} \${ampm}\`;
          } else if (res[target]) {
            displayEl.textContent = res[target].timeFormatted || '--:--';
          }
        }
      }

      refresh();
      setInterval(refresh, 30000);
    }
  </script>
</Layout>
`;
}

for (const cfg of prayerConfigs) {
  fs.writeFileSync(`src/pages/${cfg.slug}/[city].astro`, generateEnglishTemplate(cfg), 'utf8');
  fs.writeFileSync(`src/pages/[lang]/${cfg.slug}/[city].astro`, generateMultilingualTemplate(cfg), 'utf8');
  console.log('Generated templates for:', cfg.slug);
}
console.log('All 14 Tier 2 templates generated successfully!');
