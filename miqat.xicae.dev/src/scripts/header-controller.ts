// header-controller.ts - Client-side state & sync for Header navigation
// Manages timezone/location pill, moon sighting offset pill, and live date updates

export function initHeaderController() {
  // 1. Timezone & Location Detection
  function initTimezone() {
    const tzCityEl = document.getElementById('tz-city');
    const tzOffsetEl = document.getElementById('tz-offset');
    const tzBtn = document.getElementById('timezone-pill');

    function handleLocationUpdate(loc: any) {
      if (!loc || !loc.city) return;
      if (tzCityEl) tzCityEl.textContent = `${loc.city}${loc.source === 'gps' ? ' 🛰' : ''}`;
      if (tzOffsetEl) tzOffsetEl.textContent = `GMT${loc.tzOffsetHours >= 0 ? '+' : ''}${loc.tzOffsetHours}`;
    }

    // Update from cached location if available
    try {
      const cached = localStorage.getItem('miqat-user-location');
      if (cached) {
        const loc = JSON.parse(cached);
        if (loc && loc.city) handleLocationUpdate(loc);
      } else {
        const browserTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
        const isIndia = browserTz.includes('Kolkata') || browserTz.includes('Calcutta') || (new Date().getTimezoneOffset() === -330);
        if (tzCityEl) tzCityEl.textContent = isIndia ? 'Kanpur' : 'Mecca';
      }
    } catch (e) {}

    // Listen for live location updates
    window.addEventListener('miqat:location-updated', (e: any) => handleLocationUpdate(e.detail));
    window.addEventListener('miqat:location-detected', (e: any) => handleLocationUpdate(e.detail));

    // Allow clicking to open Location Selection & GPS modal
    if (tzBtn) {
      tzBtn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('miqat:open-location-modal'));
      });
    }
  }

  // 2. Moon Offset Management
  function initOffsetPill() {
    const buttons = document.querySelectorAll('.offset-btn');
    let currentOffset = 0;

    try {
      const stored = localStorage.getItem('miqat-offset');
      if (stored !== null) currentOffset = parseInt(stored, 10) || 0;
    } catch (e) {}

    function updateActiveState(val: number) {
      buttons.forEach((btn) => {
        const btnVal = parseInt(btn.getAttribute('data-offset') || '0', 10);
        if (btnVal === val) {
          btn.className = 'offset-btn active-offset px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer bg-[#10B981] text-white shadow-xs border border-[#10B981]/40';
        } else {
          btn.className = 'offset-btn px-2.5 py-1 rounded-full text-slate-300 hover:text-white transition-all cursor-pointer';
        }
      });
    }

    updateActiveState(currentOffset);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.getAttribute('data-offset') || '0', 10);
        currentOffset = val;
        try {
          localStorage.setItem('miqat-offset', String(val));
        } catch (e) {}
        updateActiveState(val);

        window.dispatchEvent(
          new CustomEvent('miqat:offset-change', {
            detail: { offset: val },
            bubbles: true
          })
        );
      });
    });

    // Synchronize when offset changes elsewhere in app
    window.addEventListener('miqat:offset-change', (e: any) => {
      const val = e.detail?.offset;
      if (typeof val === 'number' && val !== currentOffset) {
        currentOffset = val;
        updateActiveState(val);
      }
    });

    // Cross-tab synchronization
    window.addEventListener('storage', (e) => {
      if (e.key === 'miqat-offset' && e.newValue !== null) {
        currentOffset = parseInt(e.newValue, 10) || 0;
        updateActiveState(currentOffset);
      } else if (e.key === 'miqat-user-location' && e.newValue) {
        try {
          const loc = JSON.parse(e.newValue);
          const tzCityEl = document.getElementById('tz-city');
          const tzOffsetEl = document.getElementById('tz-offset');
          if (loc && loc.city) {
            if (tzCityEl) tzCityEl.textContent = `${loc.city}${loc.source === 'gps' ? ' 🛰' : ''}`;
            if (tzOffsetEl) tzOffsetEl.textContent = `GMT${loc.tzOffsetHours >= 0 ? '+' : ''}${loc.tzOffsetHours}`;
          }
        } catch (err) {}
      }
    });
  }

  // 3. Global Live Islamic & Gregorian Date Synchronizer
  function initHeaderDate() {
    const dateText = document.getElementById('header-live-date-text');
    if (!dateText) return;

    const hijriMonths = [
      "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
      "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban",
      "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
    ];

    function updateDate() {
      const now = new Date();
      let offset = 0;
      try {
        const stored = localStorage.getItem('miqat-offset');
        if (stored !== null) offset = parseInt(stored, 10) || 0;
      } catch (e) {}

      const gregStr = now.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

      let hDay: string | null = null, hMonth: number | null = null;
      try {
        const adjMs = now.getTime() + (offset * 86400000);
        const target = new Date(adjMs);
        const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
          day: 'numeric',
          month: 'numeric'
        });
        const parts = fmt.formatToParts(target);
        for (const p of parts) {
          if (p.type === 'day') hDay = p.value;
          if (p.type === 'month') hMonth = parseInt(p.value, 10);
        }
      } catch (err) {}

      if (hDay && hMonth) {
        const mName = hijriMonths[hMonth - 1] || '';
        dateText.textContent = `${gregStr} • ${hDay} ${mName}`;
      } else {
        dateText.textContent = gregStr;
      }
    }

    updateDate();
    window.addEventListener('miqat:offset-change', updateDate);
    setInterval(updateDate, 30000);
  }

  initTimezone();
  initOffsetPill();
  initHeaderDate();
}
