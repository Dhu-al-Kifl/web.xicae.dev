import fs from 'fs';
import path from 'path';

// 1. Privacy Policy
const privacyContent = `---
import Layout from '../layouts/Layout.astro';
import Header from '../components/Header.astro';
import '../styles/global.css';

const title = "Privacy Policy • Miqat Celestial";
const description = "Privacy Policy for Miqat. Learn how we protect your data with 100% client-side solar calculations, zero GPS server logging, and strict privacy-first architecture.";
---

<Layout title={title} description={description} canonicalPath="/privacy">
  <Header />

  <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
    <nav class="text-xs text-slate-500 flex items-center gap-2 font-mono-tech">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">Privacy Policy</span>
    </nav>

    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/30 p-6 sm:p-10 shadow-xl backdrop-blur-md space-y-6">
      <div class="space-y-2 border-b border-white/15 dark:border-white/10 pb-4">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Privacy Policy</h1>
        <p class="text-xs text-slate-500 font-mono-tech">Last Updated: September 2026 • Effective Date: September 2026</p>
      </div>

      <div class="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">1. Our Core Privacy Commitment: 100% Client-Side Computation</h2>
        <p>At Miqat Celestial ("Miqat", "we", "our"), your privacy is our foundational principle. Unlike traditional Islamic timekeeping websites and mobile applications that upload your exact physical coordinates to central servers, <strong>Miqat performs 100% of prayer time, Qibla azimuth, and astronomical moon phase calculations locally inside your web browser</strong> using client-side JavaScript algorithms.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">2. Geolocation and Device GPS Data</h2>
        <p>When you grant permission for Miqat to access your device's geolocation (GPS):</p>
        <ul class="list-disc pl-5 space-y-1">
          <li>Your latitude and longitude are calculated purely in-memory by your browser.</li>
          <li>Your coordinates are cached exclusively in your local device's <code>localStorage</code> (under the key <code>miqat-user-location</code>) to provide instant offline prayer schedules on subsequent visits.</li>
          <li><strong>We never transmit, store, sell, or log your GPS coordinates on our servers or third-party databases.</strong></li>
          <li>You may clear this data at any time by resetting your browser cache or tapping "Change Location" and selecting a manual preset city.</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">3. Local Storage and Offline Caching</h2>
        <p>Miqat utilizes modern browser <code>localStorage</code> and Service Worker caches solely to enhance performance, enable offline progressive web app (PWA) functionality, and remember your interface preferences. Stored parameters include:</p>
        <ul class="list-disc pl-5 space-y-1">
          <li><code>miqat-theme</code>: User theme preference (Dark or Light mode).</li>
          <li><code>miqat-user-location</code>: Selected city name, latitude, longitude, and calculation method.</li>
          <li><code>miqat-tasbih-count</code>: Your digital Tasbih counter tally and Dhikr preset.</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">4. Third-Party Advertising and Analytics</h2>
        <p>To keep Miqat free, accessible, and maintained without charging subscription fees, we may display non-intrusive advertisements served by trusted advertising partners, including <strong>Google AdSense</strong>.</p>
        <p>Google and third-party vendors use cookies (such as the DoubleClick cookie) to serve ads based on a user's prior visits to this website or other websites on the Internet. Google's use of advertising cookies enables it and its partners to serve ads to users based on their visit to Miqat and/or other sites on the Internet.</p>
        <p>Users may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener" class="text-celestial-emerald underline">Google Ads Settings</a> or through the <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener" class="text-celestial-emerald underline">Network Advertising Initiative</a>.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">5. GDPR & CCPA/CPRA Compliance Rights</h2>
        <p>Under the European Union General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA):</p>
        <ul class="list-disc pl-5 space-y-1">
          <li><strong>Right of Access & Portability:</strong> Because Miqat does not create user accounts or store personal dossiers, all your data exists exclusively in your browser's local storage.</li>
          <li><strong>Right to Deletion:</strong> You can delete all your stored data instantly by clearing your browser's site data for <code>miqat.xicae.dev</code>.</li>
          <li><strong>Zero Sale of Personal Data:</strong> We do not sell, rent, or trade your personal information to third parties under any circumstances.</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">6. Contact Information</h2>
        <p>If you have any questions regarding this Privacy Policy or our client-side cryptographic architecture, please contact our team at: <a href="mailto:privacy@xicae.org" class="text-celestial-emerald font-mono-tech underline">privacy@xicae.org</a> or visit our <a href="/contact" class="text-celestial-emerald underline">Contact Page</a>.</p>
      </div>
    </div>
  </main>
</Layout>
`;

