import fs from 'fs';
import path from 'path';

const cities = [
  {
    slug: 'london',
    name: 'London',
    country: 'United Kingdom',
    lat: 51.5074,
    lon: -0.1278,
    tzOffset: 1,
    tzName: 'Europe/London',
    qibla: 119,
    method: 'Muslim World League (MWL)',
    description: "London is home to over 1 million Muslims across major communities in East London, Whitechapel, and Regent's Park. Prayer times in London fluctuate substantially between summer and winter due to northern latitude."
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.2048,
    lon: 55.2708,
    tzOffset: 4,
    tzName: 'Asia/Dubai',
    qibla: 289,
    method: 'Umm al-Qura',
    description: "Dubai adheres to the official UAE General Authority of Islamic Affairs & Endowments standard, aligned with the Umm al-Qura astronomical system. Mosques across Deira, Bur Dubai, and Jumeirah announce the five daily prayers."
  },
  {
    slug: 'new-york',
    name: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.0060,
    tzOffset: -4,
    tzName: 'America/New_York',
    qibla: 58,
    method: 'ISNA (Islamic Society of North America)',
    description: "New York City has a vibrant Muslim population of over 800,000 spanning Queens, Brooklyn, Manhattan, and the Bronx. Prayer times follow the standard 15-degree ISNA twilight angle."
  },
  {
    slug: 'karachi',
    name: 'Karachi',
    country: 'Pakistan',
    lat: 24.8607,
    lon: 67.0011,
    tzOffset: 5,
    tzName: 'Asia/Karachi',
    qibla: 281,
    method: 'University of Islamic Sciences, Karachi',
    description: "Karachi is one of the world's largest Muslim metropolises with over 16 million residents. Prayer times adhere to the University of Islamic Sciences (Banuri Town) standard using the Hanafi juristic methodology."
  },
  {
    slug: 'jakarta',
    name: 'Jakarta',
    country: 'Indonesia',
    lat: -6.2088,
    lon: 106.8456,
    tzOffset: 7,
    tzName: 'Asia/Jakarta',
    qibla: 295,
    method: 'Muslim World League (MWL) / Kemenag RI',
    description: "Jakarta, capital of the nation with the world's largest Muslim population, rings with the Adhan from thousands of masjids including Istiqlal Mosque, the largest mosque in Southeast Asia."
  },
  {
    slug: 'toronto',
    name: 'Toronto',
    country: 'Canada',
    lat: 43.6532,
    lon: -79.3832,
    tzOffset: -4,
    tzName: 'America/Toronto',
    qibla: 56,
    method: 'ISNA (Islamic Society of North America)',
    description: "The Greater Toronto Area (GTA) contains Canada's largest Muslim community, encompassing Mississauga, Scarborough, and Brampton. High-accuracy solar calculations ensure precise fasting and prayer schedules."
  },
  {
    slug: 'manchester',
    name: 'Manchester',
    country: 'United Kingdom',
    lat: 53.4808,
    lon: -2.2426,
    tzOffset: 1,
    tzName: 'Europe/London',
    qibla: 118,
    method: 'Muslim World League (MWL)',
    description: "Manchester has an active Muslim heritage with prominent mosques in Rusholme, Cheetham Hill, and Victoria Park. Miqat delivers real-time astronomical times adapted to northern England's solar horizons."
  },
  {
    slug: 'riyadh',
    name: 'Riyadh',
    country: 'Saudi Arabia',
    lat: 24.7136,
    lon: 46.6753,
    tzOffset: 3,
    tzName: 'Asia/Riyadh',
    qibla: 240,
    method: 'Umm al-Qura (Makkah al-Mukarramah)',
    description: "Riyadh, capital of Saudi Arabia, follows the official Umm al-Qura calendar. Miqat provides direct synchronization with the Kingdom's official prayer times schedule."
  },
  {
    slug: 'cairo',
    name: 'Cairo',
    country: 'Egypt',
    lat: 30.0444,
    lon: 31.2357,
    tzOffset: 3,
    tzName: 'Africa/Cairo',
    qibla: 135,
    method: 'Egyptian General Authority of Survey',
    description: "The City of a Thousand Minarets and home to Al-Azhar al-Sharif. Prayer times in Cairo follow the venerable 19.5-degree Fajr standard recognized across Egypt and the Nile Valley."
  },
  {
    slug: 'istanbul',
    name: 'Istanbul',
    country: 'Turkey',
    lat: 41.0082,
    lon: 28.9784,
    tzOffset: 3,
    tzName: 'Europe/Istanbul',
    qibla: 162,
    method: 'Diyanet İşleri Başkanlığı / MWL',
    description: "Bridging East and West, Istanbul's historic skyline echoes with prayers from the Sultanahmet Mosque, Hagia Sophia, and Çamlıca. Accurate prayer times are calculated with precise horizon parameters."
  }
];

