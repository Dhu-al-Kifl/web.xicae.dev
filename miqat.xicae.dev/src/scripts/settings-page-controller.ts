// settings-page-controller.ts
// Client-side controller for dedicated /settings page
// Categorized tab navigation, automatic persistence, and I/O handlers

import {
  type UserSettings,
  defaultSettings,
  SETTINGS_STORAGE_KEY
} from './settings-types';
import {
  testNotificationSound,
  exportSettingsJson,
  importSettingsJson
} from './settings-io';

export { testNotificationSound, exportSettingsJson, importSettingsJson };

const VALID_TABS = ['calculation', 'alarms', 'sleep', 'fasting', 'display', 'data'];

export function getStoredSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const s: UserSettings = {
      ...defaultSettings,
      ...parsed,
      calculation: { ...defaultSettings.calculation, ...(parsed.calculation || {}) },
      prayers: { ...defaultSettings.prayers, ...(parsed.prayers || {}) },
      nap: { ...defaultSettings.nap, ...(parsed.nap || {}) },
      nightWakeup: { ...defaultSettings.nightWakeup, ...(parsed.nightWakeup || {}) },
      quietMosque: { ...defaultSettings.quietMosque, ...(parsed.quietMosque || {}) },
      fasting: { ...defaultSettings.fasting, ...(parsed.fasting || {}) },
      display: { ...defaultSettings.display, ...(parsed.display || {}) }
    };

    const legacyMethod = localStorage.getItem('miqat-prayer-method');
    if (legacyMethod) s.calculation.method = legacyMethod as any;

    const legacyOffset = localStorage.getItem('miqat-offset');
    if (legacyOffset !== null) s.calculation.hijriOffset = parseInt(legacyOffset, 10) || 0;

    const legacy24h = localStorage.getItem('miqat-24h');
    if (legacy24h !== null) s.display.clockFormat = legacy24h === 'true' ? '24h' : '12h';

    return s;
  } catch {
    return { ...defaultSettings };
  }
}

export function persistSettings(s: UserSettings, silent = false): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(s));

    localStorage.setItem('miqat-prayer-method', s.calculation.method);
    localStorage.setItem('miqat-offset', String(s.calculation.hijriOffset));
    localStorage.setItem('miqat-24h', s.display.clockFormat === '24h' ? 'true' : 'false');

    const win = window as any;
    if (win.MiqatNative) {
      win.MiqatNative.updateWidget('Today', 'Custom Settings Active', 'Miqat 🐥');
      win.MiqatNative.performHaptic('gentle');
    }

    window.dispatchEvent(new CustomEvent('miqat:settings-updated', { detail: s }));
    if (!silent) {
      window.dispatchEvent(
        new CustomEvent('miqat:toast', { detail: { message: 'Settings saved successfully! 🐥' } })
      );
    }
  } catch (e) {
    console.error('Failed to persist settings:', e);
  }
}

let indicatorTimer: ReturnType<typeof setTimeout> | null = null;
function flashSavedIndicator(): void {
  const badge = document.getElementById('settings-status');
  if (!badge) return;
  badge.classList.remove('opacity-0');
  badge.classList.add('opacity-100');
  if (indicatorTimer) clearTimeout(indicatorTimer);
  indicatorTimer = setTimeout(() => {
    badge.classList.remove('opacity-100');
    badge.classList.add('opacity-0');
  }, 1800);
}