// 2. Terms of Service
const termsContent = `---
import Layout from '../layouts/Layout.astro';
import Header from '../components/Header.astro';
import '../styles/global.css';

const title = "Terms of Service • Miqat Celestial";
const description = "Terms of Service for Miqat. Understand our terms of use, astronomical calculation standards, and disclaimers for Islamic timekeeping and prayer schedules.";
---

<Layout title={title} description={description} canonicalPath="/terms">
  <Header />

  <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
    <nav class="text-xs text-slate-500 flex items-center gap-2 font-mono-tech">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">Terms of Service</span>
    </nav>

    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/30 p-6 sm:p-10 shadow-xl backdrop-blur-md space-y-6">
      <div class="space-y-2 border-b border-white/15 dark:border-white/10 pb-4">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Terms of Service</h1>
        <p class="text-xs text-slate-500 font-mono-tech">Last Updated: September 2026</p>
      </div>

      <div class="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">1. Agreement to Terms</h2>
        <p>By accessing or using Miqat Celestial (<code>miqat.xicae.dev</code>), you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you must discontinue use of the service.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">2. Astronomical Accuracy & Religious Disclaimer</h2>
        <p>Miqat provides calculated prayer times, Qibla compass bearings, and lunar Hijri calendar dates using high-precision astronomical algorithms (including VSOP87 solar coordinates and standard spherical trigonometry):</p>
        <ul class="list-disc pl-5 space-y-1">
          <li><strong>Astronomical Precision:</strong> Calculations are astronomically accurate within fractions of a minute for standard horizons. However, actual atmospheric refraction, extreme high latitudes, and local topographical elevations may introduce minor variations.</li>
          <li><strong>Local Masjid Authority:</strong> We strongly encourage Muslims to verify and prioritize the adhan and iqamah announcements of their local mosques and regional Hilal sighting committees, particularly for commencement of Ramadan, Eid al-Fitr, and Eid al-Adha.</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">3. Acceptable Use Policy</h2>
        <p>You may use Miqat for personal, educational, religious, and mosque community purposes. You agree not to:</p>
        <ul class="list-disc pl-5 space-y-1">
          <li>Engage in automated scraping or denial-of-service attacks against our edge distribution network.</li>
          <li>Misrepresent modified or inaccurate prayer calculations as official Miqat astronomical output.</li>
          <li>Attempt to circumvent security headers or tamper with client-side code integrity.</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">4. Intellectual Property Rights</h2>
        <p>The visual design, brand assets, celestial solar canvas, and curated algorithmic implementation of Miqat Celestial are protected under international copyright. Pure astronomical constants and mathematical formulations remain open knowledge.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">5. Limitation of Liability</h2>
        <p>Miqat Celestial is provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. Under no circumstances shall Miqat, its developers, or contributors be held liable for any damages resulting from reliance on the service.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">6. Inquiries</h2>
        <p>For questions or concerns regarding our legal terms, reach out via our <a href="/contact" class="text-celestial-emerald underline">Contact Page</a>.</p>
      </div>
    </div>
  </main>
</Layout>
`;

