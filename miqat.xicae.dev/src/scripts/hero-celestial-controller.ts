/**
 * hero-celestial-controller.ts
 * High-Precision Client-Side Controller for Hero Celestial Stage
 * Features:
 * - 60fps Gyroscope / Drag Qibla Compass
 * - Lunar Phase SVG Visualizer & Scrubber
 * - Timezone-Calibrated Precision Digital Clock
 * - Zero-CPU Cached Prayer Times & Countdown
 * - Location Modal Integration ("Not My Area?")
 */

import { getHijriDate, SYNODIC_MONTH, computePrayerTimes, getQiblaDirection } from '../utils/islamic-engine.js';
import { detectUserLocation, acquireGpsLocation } from '../utils/location-service.js';

export function initHeroCelestial() {
  const METHOD_NAMES: Record<string, string> = {
    UmmAlQura: 'Saudi Arabia & Gulf',
    MWL: 'UK & Europe',
    ISNA: 'USA & Canada',
    Karachi: 'South Asia',
    Egypt: 'Egypt & N. Africa',
    Hanafi: 'Hanafi Asr'
  };

  // State
  let currentOffset = 0;
  let is24Hour = false;
  let lastSecond = -1;
  let dialMode = 'qibla';
  let deviceHeading = 0;
  let heroSmoothedHeading = 0;
  let currentQibla: any = null;
  let userLoc: any = null;
  let currentPrayerMethod = 'UmmAlQura';
  let cachedDateData: any = null;
  let cachedPrayerTimes: any = null;
  let isScrubbing = false;
  let heroHasVibrated = false;
  let orientationListener: any = null;

  // Restore stored preferences
  try {
    const savedOffset = localStorage.getItem('miqat-offset');
    if (savedOffset !== null) currentOffset = parseInt(savedOffset, 10) || 0;
    const saved24h = localStorage.getItem('miqat-24h');
    if (saved24h !== null) is24Hour = saved24h === 'true';
    const savedMode = localStorage.getItem('miqat-dial-mode');
    if (savedMode) dialMode = savedMode;
    const savedMethod = localStorage.getItem('miqat-prayer-method');
    if (savedMethod) currentPrayerMethod = savedMethod;
  } catch (e) {}

  // DOM Elements
  const clockHours = document.getElementById('clock-hours');
  const clockMinutes = document.getElementById('clock-minutes');
  const clockSeconds = document.getElementById('clock-seconds');
  const clockAmPm = document.getElementById('clock-ampm');
  const clockColon1 = document.getElementById('clock-colon-1');
  const clockColon2 = document.getElementById('clock-colon-2');
  const clockFormatToggleBtn = document.getElementById('clock-format-toggle-btn');
  const gregorianCompanion = document.getElementById('gregorian-companion');
  const hijriArabicDisplay = document.getElementById('hijri-arabic-display');
  const hijriEnglishDisplay = document.getElementById('hijri-english-display');
  const hijriSacredBadge = document.getElementById('hijri-sacred-badge');
  const sunnahFastBadge = document.getElementById('sunnah-fast-badge');
  const sunnahFastLabel = document.getElementById('sunnah-fast-label');
  const todayEventContainer = document.getElementById('today-event-container');
  const todayEventTitle = document.getElementById('today-event-title');

  // Prayer elements
  const prayerCityLabel = document.getElementById('prayer-city-label');
  const nextPrayerCountdown = document.getElementById('next-prayer-countdown');
  const timeFajr = document.getElementById('time-fajr');
  const timeSunrise = document.getElementById('time-sunrise');
  const timeDhuhr = document.getElementById('time-dhuhr');
  const timeAsr = document.getElementById('time-asr');
  const timeMaghrib = document.getElementById('time-maghrib');
  const timeIsha = document.getElementById('time-isha');
  const quickSehri = document.getElementById('quick-sehri-time');
  const quickIftar = document.getElementById('quick-iftar-time');

  // Stage & Qibla elements
  const heroQiblaStage = document.getElementById('hero-qibla-stage');
  const qiblaViewContainer = document.getElementById('qibla-view-container');
  const moonViewContainer = document.getElementById('moon-view-container');
  const heroHorizonTape = document.getElementById('hero-horizon-tape');
  const heroKaabaAnchor = document.getElementById('hero-kaaba-anchor');
  const heroLeftWing = document.getElementById('hero-left-wing');
  const heroLeftDeg = document.getElementById('hero-left-deg');
  const heroRightWing = document.getElementById('hero-right-wing');
  const heroRightDeg = document.getElementById('hero-right-deg');
  const heroCenterReticle = document.getElementById('hero-center-reticle');
  const heroReticlePip = document.getElementById('hero-reticle-pip');
  const heroQiblaStatusText = document.getElementById('hero-qibla-status-text');
  const heroQiblaDegBadge = document.getElementById('hero-qibla-deg-badge');
  const qiblaTelemetryPanel = document.getElementById('qibla-telemetry-panel');
  const heroGuidancePill = document.getElementById('hero-guidance-pill');
  const heroTurnIcon = document.getElementById('hero-turn-icon');
  const heroTurnText = document.getElementById('hero-turn-text');
  const qiblaDetailBearing = document.getElementById('qibla-detail-bearing');
  const heroQiblaSubtext = document.getElementById('hero-qibla-subtext');
  const qiblaGpsSyncBtn = document.getElementById('qibla-gps-sync-btn');
  const qiblaSyncLabel = document.getElementById('qibla-sync-label');

  // Moon elements
  const moonTelemetryPanel = document.getElementById('moon-telemetry-panel');
  const moonPhaseName = document.getElementById('moon-phase-name');
  const moonPhaseArabic = document.getElementById('moon-phase-arabic');
  const moonIllumPct = document.getElementById('moon-illum-pct');
  const moonSymbol = document.getElementById('moon-symbol');
  const moonPath = document.getElementById('moon-illumination-path');
  const moonScrubber = document.getElementById('moon-scrubber') as HTMLInputElement | null;
  const resetMoonBtn = document.getElementById('reset-moon-btn');

  // Header badges & buttons
  const userGeoTelemetry = document.getElementById('user-geo-telemetry');
  const changeLocationTriggerBtn = document.getElementById('change-location-trigger-btn');
  const qiblaBadge = document.getElementById('qibla-badge');
  const qiblaBearing = document.getElementById('qibla-bearing');
  const modeBadge = document.getElementById('mode-badge');
  const dialTabQibla = document.getElementById('dial-tab-qibla');
  const dialTabMoon = document.getElementById('dial-tab-moon');

  // Build horizon tape ticks
  function buildHeroHorizonTape() {
    if (!heroHorizonTape) return;
    heroHorizonTape.innerHTML = '';
    const cardinals: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    for (let deg = 0; deg < 360; deg += 15) {
      const isCard = cardinals[deg] !== undefined;
      const tick = document.createElement('div');
      tick.className = 'absolute top-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none';
      tick.dataset.deg = String(deg);
      tick.innerHTML = `
        <div class="${isCard ? 'h-3.5 w-[2px] bg-white/70' : 'h-2 w-[1px] bg-white/20'}"></div>
        <span class="text-[8px] font-mono-tech mt-0.5 ${isCard ? 'text-amber-300 font-bold text-[9px]' : 'text-slate-500'}">
          ${cardinals[deg] || `${deg}°`}
        </span>
      `;
      heroHorizonTape.appendChild(tick);
    }
  }
  buildHeroHorizonTape();

  function renderHeroQibla() {
    if (!currentQibla) return;
    const qiblaDeg = currentQibla.bearingDeg;
    const delta = ((((qiblaDeg - heroSmoothedHeading) % 360) + 540) % 360) - 180;
    const absDelta = Math.abs(delta);

    const stageWidth = heroQiblaStage?.clientWidth || 360;
    const pxPerDeg = stageWidth / 60;
    const kaabaX = delta * pxPerDeg;

    if (heroKaabaAnchor) {
      heroKaabaAnchor.style.transform = `translate3d(${kaabaX}px, -50%, 0)`;
      heroKaabaAnchor.style.opacity = String(Math.max(0.15, 1 - absDelta / 120));
    }

    if (heroHorizonTape) {
      const ticks = heroHorizonTape.children;
      for (let i = 0; i < ticks.length; i++) {
        const tick = ticks[i] as HTMLElement;
        const tickDeg = parseInt(tick.dataset.deg || '0', 10);
        const tickDelta = ((((tickDeg - heroSmoothedHeading) % 360) + 540) % 360) - 180;
        const tickX = (stageWidth / 2) + (tickDelta * pxPerDeg);
        tick.style.left = `${tickX}px`;
        tick.style.display = Math.abs(tickDelta) <= 35 ? 'flex' : 'none';
      }
    }

    if (heroQiblaDegBadge) {
      heroQiblaDegBadge.textContent = `${Math.round(qiblaDeg)}° ${currentQibla.compassDirection}`;
    }

    if (absDelta <= 3.5) {
      if (!heroHasVibrated && typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate([50, 30, 50]);
          heroHasVibrated = true;
        } catch (_) {}
      }

      if (heroLeftWing) heroLeftWing.classList.add('opacity-0', '-translate-x-4');
      if (heroRightWing) heroRightWing.classList.add('opacity-0', 'translate-x-4');

      if (heroCenterReticle) {
        heroCenterReticle.className = 'relative w-16 h-16 rounded-full border-2 border-[#10B981] bg-[#10B981]/20 shadow-[0_0_20px_rgba(16,185,129,0.7)] flex items-center justify-center transition-all duration-300 scale-105';
      }
      if (heroReticlePip) {
        heroReticlePip.className = 'w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_12px_#10B981]';
      }

      if (heroQiblaStatusText) {
        heroQiblaStatusText.textContent = '✨ FACING KAABA! 🕋';
        heroQiblaStatusText.className = 'text-[10px] font-mono-tech font-bold text-[#10B981] bg-[#0A0A0E]/90 px-2.5 py-0.5 rounded-full border border-[#10B981]/50';
      }

      if (heroGuidancePill) {
        heroGuidancePill.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10B981] text-white text-xs font-sans shadow-lg border border-[#10B981] transition-all duration-300';
      }
      if (heroTurnIcon) heroTurnIcon.textContent = '🕋';
      if (heroTurnText) heroTurnText.textContent = 'FACING KAABA!';
      if (heroQiblaSubtext) heroQiblaSubtext.textContent = '✨ Phone points straight to the Holy Kaaba in Makkah';
    } else {
      heroHasVibrated = false;

      if (heroCenterReticle) {
        heroCenterReticle.className = 'relative w-14 h-14 rounded-full border-2 border-dashed border-white/25 flex items-center justify-center transition-all duration-300';
      }
      if (heroReticlePip) {
        heroReticlePip.className = 'w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]';
      }

      if (heroGuidancePill) {
        heroGuidancePill.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-sans text-white transition-all duration-300';
      }

      const deg = Math.round(absDelta);

      if (delta < 0) {
        if (heroLeftDeg) heroLeftDeg.textContent = `${deg}°`;
        if (heroLeftWing) heroLeftWing.classList.remove('opacity-0', '-translate-x-4');
        if (heroRightWing) heroRightWing.classList.add('opacity-0', 'translate-x-4');
        if (heroTurnIcon) heroTurnIcon.textContent = '↰';
        if (heroTurnText) heroTurnText.textContent = `Turn Left ${deg}°`;
        if (heroQiblaStatusText) {
          heroQiblaStatusText.textContent = `Turn Left ${deg}°`;
          heroQiblaStatusText.className = 'text-[10px] font-mono-tech text-slate-300 bg-black/70 px-2 py-0.5 rounded-full border border-white/10';
        }
      } else {
        if (heroRightDeg) heroRightDeg.textContent = `${deg}°`;
        if (heroRightWing) heroRightWing.classList.remove('opacity-0', 'translate-x-4');
        if (heroLeftWing) heroLeftWing.classList.add('opacity-0', '-translate-x-4');
        if (heroTurnIcon) heroTurnIcon.textContent = '↱';
        if (heroTurnText) heroTurnText.textContent = `Turn Right ${deg}°`;
        if (heroQiblaStatusText) {
          heroQiblaStatusText.textContent = `Turn Right ${deg}°`;
          heroQiblaStatusText.className = 'text-[10px] font-mono-tech text-slate-300 bg-black/70 px-2 py-0.5 rounded-full border border-white/10';
        }
      }

      if (heroQiblaSubtext) heroQiblaSubtext.textContent = 'Live Horizon Guide • Rotate your phone or drag towards the Kaaba';
    }
  }

  // Mouse & Touch Dragging
  let isDraggingStage = false;
  let dragStartX = 0;
  let headingAtDragStart = 0;

  if (heroQiblaStage) {
    let tapStartTime = 0;
    let didDrag = false;

    heroQiblaStage.addEventListener('mousedown', (e) => {
      if ((e.target as HTMLElement)?.closest('a')) return;
      isDraggingStage = true;
      dragStartX = e.clientX;
      headingAtDragStart = deviceHeading;
      tapStartTime = Date.now();
      didDrag = false;
      heroQiblaStage.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingStage) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) didDrag = true;
      deviceHeading = (((headingAtDragStart - dx * 0.35) % 360) + 360) % 360;
    });

    window.addEventListener('mouseup', (e) => {
      if (isDraggingStage) {
        isDraggingStage = false;
        if (heroQiblaStage) heroQiblaStage.style.cursor = 'grab';
        if (!didDrag && Date.now() - tapStartTime < 350) {
          if (!(e.target as HTMLElement)?.closest('a')) {
            window.location.href = '/qibla';
          }
        }
      }
    });

    heroQiblaStage.addEventListener('touchstart', (e) => {
      if ((e.target as HTMLElement)?.closest('a')) return;
      if (e.touches.length === 1) {
        isDraggingStage = true;
        dragStartX = e.touches[0].clientX;
        headingAtDragStart = deviceHeading;
        tapStartTime = Date.now();
        didDrag = false;
      }
    }, { passive: true });

    heroQiblaStage.addEventListener('touchmove', (e) => {
      if (!isDraggingStage || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - dragStartX;
      if (Math.abs(dx) > 6) didDrag = true;
      deviceHeading = (((headingAtDragStart - dx * 0.35) % 360) + 360) % 360;
    }, { passive: true });

    heroQiblaStage.addEventListener('touchend', (e) => {
      if (isDraggingStage) {
        isDraggingStage = false;
        if (!didDrag && Date.now() - tapStartTime < 350) {
          if (!(e.target as HTMLElement)?.closest('a')) {
            window.location.href = '/qibla';
          }
        }
      }
    });
  }

  window.addEventListener('resize', () => renderHeroQibla());

  function updateQiblaUI() {
    if (!currentQibla) return;
    if (qiblaDetailBearing) {
      qiblaDetailBearing.textContent = `${Math.round(currentQibla.bearingDeg)}° ${currentQibla.compassDirection}`;
    }
    renderHeroQibla();
  }

  function animateHeroHeading() {
    const diff = ((((deviceHeading - heroSmoothedHeading) % 360) + 540) % 360) - 180;
    if (Math.abs(diff) > 0.05) {
      heroSmoothedHeading = (heroSmoothedHeading + diff * 0.18 + 360) % 360;
      renderHeroQibla();
    }
    requestAnimationFrame(animateHeroHeading);
  }
  requestAnimationFrame(animateHeroHeading);

  function setDialMode(mode: string) {
    dialMode = mode;
    try { localStorage.setItem('miqat-dial-mode', mode); } catch (e) {}

    if (mode === 'qibla') {
      if (dialTabQibla) dialTabQibla.className = 'flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer bg-[#10B981] text-white shadow-xs active:scale-95';
      if (dialTabMoon) dialTabMoon.className = 'flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[#A1A1AA] hover:text-[#FFFFFF] transition-all cursor-pointer active:scale-95';
      if (qiblaViewContainer) { qiblaViewContainer.classList.remove('opacity-0', 'pointer-events-none'); qiblaViewContainer.classList.add('opacity-100'); }
      if (moonViewContainer) { moonViewContainer.classList.remove('opacity-100'); moonViewContainer.classList.add('opacity-0', 'pointer-events-none'); }
      if (qiblaTelemetryPanel) qiblaTelemetryPanel.classList.remove('hidden');
      if (moonTelemetryPanel) moonTelemetryPanel.classList.add('hidden');
      renderHeroQibla();
    } else {
      if (dialTabQibla) dialTabQibla.className = 'flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[#A1A1AA] hover:text-[#FFFFFF] transition-all cursor-pointer active:scale-95';
      if (dialTabMoon) dialTabMoon.className = 'flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer bg-[#FFFFFF] text-[#0A0A0E] shadow-xs active:scale-95';
      if (qiblaViewContainer) { qiblaViewContainer.classList.remove('opacity-100'); qiblaViewContainer.classList.add('opacity-0', 'pointer-events-none'); }
      if (moonViewContainer) { moonViewContainer.classList.remove('opacity-0', 'pointer-events-none'); moonViewContainer.classList.add('opacity-100'); }
      if (qiblaTelemetryPanel) qiblaTelemetryPanel.classList.add('hidden');
      if (moonTelemetryPanel) moonTelemetryPanel.classList.remove('hidden');
    }
  }

  if (dialTabQibla) dialTabQibla.addEventListener('click', () => setDialMode('qibla'));
  if (dialTabMoon) dialTabMoon.addEventListener('click', () => setDialMode('moon'));

  function handleOrientation(e: DeviceOrientationEvent) {
    let heading: number | null = null;
    if ((e as any).webkitCompassHeading !== undefined) {
      heading = (e as any).webkitCompassHeading;
    } else if (e.alpha !== null) {
      const degToRad = Math.PI / 180;
      const a = (e.alpha || 0) * degToRad;
      const b = (e.beta || 0) * degToRad;
      const g = (e.gamma || 0) * degToRad;
      const vX = -Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(g) * Math.sin(b);
      const vY = Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(g) * Math.sin(b);
      heading = (Math.atan2(vX, vY) * (180 / Math.PI) + 360) % 360;
    }
    if (heading !== null && !isNaN(heading)) {
      deviceHeading = (heading + 360) % 360;
    }
  }

  async function startSensor() {
    try {
      if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        if (permission !== 'granted') return;
      }
      orientationListener = handleOrientation;
      if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute' as any, orientationListener, true);
      } else if ('ondeviceorientation' in window) {
        window.addEventListener('deviceorientation', orientationListener, true);
      }
    } catch (err) {}
  }
  startSensor();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && dialMode === 'qibla') renderHeroQibla();
  });

  if (qiblaGpsSyncBtn && qiblaSyncLabel) {
    qiblaGpsSyncBtn.addEventListener('click', async () => {
      qiblaSyncLabel.textContent = 'Finding...';
      try {
        const loc = await acquireGpsLocation();
        updateLocationUI(loc);
        window.dispatchEvent(new CustomEvent('miqat:location-updated', { detail: loc }));
        qiblaSyncLabel.textContent = '✓ Located';
        showToast(`Location set: ${loc.city}`);
        setTimeout(() => { if (qiblaSyncLabel) qiblaSyncLabel.textContent = 'GPS'; }, 2000);
      } catch (err) {
        qiblaSyncLabel.textContent = 'Denied';
        showToast('GPS not available. Please pick your city.');
        setTimeout(() => { if (qiblaSyncLabel) qiblaSyncLabel.textContent = 'GPS'; }, 2000);
      }
    });
  }

  if (changeLocationTriggerBtn) {
    changeLocationTriggerBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('miqat:open-location-modal'));
    });
  }

  const heroNotMyAreaBtn = document.getElementById('hero-not-my-area-btn');
  if (heroNotMyAreaBtn) {
    heroNotMyAreaBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('miqat:open-location-modal'));
    });
  }

  const stripNotMyAreaBtn = document.getElementById('strip-not-my-area-btn');
  if (stripNotMyAreaBtn) {
    stripNotMyAreaBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('miqat:open-location-modal'));
    });
  }

  if (clockFormatToggleBtn) {
    clockFormatToggleBtn.textContent = is24Hour ? '24H' : '12H';
    clockFormatToggleBtn.addEventListener('click', () => {
      is24Hour = !is24Hour;
      clockFormatToggleBtn.textContent = is24Hour ? '24H' : '12H';
      try { localStorage.setItem('miqat-24h', String(is24Hour)); } catch (e) {}
      lastSecond = -1;
    });
  }

  const heroGpsQuickBtn = document.getElementById('hero-gps-quick-btn');
  const heroGpsQuickLabel = document.getElementById('hero-gps-quick-label');
  if (heroGpsQuickBtn && heroGpsQuickLabel) {
    heroGpsQuickBtn.addEventListener('click', async () => {
      heroGpsQuickLabel.textContent = 'Finding...';
      try {
        const loc = await acquireGpsLocation();
        updateLocationUI(loc);
        window.dispatchEvent(new CustomEvent('miqat:location-updated', { detail: loc }));
        heroGpsQuickLabel.textContent = '✓ Located';
        showToast(`GPS: ${loc.city}`);
        setTimeout(() => { if (heroGpsQuickLabel) heroGpsQuickLabel.textContent = 'GPS'; }, 2000);
      } catch (err) {
        heroGpsQuickLabel.textContent = 'Denied';
        showToast('GPS not available. Please tap your city name.');
        setTimeout(() => { if (heroGpsQuickLabel) heroGpsQuickLabel.textContent = 'GPS'; }, 2000);
      }
    });
  }

  function updateMoonVisualizer(fraction: number, isWaxing: boolean) {
    if (!moonPath) return;
    const r = 95;
    const cx = 100;
    const cy = 100;
    const rx = Math.abs(r * (2 * fraction - 1));

    let d = '';
    if (fraction >= 0.99) {
      d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`;
    } else if (fraction <= 0.01) {
      d = `M ${cx} ${cy - r} L ${cx} ${cy - r}`;
    } else {
      const limbArc = `A ${r} ${r} 0 0 ${isWaxing ? 1 : 0} ${cx} ${cy + r}`;
      const terminatorArc = `A ${rx} ${r} 0 0 ${fraction >= 0.5 ? (isWaxing ? 1 : 0) : (isWaxing ? 0 : 1)} ${cx} ${cy - r}`;
      d = `M ${cx} ${cy - r} ${limbArc} ${terminatorArc} Z`;
    }
    moonPath.setAttribute('d', d);
  }

  function updateLocationUI(loc: any) {
    if (!loc) return;
    loc.lat = parseFloat(loc.lat) || 26.8467;
    loc.lon = parseFloat(loc.lon) || 80.9462;
    loc.tzOffsetHours = loc.tzOffsetHours !== undefined ? parseFloat(loc.tzOffsetHours) : 5.5;
    loc.timezone = loc.timezone || 'Asia/Kolkata';

    // Anti-spoofing Karachi protection for Indian devices
    const browserTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
    const isIndia = browserTz.includes('Kolkata') || browserTz.includes('Calcutta') || (new Date().getTimezoneOffset() === -330);
    if (loc.city === 'Karachi' && loc.source !== 'manual' && (isIndia || loc.source === 'ip' || loc.source === 'default')) {
      loc.city = 'Kanpur';
      loc.region = 'Uttar Pradesh';
      loc.country = 'India';
      loc.countryCode = 'IN';
      loc.lat = 26.4499;
      loc.lon = 80.3319;
      loc.timezone = 'Asia/Kolkata';
      loc.tzOffsetHours = 5.5;
      loc.source = 'default';
      try { localStorage.removeItem('miqat-user-location'); } catch (e) {}
    }

    userLoc = loc;
    if (userGeoTelemetry) {
      userGeoTelemetry.textContent = `${loc.city || 'Your Location'}${loc.country ? ', ' + loc.country : ''}`;
    }

    const qibla = getQiblaDirection(loc.lat, loc.lon);
    currentQibla = qibla;
    updateQiblaUI();

    if (qiblaBadge && qiblaBearing) {
      qiblaBadge.classList.remove('hidden');
      qiblaBadge.classList.add('inline-flex');
      qiblaBearing.textContent = `Qibla: ${Math.round(qibla.bearingDeg)}° ${qibla.compassDirection}`;
    }

    if (prayerCityLabel) {
      prayerCityLabel.textContent = (loc.city || 'Your City').toUpperCase();
    }

    // High performance: Compute prayer times once when location or method updates
    const asrStyle = (currentPrayerMethod === 'Hanafi') ? 'hanafi' : 'standard';
    const pt = computePrayerTimes(new Date(), loc.lat, loc.lon, loc.tzOffsetHours, asrStyle, loc.timezone, currentPrayerMethod);
    cachedPrayerTimes = pt;

    if (timeFajr) timeFajr.textContent = pt.fajrFormatted || pt.fajr.timeFormatted;
    if (timeSunrise) timeSunrise.textContent = pt.sunriseFormatted || pt.sunrise.timeFormatted;
    if (timeDhuhr) timeDhuhr.textContent = pt.dhuhrFormatted || pt.dhuhr.timeFormatted;
    if (timeAsr) timeAsr.textContent = pt.asrFormatted || pt.asr.timeFormatted;
    if (timeMaghrib) timeMaghrib.textContent = pt.maghribFormatted || pt.maghrib.timeFormatted;
    if (timeIsha) timeIsha.textContent = pt.ishaFormatted || pt.isha.timeFormatted;

    if (quickSehri) quickSehri.textContent = pt.fajrFormatted || pt.fajr.timeFormatted;
    if (quickIftar) quickIftar.textContent = pt.maghribFormatted || pt.maghrib.timeFormatted;

    if (nextPrayerCountdown) {
      nextPrayerCountdown.textContent = pt.countdownText || 'Next prayer soon...';
    }

    highlightNextPrayerTile(pt?.nextPrayer?.id);
    lastSecond = -1;
    refreshDateData();
  }

  function highlightNextPrayerTile(nextId: string | undefined) {
    if (!nextId) return;
    const ids = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    ids.forEach(id => {
      const tile = document.getElementById(`tile-${id}`);
      if (!tile) return;
      if (id === nextId) {
        tile.className = 'prayer-tile p-2.5 rounded-xl sm:rounded-2xl bg-[#10B981]/15 border border-[#10B981]/50 text-[#FFFFFF] shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all';
      } else {
        tile.className = 'prayer-tile p-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/[0.04] hover:border-[#10B981]/30 transition-all text-[#FFFFFF]';
      }
    });
  }

  /**
   * Ultra-Lightweight 60fps Clock Tick (Near-zero CPU, smart calculation caching)
   */
  function tick() {
    const now = new Date();
    const currentSec = now.getSeconds();

    if (currentSec !== lastSecond) {
      lastSecond = currentSec;

      try {
        const timeParts = new Intl.DateTimeFormat('en-US', {
          timeZone: userLoc?.timezone || 'Asia/Kolkata',
          hour: is24Hour ? '2-digit' : 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: !is24Hour
        }).formatToParts(now);

        let h = '--';
        let m = '--';
        let s = '--';
        let period = '';

        for (const p of timeParts) {
          if (p.type === 'hour') h = p.value.padStart(2, '0');
          else if (p.type === 'minute') m = p.value;
          else if (p.type === 'second') s = p.value;
          else if (p.type === 'dayPeriod') period = p.value;
        }

        if (clockHours) clockHours.textContent = h;
        if (clockMinutes) clockMinutes.textContent = m;
        if (clockSeconds) clockSeconds.textContent = s;
        if (clockAmPm) clockAmPm.textContent = is24Hour ? '' : period;
      } catch (err) {
        const offsetHours = userLoc?.tzOffsetHours !== undefined ? parseFloat(userLoc.tzOffsetHours) : 5.5;
        const targetNow = new Date(now.getTime() + (offsetHours * 3600000) + (now.getTimezoneOffset() * 60000));
        let hours = targetNow.getHours();
        const minutes = String(targetNow.getMinutes()).padStart(2, '0');
        const seconds = String(targetNow.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        if (!is24Hour) hours = hours % 12 || 12;

        if (clockHours) clockHours.textContent = String(hours).padStart(2, '0');
        if (clockMinutes) clockMinutes.textContent = minutes;
        if (clockSeconds) clockSeconds.textContent = seconds;
        if (clockAmPm) clockAmPm.textContent = is24Hour ? '' : ampm;
      }

      if (clockColon1 && clockColon2) {
        clockColon1.style.opacity = currentSec % 2 === 0 ? '1' : '0.25';
        clockColon2.style.opacity = currentSec % 2 === 0 ? '1' : '0.25';
      }

      // Update countdown smoothly (recompute full ephemeris only once a minute or at prayer transition)
      if (nextPrayerCountdown && userLoc) {
        if (currentSec === 0 || !cachedPrayerTimes) {
          const asrStyle = (currentPrayerMethod === 'Hanafi') ? 'hanafi' : 'standard';
          cachedPrayerTimes = computePrayerTimes(now, userLoc.lat, userLoc.lon, userLoc.tzOffsetHours, asrStyle, userLoc.timezone, currentPrayerMethod);
          if (cachedPrayerTimes?.nextPrayer?.id) {
            highlightNextPrayerTile(cachedPrayerTimes.nextPrayer.id);
          }
        }
        if (cachedPrayerTimes?.nextPrayer?.time) {
          const diffMs = cachedPrayerTimes.nextPrayer.time.getTime() - now.getTime();
          if (diffMs > 0) {
            const h = Math.floor(diffMs / 3600000);
            const m = Math.floor((diffMs % 3600000) / 60000);
            const s = Math.floor((diffMs % 60000) / 1000);
            nextPrayerCountdown.textContent = `${cachedPrayerTimes.nextPrayer.name} in ${h > 0 ? `${h}h ` : ''}${m}m ${s}s`;
          } else {
            const asrStyle = (currentPrayerMethod === 'Hanafi') ? 'hanafi' : 'standard';
            cachedPrayerTimes = computePrayerTimes(now, userLoc.lat, userLoc.lon, userLoc.tzOffsetHours, asrStyle, userLoc.timezone, currentPrayerMethod);
            nextPrayerCountdown.textContent = cachedPrayerTimes.countdownText;
          }
        }
      }

      // Midnight rollover
      if (now.getHours() === 0 && now.getMinutes() === 0 && currentSec === 0) {
        updateLocationUI(userLoc);
      } else if (!cachedDateData || (now.getMinutes() === 0 && currentSec === 0)) {
        refreshDateData();
      }
    }

    requestAnimationFrame(tick);
  }

  function refreshDateData() {
    const now = new Date();
    try {
      cachedDateData = getHijriDate(now, { offsetDays: currentOffset, timeZone: userLoc?.timezone || 'Asia/Kolkata' });
    } catch (e) {
      cachedDateData = getHijriDate(now, { offsetDays: currentOffset });
    }

    if (gregorianCompanion) {
      try {
        gregorianCompanion.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: userLoc?.timezone || 'Asia/Kolkata',
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }).format(now);
      } catch (e) {
        gregorianCompanion.textContent = cachedDateData.gregorianFormattedEn;
      }
    }

    if (hijriArabicDisplay) hijriArabicDisplay.textContent = cachedDateData.hijriFormattedAr;
    if (hijriEnglishDisplay) hijriEnglishDisplay.textContent = cachedDateData.hijriFormattedEn;

    if (hijriSacredBadge) {
      if (cachedDateData.isSacredMonth) hijriSacredBadge.classList.remove('hidden');
      else hijriSacredBadge.classList.add('hidden');
    }

    if (sunnahFastBadge && sunnahFastLabel) {
      const fasting = cachedDateData.sunnahFast;
      if (fasting.isFastDay) {
        sunnahFastBadge.classList.remove('hidden');
        sunnahFastBadge.classList.add('inline-flex');
        sunnahFastLabel.textContent = fasting.reasons[0] || 'Fast Day';
      } else if (fasting.isFastingProhibited) {
        sunnahFastBadge.classList.remove('hidden');
        sunnahFastBadge.classList.add('inline-flex');
        sunnahFastLabel.textContent = fasting.reasons[0] || 'Fasting Prohibited';
      } else {
        sunnahFastBadge.classList.add('hidden');
        sunnahFastBadge.classList.remove('inline-flex');
      }
    }

    if (todayEventContainer && todayEventTitle) {
      if (cachedDateData.event) {
        todayEventContainer.classList.remove('hidden');
        todayEventContainer.classList.add('flex');
        todayEventTitle.textContent = `${cachedDateData.event.titleEn} (${cachedDateData.event.titleAr})`;
      } else {
        todayEventContainer.classList.add('hidden');
        todayEventContainer.classList.remove('flex');
      }
    }

    if (!isScrubbing) {
      const moon = cachedDateData.moonPhase;
      if (moonPhaseName) moonPhaseName.textContent = moon.phaseNameEn;
      if (moonPhaseArabic) moonPhaseArabic.textContent = moon.phaseNameAr;
      if (moonIllumPct) moonIllumPct.textContent = `${moon.illumination}%`;
      if (moonSymbol) moonSymbol.textContent = moon.symbol;
      if (moonScrubber) moonScrubber.value = String(moon.moonAgeDays);

      updateMoonVisualizer(moon.fraction, moon.isWaxing);
    }
  }

  if (moonScrubber) {
    moonScrubber.addEventListener('input', (e) => {
      isScrubbing = true;
      const scrubAge = parseFloat((e.target as HTMLInputElement).value);
      const fraction = (1 - Math.cos((scrubAge / SYNODIC_MONTH) * 2 * Math.PI)) / 2;
      const isWaxing = scrubAge < SYNODIC_MONTH / 2;
      const illumPct = Math.round(fraction * 1000) / 10;

      if (resetMoonBtn) resetMoonBtn.classList.remove('hidden');
      if (modeBadge) {
        modeBadge.textContent = `DAY ${scrubAge.toFixed(1)}`;
      }

      if (moonIllumPct) moonIllumPct.textContent = `${illumPct}%`;
      if (moonPhaseName) {
        moonPhaseName.textContent = isWaxing ? (fraction < 0.5 ? 'Waxing Crescent' : 'Waxing Gibbous') : (fraction < 0.5 ? 'Waning Crescent' : 'Waning Gibbous');
      }

      updateMoonVisualizer(fraction, isWaxing);
    });
  }

  if (resetMoonBtn) {
    resetMoonBtn.addEventListener('click', () => {
      isScrubbing = false;
      resetMoonBtn.classList.add('hidden');
      if (modeBadge) modeBadge.textContent = 'LIVE';
      refreshDateData();
    });
  }

  function showToast(message: string) {
    const container = document.getElementById('miqat-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'px-4 py-2 rounded-full bg-[#0A0A0E]/95 text-[#FFFFFF] text-xs font-mono-tech font-semibold shadow-2xl border border-white/10 flex items-center gap-2 pointer-events-auto backdrop-blur-md transition-all duration-200';
    toast.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 200);
    }, 2500);
  }

  if (document.getElementById('copy-hijri-btn')) {
    document.getElementById('copy-hijri-btn')!.addEventListener('click', async () => {
      if (!cachedDateData) return;
      try {
        await navigator.clipboard.writeText(cachedDateData.hijriFormattedEn);
        showToast(`Copied: ${cachedDateData.hijriFormattedEn}`);
      } catch (e) {
        showToast(`Copied: ${cachedDateData.hijriFormattedEn}`);
      }
    });
  }

  const whatsappBtn = document.getElementById('whatsapp-share-btn');
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const cityName = userLoc?.city || 'Local City';
      const countryName = userLoc?.country || '';
      const hijriText = hijriEnglishDisplay?.textContent || '';
      const gregText = gregorianCompanion?.textContent || '';
      const f = timeFajr?.textContent || '--:--';
      const s = timeSunrise?.textContent || '--:--';
      const d = timeDhuhr?.textContent || '--:--';
      const a = timeAsr?.textContent || '--:--';
      const m = timeMaghrib?.textContent || '--:--';
      const i = timeIsha?.textContent || '--:--';
      const qiblaBearingText = currentQibla ? `${Math.round(currentQibla.bearingDeg)}° ${currentQibla.compassDirection}` : 'Makkah';

      const msg = `🌙 *Miqat • Daily Islamic Schedule*\n📅 ${hijriText}\n📆 ${gregText}\n📍 ${cityName}${countryName ? ', ' + countryName : ''}\n\n🥣 *Sehri Ends (Fajr):* ${f}\n☀️ Sunrise: ${s}\n☀️ Dhuhr: ${d}\n🌤️ Asr: ${a}\n🍽️ *Iftar (Maghrib):* ${m}\n🌙 Isha: ${i}\n\n🕋 *Qibla:* ${qiblaBearingText}\n\n👉 Live Schedule: https://miqat.xicae.dev`;
      const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    });
  }

  const heroTimetableBtn = document.getElementById('hero-open-timetable-btn');
  if (heroTimetableBtn) {
    heroTimetableBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('miqat:open-timetable'));
    });
  }

  const heroTasbihBtn = document.getElementById('hero-open-tasbih-btn');
  if (heroTasbihBtn) {
    heroTasbihBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('miqat:open-tasbih'));
    });
  }

  window.addEventListener('miqat:offset-change', (e: any) => {
    currentOffset = e.detail?.offset ?? 0;
    refreshDateData();
    showToast(`Hijri offset: ${currentOffset >= 0 ? '+' : ''}${currentOffset} day(s)`);
  });

  window.addEventListener('miqat:location-updated', (e: any) => {
    if (e.detail) updateLocationUI(e.detail);
  });

  detectUserLocation().then((loc) => {
    updateLocationUI(loc);
    window.dispatchEvent(new CustomEvent('miqat:location-detected', { detail: loc }));
    window.dispatchEvent(new CustomEvent('miqat:location-updated', { detail: loc }));
  }).catch(() => {});

  // Method selector
  const methodLabel = document.getElementById('prayer-method-label');
  const methodBtn = document.getElementById('prayer-method-btn');
  const methodDrawer = document.getElementById('prayer-method-drawer');

  if (methodLabel) methodLabel.textContent = METHOD_NAMES[currentPrayerMethod] || currentPrayerMethod;

  if (methodBtn && methodDrawer) {
    methodBtn.addEventListener('click', () => {
      methodDrawer.classList.toggle('hidden');
    });

    document.querySelectorAll('.prayer-method-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const newMethod = (btn as HTMLElement).dataset.method;
        if (newMethod && newMethod !== currentPrayerMethod) {
          currentPrayerMethod = newMethod;
          try { localStorage.setItem('miqat-prayer-method', newMethod); } catch (e) {}
          if (methodLabel) methodLabel.textContent = METHOD_NAMES[newMethod] || newMethod;
          methodDrawer.classList.add('hidden');
          updateLocationUI(userLoc);
          window.dispatchEvent(new CustomEvent('miqat:prayer-method-changed', { detail: { method: newMethod } }));
          showToast(`Method: ${METHOD_NAMES[newMethod] || newMethod}`);
        } else {
          methodDrawer.classList.add('hidden');
        }
      });
    });
  }

  window.addEventListener('miqat:prayer-method-changed', (e: any) => {
    const m = e.detail?.method;
    if (m && m !== currentPrayerMethod) {
      currentPrayerMethod = m;
      if (methodLabel) methodLabel.textContent = METHOD_NAMES[m] || m;
      updateLocationUI(userLoc);
    }
  });

  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === 'miqat-offset' && e.newValue !== null) {
      currentOffset = parseInt(e.newValue, 10) || 0;
      refreshDateData();
    } else if (e.key === 'miqat-prayer-method' && e.newValue) {
      currentPrayerMethod = e.newValue;
      if (methodLabel) methodLabel.textContent = METHOD_NAMES[e.newValue] || e.newValue;
      updateLocationUI(userLoc);
    } else if (e.key === 'miqat-user-location' && e.newValue) {
      try {
        const loc = JSON.parse(e.newValue);
        if (loc && loc.lat) updateLocationUI(loc);
      } catch (err) {}
    }
  });

  // Notification Opt-in Prompt
  function showNotificationPrompt() {
    const prompt = document.getElementById('notification-prompt');
    if (!prompt) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
    try {
      if (localStorage.getItem('miqat-notification-dismissed') === 'true') return;
    } catch (e) {}

    setTimeout(() => { prompt.classList.remove('hidden'); }, 3000);

    document.getElementById('notification-allow-btn')?.addEventListener('click', async () => {
      prompt.classList.add('hidden');
      const result = await Notification.requestPermission();
      if (result === 'granted') showToast('🔔 Notifications enabled!');
    });

    document.getElementById('notification-dismiss-btn')?.addEventListener('click', () => {
      prompt.classList.add('hidden');
      try { localStorage.setItem('miqat-notification-dismissed', 'true'); } catch (e) {}
    });
  }

  window.addEventListener('miqat:location-detected', showNotificationPrompt);
  setTimeout(showNotificationPrompt, 5000);

  updateLocationUI(userLoc);
  setDialMode(dialMode);
  updateQiblaUI();
  refreshDateData();
  requestAnimationFrame(tick);
}