function setupTabNavigation(): void {
  const triggers = document.querySelectorAll<HTMLElement>('[data-settings-tab]');
  const panels = document.querySelectorAll<HTMLElement>('.settings-panel');

  function activateTab(tabId: string, updateHash = true): void {
    const target = VALID_TABS.includes(tabId) ? tabId : 'calculation';

    panels.forEach((p) => {
      if (p.id === `panel-${target}`) {
        p.classList.remove('hidden');
        p.classList.add('block');
      } else {
        p.classList.remove('block');
        p.classList.add('hidden');
      }
    });

    triggers.forEach((btn) => {
      const isTarget = btn.getAttribute('data-settings-tab') === target;
      const type = btn.getAttribute('data-tab-type');

      if (type === 'mobile') {
        if (isTarget) {
          btn.className =
            'min-h-[44px] px-4 py-2 rounded-full whitespace-nowrap text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border bg-[#10B981] text-white border-[#10B981] shadow-sm';
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
          btn.className =
            'min-h-[44px] px-4 py-2 rounded-full whitespace-nowrap text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border bg-white/[0.05] text-[#A1A1AA] hover:text-[#FFFFFF] hover:bg-white/10 border-white/[0.08]';
        }
      } else if (type === 'desktop') {
        if (isTarget) {
          btn.className =
            'w-full min-h-[44px] text-left p-3 rounded-2xl flex items-start gap-3 transition-all cursor-pointer border bg-[#10B981]/15 border-[#10B981]/40 text-[#FFFFFF] shadow-xs';
        } else {
          btn.className =
            'w-full min-h-[44px] text-left p-3 rounded-2xl flex items-start gap-3 transition-all cursor-pointer border border-transparent text-[#A1A1AA] hover:text-[#FFFFFF] hover:bg-white/[0.04]';
        }
      }
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-settings-tab');
      if (tabId) activateTab(tabId);
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash) activateTab(hash, false);
  });

  const initial = window.location.hash.replace('#', '');
  activateTab(initial || 'calculation', false);
}

function setupAutoSave(): void {
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  const triggerAutoSave = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const settings = readPage();
      persistSettings(settings, true);
      flashSavedIndicator();
    }, 250);
  };

  const panelsContainer = document.querySelector('section[aria-live="polite"]');
  if (panelsContainer) {
    panelsContainer.addEventListener('change', triggerAutoSave);
    panelsContainer.addEventListener('input', (e) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'number') {
        triggerAutoSave();
      }
    });
  }
}

export function initSettingsPage(): void {
  const settings = getStoredSettings();
  populatePage(settings);
  setupTabNavigation();
  setupAutoSave();

  const napMode = document.getElementById('nap-mode') as HTMLSelectElement;
  const napPrayerWrap = document.getElementById('nap-prayer-wrap');
  const napDurationWrap = document.getElementById('nap-duration-wrap');
  const syncNapVisibility = () => {
    const isDuration = napMode?.value === 'duration';
    napDurationWrap?.classList.toggle('hidden', !isDuration);
    napPrayerWrap?.classList.toggle('hidden', isDuration);
  };
  syncNapVisibility();
  napMode?.addEventListener('change', syncNapVisibility);

  // Manual Save button
  document.getElementById('page-settings-save-btn')?.addEventListener('click', () => {
    persistSettings(readPage(), false);
    flashSavedIndicator();
  });

  // Test sound button
  document.getElementById('page-test-sound-btn')?.addEventListener('click', testNotificationSound);

  // Export button
  document.getElementById('page-export-btn')?.addEventListener('click', () => {
    exportSettingsJson(readPage());
  });

  // Import button & file input
  const importBtn = document.getElementById('page-import-btn');
  const importInput = document.getElementById('page-import-file') as HTMLInputElement;
  importBtn?.addEventListener('click', () => importInput?.click());
  importInput?.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files[0]) {
      importSettingsJson(target.files[0], (imported) => {
        persistSettings(imported, false);
        populatePage(imported);
        flashSavedIndicator();
      });
    }
  });

  // Reset defaults button
  document.getElementById('page-reset-btn')?.addEventListener('click', () => {
    if (confirm('Reset all settings, alarms, and calculations to factory defaults?')) {
      persistSettings(defaultSettings, false);
      populatePage(defaultSettings);
      flashSavedIndicator();
      window.dispatchEvent(
        new CustomEvent('miqat:toast', { detail: { message: 'All settings reset to defaults!' } })
      );
    }
  });
}