// 3. About Page
const aboutContent = `---
import Layout from '../layouts/Layout.astro';
import Header from '../components/Header.astro';
import '../styles/global.css';

const title = "About Miqat • Astronomical Calculation Engine & Mission";
const description = "Learn about Miqat Celestial: our mission, astronomical ephemeris calculations, regional twilight schedules, and high-precision Islamic astronomy.";
---

<Layout title={title} description={description} canonicalPath="/about">
  <Header />

  <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
    <nav class="text-xs text-slate-500 flex items-center gap-2 font-mono-tech">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">About Us</span>
    </nav>

    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/30 p-6 sm:p-10 shadow-xl backdrop-blur-md space-y-6">
      <div class="space-y-2 border-b border-white/15 dark:border-white/10 pb-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-celestial-emerald/15 border border-celestial-emerald/30 text-celestial-emerald text-xs font-sans font-bold uppercase tracking-wider mb-2">
          Astronomical Precision • Islamic Heritage
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">About Miqat Celestial</h1>
        <p class="text-sm text-slate-600 dark:text-slate-300">The world's most elegant, privacy-first Islamic astronomical calculator and live Hijri ephemeris.</p>
      </div>

      <div class="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">Our Mission</h2>
        <p>In classical Arabic astronomy, <em>Mīqāt</em> (مِيقَات) refers to both a designated spatial point and an appointed, precise boundary of time. Today, modern Muslim communities across the globe need an Islamic utility that is lightning-fast, visually serene, completely free of battery-draining ad trackers, and grounded in rigorous mathematical astronomy.</p>
        <p>Miqat was engineered from the ground up to solve the bloat, sluggishness, and privacy concerns of modern prayer apps by running 100% locally in your web browser.</p>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-2">How We Calculate Prayer Times</h2>
        <p>Miqat computes daily solar transit and twilight boundaries using exact spherical trigonometry based on the Sun's declination and equation of time for your precise coordinates:</p>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-1">
            <h3 class="font-bold text-slate-900 dark:text-white text-sm">🌅 Fajr (Dawn)</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400">Calculated when the center of the Sun is between 15° and 19.5° below the eastern horizon, according to your selected regional juristic method.</p>
          </div>
          <div class="p-4 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-1">
            <h3 class="font-bold text-slate-900 dark:text-white text-sm">☀️ Dhuhr (Midday)</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400">Calculated at solar zenith (true noon) when the Sun reaches its highest meridian altitude, with a standard juristic safety buffer.</p>
          </div>
          <div class="p-4 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-1">
            <h3 class="font-bold text-slate-900 dark:text-white text-sm">🌤️ Asr (Afternoon)</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400">Supports both the Standard shadow ratio (shadow = object height + noon shadow) and the Hanafi juristic ratio (shadow = 2× object height + noon shadow).</p>
          </div>
          <div class="p-4 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-1">
            <h3 class="font-bold text-slate-900 dark:text-white text-sm">🌇 Maghrib (Sunset / Iftar)</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400">Calculated the instant the upper limb of the solar disk completely sinks below the western horizon, incorporating atmospheric refraction.</p>
          </div>
        </div>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-4">Supported Regional Standards</h2>
        <ul class="list-disc pl-5 space-y-1.5">
          <li><strong>Saudi Arabia &amp; Arabian Gulf:</strong> Calibrated for the Kingdom and the Gulf region (Fajr: 18.5°, Isha: 90 mins after Maghrib).</li>
          <li><strong>United Kingdom &amp; Europe:</strong> Standard across Europe, UK, and Far East (Fajr: 18°, Isha: 17°).</li>
          <li><strong>United States &amp; Canada:</strong> Standard for North America (Fajr: 15°, Isha: 15°).</li>
          <li><strong>Pakistan, India &amp; South Asia:</strong> Calibrated for South Asia (Fajr: 18°, Isha: 18°).</li>
          <li><strong>Egypt, Sudan &amp; North Africa:</strong> Standard for North Africa and Levant (Fajr: 19.5°, Isha: 17.5°).</li>
          <li><strong>Türkiye &amp; Central Eurasia:</strong> Calibrated for Turkey and Central Eurasia (Fajr: 18°, Isha: 17°).</li>
        </ul>

        <h2 class="text-xl font-bold text-slate-900 dark:text-white pt-4">Qibla Great-Circle Azimuth</h2>
        <p>The direction of the Holy Kaaba in Makkah al-Mukarramah (21.4225° N, 39.8262° E) is computed using forward geodesic great-circle trigonometry. When used on mobile devices, Miqat integrates with your device's built-in magnetometer compass sensor to provide real-time needle pointing.</p>
      </div>
    </div>
  </main>
</Layout>
`;