const targetBase = path.resolve('src/pages/prayer-times');

for (const c of cities) {
  const dir = path.join(targetBase, c.slug);
  fs.mkdirSync(dir, { recursive: true });

  const otherCities = cities
    .filter(x => x.slug !== c.slug)
    .map(x => `<a href="/prayer-times/${x.slug}" class="px-3 py-1.5 rounded-full bg-white/40 dark:bg-white/[0.04] border border-white/10 hover:border-celestial-emerald/40 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all">${x.name}</a>`)
    .join('\n        ');

  const content = `---
import Layout from '../../../layouts/Layout.astro';
import Header from '../../../components/Header.astro';
import LocationModal from '../../../components/LocationModal.astro';
import '../../../styles/global.css';

const city = ${JSON.stringify(c, null, 2)};

const title = "Prayer Times in " + city.name + ", " + city.country + " • Daily Namaz Timing | Miqat";
const description = "Verified Islamic prayer times in " + city.name + " (" + city.country + ") today: Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha. Qibla compass bearing " + city.qibla + "°, high-accuracy solar ephemeris.";
---

<Layout title={title} description={description} canonicalPath={"/prayer-times/" + city.slug}>
  <Header />

  <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
    
    <!-- Breadcrumb -->
    <nav class="text-xs font-mono-tech text-slate-500 flex items-center gap-2">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <a href="/prayer-times" class="hover:text-celestial-emerald">Prayer Times</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">{city.name}</span>
    </nav>

    <!-- City Header Card -->
    <div class="relative rounded-[32px] sm:rounded-[40px] border border-white/20 dark:border-white/10 bg-white/25 dark:bg-black/30 p-6 sm:p-10 shadow-2xl backdrop-blur-md overflow-hidden text-center sm:text-left">
      <div class="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-radial from-celestial-emerald/15 via-transparent to-transparent blur-3xl"></div>

      <div class="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/15 dark:border-white/10">
        <div>
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-celestial-emerald/15 border border-celestial-emerald/30 text-celestial-emerald dark:text-celestial-emerald-light text-xs font-sans font-bold uppercase tracking-wider mb-2">
            <span class="w-2 h-2 rounded-full bg-celestial-emerald animate-pulse"></span>
            <span>{city.country} • {city.method}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">
            Prayer Times in {city.name}
          </h1>
          <p class="font-arabic text-xl sm:text-2xl text-celestial-emerald dark:text-celestial-emerald-light font-bold mt-1">
            مَوَاقِيتُ الصَّلَاةِ فِي {city.name.toUpperCase()}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-1.5 text-center sm:text-right">
          <div class="px-3.5 py-1.5 rounded-full bg-white/50 dark:bg-white/10 border border-white/20 text-xs font-mono-tech font-bold text-slate-900 dark:text-white">
            📍 {city.lat}° N, {city.lon}° E
          </div>
          <a href="/qibla-finder" class="text-xs text-celestial-gold font-bold hover:underline">
            🕋 Qibla: {city.qibla}° from {city.name} →
          </a>
        </div>
      </div>

      <!-- Live Prayer Grid -->
      <div class="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-6">
        
        <!-- Fajr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌅</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Fajr</p>
          <p class="font-arabic text-[11px] text-slate-400">الفَجْر</p>
          <p id="city-pt-fajr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Dawn</p>
        </div>

        <!-- Sunrise -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌄</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Sunrise</p>
          <p class="font-arabic text-[11px] text-slate-400">الشُّرُوق</p>
          <p id="city-pt-sunrise" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Sunrise</p>
        </div>

        <!-- Dhuhr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">☀️</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Dhuhr</p>
          <p class="font-arabic text-[11px] text-slate-400">الظُّهْر</p>
          <p id="city-pt-dhuhr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Midday</p>
        </div>

        <!-- Asr -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌤️</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Asr</p>
          <p class="font-arabic text-[11px] text-slate-400">العَصْر</p>
          <p id="city-pt-asr" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Afternoon</p>
        </div>

        <!-- Maghrib -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌇</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Maghrib</p>
          <p class="font-arabic text-[11px] text-slate-400">المَغْرِب</p>
          <p id="city-pt-maghrib" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Sunset / Iftar</p>
        </div>

        <!-- Isha -->
        <div class="p-4 rounded-2xl bg-white/30 dark:bg-white/[0.04] border border-white/20 dark:border-white/10 text-center space-y-1">
          <span class="text-2xl">🌙</span>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">Isha</p>
          <p class="font-arabic text-[11px] text-slate-400">العِشَاء</p>
          <p id="city-pt-isha" class="text-xl font-bold font-mono-tech text-slate-900 dark:text-white pt-1">--:--</p>
          <p class="text-[9px] text-slate-400">Nightfall</p>
        </div>
      </div>
    </div>

    <!-- About City & Community -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white">
        About Islamic Prayer Times in {city.name}
      </h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        {city.description}
      </p>
      <p class="text-xs text-slate-500 font-mono-tech">
        Coordinates: {city.lat}° N, {city.lon}° E • Timezone: {city.tzName} • Method: {city.method}
      </p>
    </div>

    <!-- Other Major Cities -->
    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/20 dark:bg-black/20 p-6 sm:p-8 space-y-4">
      <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase font-mono-tech">
        Prayer Times in Other Major Cities
      </h3>
      <div class="flex flex-wrap gap-2">
        ${otherCities}
      </div>
    </div>

  </main>

  <LocationModal />

  <script type="module">
    import { computePrayerTimes } from '/src/utils/islamic-engine.js';

    const cityLat = ${c.lat};
    const cityLon = ${c.lon};
    const cityTzOffset = ${c.tzOffset};
    const cityTzName = '${c.tzName}';

    function refresh() {
      const now = new Date();
      const res = computePrayerTimes(now, cityLat, cityLon, cityTzOffset, 'standard', cityTzName);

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
  </script>

  <script type="application/ld+json" is:inline>
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Prayer Times in ${c.name}, ${c.country} | Miqat",
      "description": "Daily accurate Islamic prayer times for ${c.name}, ${c.country}. Fajr, Dhuhr, Asr, Maghrib and Isha with exact Qibla bearing.",
      "url": "https://miqat.xicae.dev/prayer-times/${c.slug}",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Miqat", "item": "https://miqat.xicae.dev" },
          { "@type": "ListItem", "position": 2, "name": "Prayer Times", "item": "https://miqat.xicae.dev/prayer-times" },
          { "@type": "ListItem", "position": 3, "name": "${c.name}", "item": "https://miqat.xicae.dev/prayer-times/${c.slug}" }
        ]
      }
    }
  </script>
</Layout>
`;

  fs.writeFileSync(path.join(dir, 'index.astro'), content, 'utf-8');
  console.log('Created:', dir);
}

console.log('Successfully generated all 10 city pages!');