function populatePage(s: UserSettings): void {
  const calcMethod = document.getElementById('calc-method') as HTMLSelectElement;
  const asrJuristic = document.getElementById('calc-asr') as HTMLSelectElement;
  const highLat = document.getElementById('calc-high-lat') as HTMLSelectElement;
  const hijriOffset = document.getElementById('calc-hijri-offset') as HTMLSelectElement;

  if (calcMethod) calcMethod.value = s.calculation.method;
  if (asrJuristic) asrJuristic.value = s.calculation.asrJuristic;
  if (highLat) highLat.value = s.calculation.highLatitudeRule;
  if (hijriOffset) hijriOffset.value = String(s.calculation.hijriOffset);

  ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach((p) => {
    const cfg = s.prayers[p];
    if (!cfg) return;
    const toggle = document.getElementById(`toggle-${p}`) as HTMLInputElement;
    const a1 = document.getElementById(`alert1-${p}`) as HTMLInputElement;
    const a2 = document.getElementById(`alert2-${p}`) as HTMLInputElement;
    const type = document.getElementById(`type-${p}`) as HTMLSelectElement;

    if (toggle) toggle.checked = cfg.enabled;
    if (a1) a1.value = String(cfg.alert1Minutes);
    if (a2) a2.value = String(cfg.alert2Minutes);
    if (type) type.value = cfg.type;
  });

  const napToggle = document.getElementById('nap-enabled') as HTMLInputElement;
  const napMode = document.getElementById('nap-mode') as HTMLSelectElement;
  const napDuration = document.getElementById('nap-duration') as HTMLInputElement;
  const napBefore = document.getElementById('nap-before-prayer') as HTMLInputElement;
  const napTarget = document.getElementById('nap-target-prayer') as HTMLSelectElement;

  if (napToggle) napToggle.checked = s.nap.enabled;
  if (napMode) napMode.value = s.nap.mode;
  if (napDuration) napDuration.value = String(s.nap.durationMinutes);
  if (napBefore) napBefore.value = String(s.nap.beforeMinutes);
  if (napTarget) napTarget.value = s.nap.targetPrayer;

  const nightToggle = document.getElementById('night-enabled') as HTMLInputElement;
  const nightMin = document.getElementById('night-minutes') as HTMLInputElement;
  const nightType = document.getElementById('night-type') as HTMLSelectElement;

  if (nightToggle) nightToggle.checked = s.nightWakeup.enabled;
  if (nightMin) nightMin.value = String(s.nightWakeup.minutesBeforeFajr);
  if (nightType) nightType.value = s.nightWakeup.type;

  const mosqueToggle = document.getElementById('mosque-enabled') as HTMLInputElement;
  const mosqueDuration = document.getElementById('mosque-duration') as HTMLSelectElement;

  if (mosqueToggle) mosqueToggle.checked = s.quietMosque.enabled;
  if (mosqueDuration) mosqueDuration.value = String(s.quietMosque.durationMinutes);

  const fullMoon = document.getElementById('fast-fullmoon') as HTMLInputElement;
  const monThu = document.getElementById('fast-monthu') as HTMLInputElement;
  const special = document.getElementById('fast-special') as HTMLInputElement;
  const fastTime = document.getElementById('fast-time') as HTMLInputElement;

  if (fullMoon) fullMoon.checked = s.fasting.fullMoon;
  if (monThu) monThu.checked = s.fasting.mondayThursday;
  if (special) special.checked = s.fasting.specialDays;
  if (fastTime) fastTime.value = s.fasting.reminderTime;

  const clockFormat = document.getElementById('display-clock-format') as HTMLSelectElement;
  const widgetStyle = document.getElementById('display-widget-style') as HTMLSelectElement;

  if (clockFormat) clockFormat.value = s.display.clockFormat;
  if (widgetStyle) widgetStyle.value = s.display.widgetStyle;
}