// 4. Contact Page
const contactContent = `---
import Layout from '../layouts/Layout.astro';
import Header from '../components/Header.astro';
import '../styles/global.css';

const title = "Contact Us & Mosque Feedback • Miqat Celestial";
const description = "Get in touch with the Miqat team. Submit mosque timetable corrections, report technical bugs, or propose community feature requests.";
---

<Layout title={title} description={description} canonicalPath="/contact">
  <Header />

  <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
    <nav class="text-xs text-slate-500 flex items-center gap-2 font-mono-tech">
      <a href="/" class="hover:text-celestial-emerald">Miqat</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-white font-bold">Contact Us</span>
    </nav>

    <div class="rounded-3xl border border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/30 p-6 sm:p-10 shadow-xl backdrop-blur-md space-y-6">
      <div class="space-y-2 border-b border-white/15 dark:border-white/10 pb-4">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Contact & Feedback</h1>
        <p class="text-sm text-slate-600 dark:text-slate-300">We welcome inquiries, mosque calculation corrections, and community collaborations.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div class="p-6 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-3">
          <span class="text-2xl">🕌</span>
          <h3 class="font-bold text-slate-900 dark:text-white text-base">Mosque Timetable Corrections</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            If your local mosque or regional Islamic council uses a specific custom offset or high-latitude rule (e.g. Seventh of the Night, Angle-based, or Middle of the Night), please notify us so we can verify and include your city's exact schedule.
          </p>
          <p class="text-xs font-mono-tech text-celestial-emerald font-bold">masjid@miqat.xicae.dev</p>
        </div>

        <div class="p-6 rounded-2xl bg-white/40 dark:bg-white/[0.04] border border-white/10 space-y-3">
          <span class="text-2xl">⚡</span>
          <h3 class="font-bold text-slate-900 dark:text-white text-base">Technical Inquiries & Bugs</h3>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Found an issue with compass calibration, offline Service Worker caching, or timezone boundaries? Our engineering team reviews all technical reports promptly.
          </p>
          <p class="text-xs font-mono-tech text-celestial-emerald font-bold">support@xicae.org</p>
        </div>
      </div>

      <div class="rounded-2xl bg-celestial-emerald/10 border border-celestial-emerald/20 p-6 space-y-3">
        <h3 class="font-bold text-slate-900 dark:text-white text-base">General Direct Inquiries</h3>
        <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          For general correspondence, press inquiries, or open-source Islamic astronomy research, reach our lead maintainer directly at:
        </p>
        <p class="text-sm font-mono-tech font-bold text-celestial-emerald">
          📧 salam@miqat.xicae.dev
        </p>
        <p class="text-xs text-slate-500">Response time is typically within 24–48 hours.</p>
      </div>
    </div>
  </main>
</Layout>
`;

