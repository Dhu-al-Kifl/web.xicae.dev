// calendar-grid-controller.ts - Interactive Client Engine for Hijri Calendar Grid
// Manages month switching, day details modal, prayer times calculation, and reactivity

import {
  getHijriDate,
  getHijriMonthGrid,
  HIJRI_MONTHS,
  ISLAMIC_EVENTS,
  toArabicNumerals,
  getMoonPhase,
  computePrayerTimes
} from '../utils/islamic-engine.js';

export function initCalendarGrid() {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // State Variables
  let currentOffset = 0;
  try {
    const stored = localStorage.getItem('miqat-offset');
    if (stored !== null) currentOffset = parseInt(stored, 10) || 0;
  } catch (e) {}

  // Get live today with offset
  const todayData = getHijriDate(new Date(), { offsetDays: currentOffset });
  let displayedYear = todayData.year;
  let displayedMonth = todayData.month;

  // Location State
  let userLoc: any = {
    city: 'Lucknow',
    country: 'India',
    countryCode: 'IN',
    lat: 26.8467,
    lon: 80.9462,
    timezone: 'Asia/Kolkata',
    tzOffsetHours: 5.5
  };

  try {
    const cached = localStorage.getItem('miqat-user-location');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.city && parsed.lat) userLoc = parsed;
    }
  } catch (e) {}

  // DOM Elements
  const gridContainer = document.getElementById('calendar-cells-grid');
  const arabicMonthEl = document.getElementById('cal-arabic-month');
  const translitMonthEl = document.getElementById('cal-translit-month');
  const gregSpanEl = document.getElementById('cal-gregorian-span');
  const sacredBadgeEl = document.getElementById('cal-sacred-badge');
  const daysBadgeEl = document.getElementById('cal-days-badge');
  const offsetBadgeEl = document.getElementById('cal-offset-badge');

  const prevBtn = document.getElementById('cal-prev-btn');
  const nextBtn = document.getElementById('cal-next-btn');
  const todayBtn = document.getElementById('cal-today-btn');

  // Modal DOM Elements
  const modalEl = document.getElementById('day-details-modal');
  const modalCardEl = document.getElementById('day-details-card');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalDoneBtn = document.getElementById('modal-done-btn');
  const modalCopyBtn = document.getElementById('modal-copy-btn');

  const modalTitleAr = document.getElementById('modal-day-title-ar');
  const modalTitleEn = document.getElementById('modal-day-title-en');
  const modalGregorian = document.getElementById('modal-day-gregorian');
  const modalFastingCard = document.getElementById('modal-fasting-card');
  const modalFastingIcon = document.getElementById('modal-fasting-icon');
  const modalFastingStatus = document.getElementById('modal-fasting-status');
  const modalFastingDetail = document.getElementById('modal-fasting-detail');
  const modalEventCard = document.getElementById('modal-event-card');
  const modalEventTitle = document.getElementById('modal-event-title');
  const modalEventAr = document.getElementById('modal-event-ar');
  const modalMoonSymbol = document.getElementById('modal-moon-symbol');
  const modalMoonPhaseEn = document.getElementById('modal-moon-phase-en');
  const modalMoonIllum = document.getElementById('modal-moon-illumination');
  const modalLocCity = document.getElementById('modal-location-city');
  const modalLocTz = document.getElementById('modal-location-tz');
  const modalPrayerDateTag = document.getElementById('modal-prayer-date-tag');
  const modalPrayerGrid = document.getElementById('modal-prayer-grid');

  let selectedDayRecord: any = null;

  function updateOffsetBadge() {
    if (offsetBadgeEl) {
      const sign = currentOffset > 0 ? `+${currentOffset}` : `${currentOffset}`;
      offsetBadgeEl.textContent = currentOffset === 0 ? 'Standard (0d)' : `Regional Sighting (${sign}d)`;
    }
  }

  // Render Calendar Grid for (displayedYear, displayedMonth)
  function renderGrid() {
    if (!gridContainer) return;

    const monthSelect = document.getElementById('cal-month-select') as HTMLSelectElement | null;
    if (monthSelect) {
      monthSelect.value = String(displayedMonth);
    }

    const gridData = getHijriMonthGrid(displayedYear, displayedMonth, { offsetDays: currentOffset });
    const monthMeta = gridData.monthData;
    const days = gridData.days;

    // Update Header Text
    if (arabicMonthEl) {
      arabicMonthEl.textContent = `${monthMeta.nameAr} ${toArabicNumerals(displayedYear)}`;
    }
    if (translitMonthEl) {
      translitMonthEl.textContent = `${monthMeta.nameEn} ${displayedYear} AH`;
    }
    if (daysBadgeEl) {
      daysBadgeEl.textContent = `${gridData.daysInMonth} DAYS`;
    }

    if (sacredBadgeEl) {
      if (monthMeta.isSacred) {
        sacredBadgeEl.classList.remove('hidden');
      } else {
        sacredBadgeEl.classList.add('hidden');
      }
    }

    // Compute Gregorian Span
    if (gregSpanEl && days.length > 0) {
      const first = days[0].gregorianDate;
      const last = days[days.length - 1].gregorianDate;
      gregSpanEl.textContent = `${first.getUTCDate()} ${monthNames[first.getUTCMonth()]} ${first.getUTCFullYear()} – ${last.getUTCDate()} ${monthNames[last.getUTCMonth()]} ${last.getUTCFullYear()} CE`;
    }

    // Recompute active "Today" in current offset
    const activeToday = getHijriDate(new Date(), { offsetDays: currentOffset });

    // Generate HTML
    let html = '';

    // Leading padding cells
    for (let i = 0; i < gridData.firstDayWeekday; i++) {
      html += `<div class="min-h-[66px] sm:min-h-[95px] md:min-h-[105px] rounded-xl sm:rounded-3xl border border-transparent bg-transparent opacity-0 pointer-events-none" aria-hidden="true"></div>`;
    }

    // Day cells
    days.forEach((dayItem) => {
      const isToday = (dayItem.day === activeToday.day && displayedMonth === activeToday.month && displayedYear === activeToday.year);
      const isWhiteDay = dayItem.fasting.isAyyamAlBeed;
      const isMonOrThu = dayItem.fasting.isMonday || dayItem.fasting.isThursday;
      const hasEvent = Boolean(dayItem.event);

      const borderClasses = isToday
        ? 'border-[#10B981] ring-2 ring-[#10B981]/40 bg-[#10B981]/15 shadow-lg text-white'
        : 'border border-white/[0.04] bg-gradient-to-b from-white/[0.03] to-transparent hover:bg-white/[0.06] hover:border-[#10B981]/30 shadow-xs text-white';

      let badgeDot = '';
      if (isWhiteDay) {
        badgeDot = `<span class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white border border-[#27272a] shadow-2xs shrink-0" title="Ayyam al-Beed"></span>`;
      } else if (isMonOrThu) {
        badgeDot = `<span class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#10B981] shadow-[0_0_6px_rgba(16,185,129,0.4)] shrink-0" title="Weekly Sunnah Fast"></span>`;
      }
      if (hasEvent) {
        badgeDot += `<span class="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-celestial-gold animate-pulse shadow-[0_0_6px_rgba(184,135,40,0.3)] shrink-0" title="${dayItem.event?.titleEn || ''}"></span>`;
      }

      const bottomChip = isToday
        ? `<span class="text-[7px] sm:text-[9px] font-mono-tech font-bold text-[#34d399] uppercase tracking-wider truncate">● TODAY</span>`
        : hasEvent
        ? `<span class="truncate max-w-full text-[7px] sm:text-[9px] font-mono-tech font-bold text-celestial-gold">★ ${dayItem.event?.titleEn || ''}</span>`
        : `<span></span>`;

      html += `
        <button
          type="button"
          class="cal-day-cell relative flex flex-col justify-between p-1 sm:p-2.5 min-h-[66px] sm:min-h-[95px] md:min-h-[105px] rounded-xl sm:rounded-3xl border transition-all duration-200 text-left group cursor-pointer active:scale-98 overflow-hidden ${borderClasses}"
          data-day="${dayItem.day}"
          data-month="${dayItem.month}"
          data-year="${dayItem.year}"
          data-gregorian-date="${dayItem.gregorianDate.toISOString()}"
          aria-label="${dayItem.day} ${monthMeta.nameEn}, ${dayItem.weekdayEn}"
        >
          <div class="flex items-center justify-between w-full pointer-events-none leading-none">
            <div class="flex items-center gap-0.5 sm:gap-1">${badgeDot}</div>
            <span class="font-mono-tech text-[8px] sm:text-[10px] text-[#a1a1aa] font-medium truncate ml-auto">
              <span class="sm:hidden">${dayItem.gregorianDay}</span>
              <span class="hidden sm:inline">${dayItem.gregorianDay} ${monthNames[dayItem.gregorianMonth - 1]}</span>
            </span>
          </div>

          <div class="flex items-baseline justify-between sm:justify-start gap-0.5 sm:gap-1.5 my-auto pointer-events-none w-full">
            <span class="font-mono-tech text-sm sm:text-2xl font-bold text-white group-hover:scale-105 transition-transform leading-none">
              ${dayItem.day}
            </span>
            <span class="font-arabic text-[10px] sm:text-base text-[#a1a1aa] font-medium opacity-80 leading-none">
              ${toArabicNumerals(dayItem.day)}
            </span>
          </div>

          <div class="w-full flex items-center justify-between min-h-[10px] sm:min-h-[14px] pointer-events-none leading-none">
            ${bottomChip}
          </div>
        </button>
      `;
    });

    gridContainer.innerHTML = html;
    attachCellListeners();
  }

  // Attach click listeners to all calendar cell buttons
  function attachCellListeners() {
    const cellButtons = document.querySelectorAll('.cal-day-cell');
    cellButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = parseInt(btn.getAttribute('data-day') || '1', 10);
        const m = parseInt(btn.getAttribute('data-month') || '1', 10);
        const y = parseInt(btn.getAttribute('data-year') || '1448', 10);
        const gIso = btn.getAttribute('data-gregorian-date');
        const gDate = gIso ? new Date(gIso) : new Date();

        openDayModal(d, m, y, gDate);
      });
    });
  }

  // Open Day Details Modal
  function openDayModal(day: number, month: number, year: number, gDate: Date) {
    const monthData = HIJRI_MONTHS[month - 1];
    const weekdayIndex = gDate.getUTCDay();
    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const weekdayNamesAr = ["الأَحَد", "الإِثْنَيْن", "الثُّلاَثَاء", "الأَرْبِعَاء", "الخَمِيس", "الجُمُعَة", "السَّبْت"];

    selectedDayRecord = {
      day,
      month,
      year,
      gDate,
      monthData,
      weekdayEn: weekdayNames[weekdayIndex],
      weekdayAr: weekdayNamesAr[weekdayIndex]
    };

    // Set titles
    if (modalTitleAr) {
      modalTitleAr.textContent = `يَوْمُ ${weekdayNamesAr[weekdayIndex]}، ${toArabicNumerals(day)} ${monthData.nameAr} ${toArabicNumerals(year)} هـ`;
    }
    if (modalTitleEn) {
      modalTitleEn.textContent = `${weekdayNames[weekdayIndex]}, ${day} ${monthData.nameEn} ${year} AH`;
    }
    if (modalGregorian) {
      const gregStr = gDate.toLocaleDateString('en-US', {
        timeZone: 'UTC',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      modalGregorian.textContent = `${gregStr} CE`;
    }

    // Fasting Status Evaluation
    const isWhiteDay = (day === 13 || day === 14 || day === 15) && month !== 9 && !(month === 12 && day === 13);
    const isMonOrThu = (weekdayIndex === 1 || weekdayIndex === 4) && month !== 9;
    const isRamadan = month === 9;
    const isProhibited = (month === 10 && day === 1) || (month === 12 && [10, 11, 12, 13].includes(day));

    if (modalFastingCard && modalFastingStatus && modalFastingDetail && modalFastingIcon) {
      if (isProhibited) {
        modalFastingCard.className = 'p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-400';
        modalFastingIcon.textContent = '🚫';
        modalFastingStatus.textContent = 'FASTING PROHIBITED (HARAM)';
        modalFastingDetail.textContent = 'Fasting is strictly prohibited on Eid and the Days of Tashreeq according to authentic Sunnah.';
      } else if (isRamadan) {
        modalFastingCard.className = 'p-4 rounded-2xl border border-[#E5A855]/40 bg-[#E5A855]/10 text-[#E5A855]';
        modalFastingIcon.textContent = '🌙';
        modalFastingStatus.textContent = 'OBLIGATORY RAMADAN FAST (FARD)';
        modalFastingDetail.textContent = 'Fasting from true dawn (Fajr) until sunset (Maghrib) is compulsory for all adult Muslims.';
      } else if (isWhiteDay) {
        modalFastingCard.className = 'p-4 rounded-2xl border border-[#10B981]/40 bg-[#10B981]/15 text-[#34d399]';
        modalFastingIcon.textContent = '⚪';
        modalFastingStatus.textContent = 'RECOMMENDED SUNNAH: AYYAM AL-BEED';
        modalFastingDetail.textContent = `The White Days (${day}th of lunar month) - The Prophet ﷺ recommended fasting 3 days every month.`;
      } else if (isMonOrThu) {
        modalFastingCard.className = 'p-4 rounded-2xl border border-[#10B981]/40 bg-[#10B981]/15 text-[#34d399]';
        modalFastingIcon.textContent = '🌿';
        modalFastingStatus.textContent = `RECOMMENDED SUNNAH: ${weekdayNames[weekdayIndex].toUpperCase()}`;
        modalFastingDetail.textContent = 'Deeds are presented to Allah on Mondays and Thursdays, and the Prophet ﷺ loved to be fasting then.';
      } else {
        modalFastingCard.className = 'p-4 rounded-2xl border border-white/10 bg-white/[0.04] text-[#e4e4e7]';
        modalFastingIcon.textContent = '✨';
        modalFastingStatus.textContent = 'PERMISSIBLE DAY (MUBĀḤ)';
        modalFastingDetail.textContent = 'Regular day. Voluntary fasting is permissible outside prohibited dates.';
      }
    }

    // Islamic Event
    const eventKey = `${month}-${day}`;
    const ev = ISLAMIC_EVENTS[eventKey as keyof typeof ISLAMIC_EVENTS];
    if (modalEventCard && modalEventTitle && modalEventAr) {
      if (ev) {
        modalEventCard.classList.remove('hidden');
        modalEventTitle.textContent = ev.titleEn;
        modalEventAr.textContent = ev.titleAr;
      } else {
        modalEventCard.classList.add('hidden');
      }
    }

    // Moon Phase for this Gregorian date
    const moon = getMoonPhase(gDate);
    if (modalMoonSymbol) modalMoonSymbol.textContent = moon.symbol;
    if (modalMoonPhaseEn) modalMoonPhaseEn.textContent = `${moon.phaseNameEn} (${moon.phaseNameAr})`;
    if (modalMoonIllum) modalMoonIllum.textContent = `${moon.illumination}% Illumination`;

    // Location & Prayer Times
    refreshModalPrayerTimes();

    // Show modal
    if (modalEl && modalCardEl) {
      modalEl.classList.remove('opacity-0', 'pointer-events-none');
      modalEl.classList.add('opacity-100', 'pointer-events-auto');
      modalCardEl.classList.remove('scale-95');
      modalCardEl.classList.add('scale-100');
      document.body.style.overflow = 'hidden';
    }
  }

  function refreshModalPrayerTimes() {
    if (!selectedDayRecord) return;
    const gDate = selectedDayRecord.gDate;

    if (modalLocCity) modalLocCity.textContent = `${userLoc.city}, ${userLoc.countryCode || userLoc.country}`;
    if (modalLocTz) modalLocTz.textContent = `${userLoc.timezone} (UTC ${userLoc.tzOffsetHours >= 0 ? '+' : ''}${userLoc.tzOffsetHours})`;
    if (modalPrayerDateTag) modalPrayerDateTag.textContent = `${gDate.getUTCDate()} ${monthNames[gDate.getUTCMonth()]}`;

    let prayerMethod = 'UmmAlQura';
    try {
      prayerMethod = localStorage.getItem('miqat-prayer-method') || 'UmmAlQura';
    } catch (_) {}

    // Calculate Prayer Times for this specific date and user location
    const pTimes: any = computePrayerTimes(
      gDate,
      userLoc.lat,
      userLoc.lon,
      userLoc.tzOffsetHours,
      'standard',
      userLoc.timezone,
      prayerMethod
    );

    if (modalPrayerGrid) {
      const prayers = [
        { name: 'FAJR', time: pTimes.fajrFormatted || pTimes.fajr?.timeFormatted || pTimes.fajr },
        { name: 'SUNRISE', time: pTimes.sunriseFormatted || pTimes.sunrise?.timeFormatted || pTimes.sunrise },
        { name: 'DHUHR', time: pTimes.dhuhrFormatted || pTimes.dhuhr?.timeFormatted || pTimes.dhuhr },
        { name: 'ASR', time: pTimes.asrFormatted || pTimes.asr?.timeFormatted || pTimes.asr },
        { name: 'MAGHRIB', time: pTimes.maghribFormatted || pTimes.maghrib?.timeFormatted || pTimes.maghrib },
        { name: 'ISHA', time: pTimes.ishaFormatted || pTimes.isha?.timeFormatted || pTimes.isha }
      ];

      modalPrayerGrid.innerHTML = prayers.map(p => `
        <div class="p-2 rounded-xl bg-white/[0.04] border border-white/10">
          <div class="text-[9px] text-slate-400 font-bold">${p.name}</div>
          <div class="text-xs font-bold text-white mt-0.5">${p.time}</div>
        </div>
      `).join('');
    }
  }

  function closeModal() {
    if (modalEl && modalCardEl) {
      modalEl.classList.remove('opacity-100', 'pointer-events-auto');
      modalEl.classList.add('opacity-0', 'pointer-events-none');
      modalCardEl.classList.remove('scale-100');
      modalCardEl.classList.add('scale-95');
      document.body.style.overflow = '';
    }
  }

  // Modal event listeners
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);

  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
  }

  // Copy bilingual date
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener('click', async () => {
      if (!selectedDayRecord) return;
      const text = `${selectedDayRecord.day} ${selectedDayRecord.monthData.nameEn} ${selectedDayRecord.year} AH (${selectedDayRecord.weekdayEn}) • ${toArabicNumerals(selectedDayRecord.day)} ${selectedDayRecord.monthData.nameAr} ${toArabicNumerals(selectedDayRecord.year)} هـ`;
      try {
        await navigator.clipboard.writeText(text);
        const orig = modalCopyBtn.textContent;
        modalCopyBtn.textContent = '✓ COPIED TO CLIPBOARD!';
        modalCopyBtn.classList.add('text-[#34d399]');
        setTimeout(() => {
          modalCopyBtn.textContent = orig;
          modalCopyBtn.classList.remove('text-[#34d399]');
        }, 2000);
      } catch (e) {}
    });
  }

  // Navigation button handlers
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (displayedMonth === 1) {
        displayedMonth = 12;
        displayedYear -= 1;
      } else {
        displayedMonth -= 1;
      }
      renderGrid();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (displayedMonth === 12) {
        displayedMonth = 1;
        displayedYear += 1;
      } else {
        displayedMonth += 1;
      }
      renderGrid();
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      const freshToday = getHijriDate(new Date(), { offsetDays: currentOffset });
      displayedYear = freshToday.year;
      displayedMonth = freshToday.month;
      renderGrid();
    });
  }

  const monthSelect = document.getElementById('cal-month-select') as HTMLSelectElement | null;
  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      displayedMonth = parseInt(monthSelect.value, 10) || 1;
      renderGrid();
    });
  }

  // Keyboard listener for Escape to close modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Reactivity to Moon Sighting Offset changes
  function handleOffsetChange(newOffset: number) {
    const oldToday = getHijriDate(new Date(), { offsetDays: currentOffset });
    const wasViewingCurrentMonth = (displayedYear === oldToday.year && displayedMonth === oldToday.month);
    currentOffset = newOffset;
    updateOffsetBadge();
    if (wasViewingCurrentMonth) {
      const newToday = getHijriDate(new Date(), { offsetDays: currentOffset });
      displayedYear = newToday.year;
      displayedMonth = newToday.month;
    }
    renderGrid();
  }

  window.addEventListener('miqat:offset-change', (e: any) => {
    const val = e.detail?.offset;
    if (typeof val === 'number') handleOffsetChange(val);
  });

  window.addEventListener('miqat:offset-updated', (e: any) => {
    const val = e.detail?.offset;
    if (typeof val === 'number') handleOffsetChange(val);
  });

  // Reactivity to Location updates
  function handleCalendarLocationUpdate(loc: any) {
    if (loc) {
      userLoc = loc;
      refreshModalPrayerTimes();
    }
  }
  window.addEventListener('miqat:location-updated', (e: any) => handleCalendarLocationUpdate(e.detail));
  window.addEventListener('miqat:location-detected', (e: any) => handleCalendarLocationUpdate(e.detail));

  // Reactivity to Prayer Method changes
  window.addEventListener('miqat:prayer-method-changed', () => {
    refreshModalPrayerTimes();
  });

  // Cross-Tab Storage Synchronization
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === 'miqat-offset' && e.newValue !== null) {
      const val = parseInt(e.newValue, 10) || 0;
      handleOffsetChange(val);
    } else if (e.key === 'miqat-user-location' && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed && parsed.lat) {
          userLoc = parsed;
          refreshModalPrayerTimes();
        }
      } catch (_) {}
    } else if (e.key === 'miqat-prayer-method') {
      refreshModalPrayerTimes();
    }
  });

  // Midnight Rollover Tracker: continuously checks every 10 seconds for date change
  let lastRenderedDateStr = new Date().toDateString();
  setInterval(() => {
    const currentDateStr = new Date().toDateString();
    if (currentDateStr !== lastRenderedDateStr) {
      lastRenderedDateStr = currentDateStr;
      const freshToday = getHijriDate(new Date(), { offsetDays: currentOffset });
      if (displayedYear === todayData.year && displayedMonth === todayData.month) {
        displayedYear = freshToday.year;
        displayedMonth = freshToday.month;
      }
      renderGrid();
    }
  }, 10000);

  // Initial Hydration & Render
  updateOffsetBadge();
  renderGrid();
}