function readPage(): UserSettings {
  const current = getStoredSettings();

  const calcMethod = document.getElementById('calc-method') as HTMLSelectElement;
  const asrJuristic = document.getElementById('calc-asr') as HTMLSelectElement;
  const highLat = document.getElementById('calc-high-lat') as HTMLSelectElement;
  const hijriOffset = document.getElementById('calc-hijri-offset') as HTMLSelectElement;

  if (calcMethod) current.calculation.method = calcMethod.value as any;
  if (asrJuristic) current.calculation.asrJuristic = asrJuristic.value as any;
  if (highLat) current.calculation.highLatitudeRule = highLat.value as any;
  if (hijriOffset) current.calculation.hijriOffset = parseInt(hijriOffset.value, 10) || 0;

  ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach((p) => {
    const toggle = document.getElementById(`toggle-${p}`) as HTMLInputElement;
    const a1 = document.getElementById(`alert1-${p}`) as HTMLInputElement;
    const a2 = document.getElementById(`alert2-${p}`) as HTMLInputElement;
    const type = document.getElementById(`type-${p}`) as HTMLSelectElement;

    if (current.prayers[p]) {
      if (toggle) current.prayers[p].enabled = toggle.checked;
      if (a1) current.prayers[p].alert1Minutes = Math.max(0, parseInt(a1.value, 10) || 0);
      if (a2) current.prayers[p].alert2Minutes = Math.max(0, parseInt(a2.value, 10) || 0);
      if (type) current.prayers[p].type = (type.value as any) || 'loud';
    }
  });

  const napToggle = document.getElementById('nap-enabled') as HTMLInputElement;
  const napMode = document.getElementById('nap-mode') as HTMLSelectElement;
  const napDuration = document.getElementById('nap-duration') as HTMLInputElement;
  const napBefore = document.getElementById('nap-before-prayer') as HTMLInputElement;
  const napTarget = document.getElementById('nap-target-prayer') as HTMLSelectElement;

  if (napToggle) current.nap.enabled = napToggle.checked;
  if (napMode) current.nap.mode = (napMode.value as any) || 'before_prayer';
  if (napDuration) current.nap.durationMinutes = Math.max(5, parseInt(napDuration.value, 10) || 30);
  if (napBefore) current.nap.beforeMinutes = Math.max(5, parseInt(napBefore.value, 10) || 20);
  if (napTarget) current.nap.targetPrayer = napTarget.value || 'asr';

  const nightToggle = document.getElementById('night-enabled') as HTMLInputElement;
  const nightMin = document.getElementById('night-minutes') as HTMLInputElement;
  const nightType = document.getElementById('night-type') as HTMLSelectElement;

  if (nightToggle) current.nightWakeup.enabled = nightToggle.checked;
  if (nightMin) current.nightWakeup.minutesBeforeFajr = Math.max(10, parseInt(nightMin.value, 10) || 45);
  if (nightType) current.nightWakeup.type = (nightType.value as any) || 'loud';

  const mosqueToggle = document.getElementById('mosque-enabled') as HTMLInputElement;
  const mosqueDuration = document.getElementById('mosque-duration') as HTMLSelectElement;

  if (mosqueToggle) current.quietMosque.enabled = mosqueToggle.checked;
  if (mosqueDuration) current.quietMosque.durationMinutes = parseInt(mosqueDuration.value, 10) || 20;

  const fullMoon = document.getElementById('fast-fullmoon') as HTMLInputElement;
  const monThu = document.getElementById('fast-monthu') as HTMLInputElement;
  const special = document.getElementById('fast-special') as HTMLInputElement;
  const fastTime = document.getElementById('fast-time') as HTMLInputElement;

  if (fullMoon) current.fasting.fullMoon = fullMoon.checked;
  if (monThu) current.fasting.mondayThursday = monThu.checked;
  if (special) current.fasting.specialDays = special.checked;
  if (fastTime && fastTime.value) current.fasting.reminderTime = fastTime.value;

  const clockFormat = document.getElementById('display-clock-format') as HTMLSelectElement;
  const widgetStyle = document.getElementById('display-widget-style') as HTMLSelectElement;

  if (clockFormat) current.display.clockFormat = (clockFormat.value as any) || '12h';
  if (widgetStyle) current.display.widgetStyle = (widgetStyle.value as any) || 'pill';

  return current;
}