// 5. Footer Component
const footerContent = `---
---

<footer class="mt-auto w-full border-t border-white/15 dark:border-white/10 bg-white/40 dark:bg-[#060911]/80 backdrop-blur-xl relative z-20 pb-24 sm:pb-8 pt-10 text-slate-600 dark:text-slate-400 text-xs font-sans">
  <div class="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
    
    <!-- Top Row: Brand & Mission -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
      
      <div class="space-y-3 md:col-span-1">
        <div class="flex items-center gap-2">
          <span class="text-xl">🌙</span>
          <span class="text-base font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">Miqat</span>
        </div>
        <p class="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Minimalist, high-precision Islamic astronomy. Accurate prayer times, GPS Qibla compass, and verified Hijri lunar calendar.
        </p>
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-celestial-emerald/10 border border-celestial-emerald/25 text-[10px] font-mono-tech text-celestial-emerald font-bold">
          <span class="w-1.5 h-1.5 rounded-full bg-celestial-emerald animate-pulse"></span>
          <span>Zero Server Tracking</span>
        </div>
      </div>

      <!-- Column 2: Core Utilities -->
      <div class="space-y-2.5">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono-tech">Features</h4>
        <ul class="space-y-1.5 text-xs">
          <li><a href="/prayer-times" class="hover:text-celestial-emerald transition-colors">Daily Prayer Times</a></li>
          <li><a href="/qibla-finder" class="hover:text-celestial-emerald transition-colors">GPS Qibla Finder</a></li>
          <li><a href="/hijri-calendar" class="hover:text-celestial-emerald transition-colors">Hijri Calendar 1448</a></li>
          <li><a href="/islamic-date-today" class="hover:text-celestial-emerald transition-colors">Today Islamic Date</a></li>
          <li><a href="/islamic-date-converter" class="hover:text-celestial-emerald transition-colors">Hijri Date Converter</a></li>
          <li><a href="/ramadan-2027" class="hover:text-celestial-emerald transition-colors">Ramadan 2027 Timetable</a></li>
          <li><a href="/moon-sighting" class="hover:text-celestial-emerald transition-colors">Moon Sighting Hilal</a></li>
        </ul>
      </div>

      <!-- Column 3: Major World Cities -->
      <div class="space-y-2.5">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono-tech">Major Cities</h4>
        <ul class="space-y-1.5 text-xs grid grid-cols-2 gap-x-2">
          <li><a href="/prayer-times/mecca" class="hover:text-celestial-emerald transition-colors">Mecca</a></li>
          <li><a href="/prayer-times/medina" class="hover:text-celestial-emerald transition-colors">Medina</a></li>
          <li><a href="/prayer-times/london" class="hover:text-celestial-emerald transition-colors">London</a></li>
          <li><a href="/prayer-times/dubai" class="hover:text-celestial-emerald transition-colors">Dubai</a></li>
          <li><a href="/prayer-times/jakarta" class="hover:text-celestial-emerald transition-colors">Jakarta</a></li>
          <li><a href="/prayer-times/istanbul" class="hover:text-celestial-emerald transition-colors">Istanbul</a></li>
          <li><a href="/prayer-times/karachi" class="hover:text-celestial-emerald transition-colors">Karachi</a></li>
          <li><a href="/prayer-times/delhi" class="hover:text-celestial-emerald transition-colors">Delhi</a></li>
          <li><a href="/prayer-times/cairo" class="hover:text-celestial-emerald transition-colors">Cairo</a></li>
          <li><a href="/prayer-times/new-york" class="hover:text-celestial-emerald transition-colors">New York</a></li>
        </ul>
      </div>

      <!-- Column 4: Legal & Compliance -->
      <div class="space-y-2.5">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono-tech">Legal & Support</h4>
        <ul class="space-y-1.5 text-xs">
          <li><a href="/privacy" class="hover:text-celestial-emerald transition-colors">Privacy Policy</a></li>
          <li><a href="/terms" class="hover:text-celestial-emerald transition-colors">Terms of Service</a></li>
          <li><a href="/about" class="hover:text-celestial-emerald transition-colors">About Miqat</a></li>
          <li><a href="/contact" class="hover:text-celestial-emerald transition-colors">Contact & Feedback</a></li>
        </ul>
        <div class="pt-2">
          <p class="text-[11px] text-slate-500">Official domain: <span class="font-mono-tech font-semibold text-slate-700 dark:text-slate-300">miqat.xicae.dev</span></p>
        </div>
      </div>

    </div>

    <!-- Bottom Line -->
    <div class="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
      <p>© 2026 Miqat Celestial. Built with pure astronomical algorithms. All rights reserved.</p>
      <div class="flex items-center gap-4">
        <a href="/privacy" class="hover:underline">Privacy</a>
        <span>•</span>
        <a href="/terms" class="hover:underline">Terms</a>
        <span>•</span>
        <a href="/about" class="hover:underline">Methodology</a>
        <span>•</span>
        <a href="/contact" class="hover:underline">Contact</a>
      </div>
    </div>

  </div>
</footer>
`;

// Write all files
fs.writeFileSync('src/pages/privacy.astro', privacyContent, 'utf-8');
fs.writeFileSync('src/pages/terms.astro', termsContent, 'utf-8');
fs.writeFileSync('src/pages/about.astro', aboutContent, 'utf-8');
fs.writeFileSync('src/pages/contact.astro', contactContent, 'utf-8');
fs.writeFileSync('src/components/Footer.astro', footerContent, 'utf-8');

console.log('Successfully created all compliance pages and Footer component!');
