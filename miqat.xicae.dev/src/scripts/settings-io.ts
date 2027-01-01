// settings-io.ts
// Export, Import and Sound testing utilities for Miqat settings
// Strictly follows < 300 Lines Rule

import { type UserSettings, defaultSettings } from './settings-types';

export function deepMergeSettings(base: UserSettings, override: any): UserSettings {
  if (!override || typeof override !== 'object') return base;
  return {
    calculation: { ...base.calculation, ...(override.calculation || {}) },
    prayers: {
      fajr: { ...base.prayers.fajr, ...(override.prayers?.fajr || {}) },
      dhuhr: { ...base.prayers.dhuhr, ...(override.prayers?.dhuhr || {}) },
      asr: { ...base.prayers.asr, ...(override.prayers?.asr || {}) },
      maghrib: { ...base.prayers.maghrib, ...(override.prayers?.maghrib || {}) },
      isha: { ...base.prayers.isha, ...(override.prayers?.isha || {}) },
    },
    nap: { ...base.nap, ...(override.nap || {}) },
    nightWakeup: { ...base.nightWakeup, ...(override.nightWakeup || {}) },
    quietMosque: { ...base.quietMosque, ...(override.quietMosque || {}) },
    fasting: { ...base.fasting, ...(override.fasting || {}) },
    display: { ...base.display, ...(override.display || {}) },
  };
}

export function testNotificationSound(): void {
  const win = window as any;
  if (win.MiqatNative) {
    win.MiqatNative.performHaptic('heavy');
    win.MiqatNative.scheduleExactAlarm('Test Alert', Date.now() + 1000, 'Now');
    window.dispatchEvent(
      new CustomEvent('miqat:toast', { detail: { message: 'Test alarm scheduled for 1 sec!' } })
    );
    return;
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Miqat 🐥', {
      body: 'Test alert: Your prayer alarms and sound settings work perfectly!',
      icon: '/icon-192.png'
    });
  } else if ('Notification' in window) {
    Notification.requestPermission();
  }

  window.dispatchEvent(
    new CustomEvent('miqat:toast', { detail: { message: 'Test notification triggered!' } })
  );
}

export function exportSettingsJson(s: UserSettings): void {
  try {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(s, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `miqat-settings-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.dispatchEvent(
      new CustomEvent('miqat:toast', { detail: { message: 'Settings exported to file!' } })
    );
  } catch (e) {
    console.error('Export failed:', e);
  }
}

export function importSettingsJson(
  file: File,
  onSuccess: (s: UserSettings) => void
): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const parsed = JSON.parse(content);
      const merged = deepMergeSettings(defaultSettings, parsed);
      onSuccess(merged);
      window.dispatchEvent(
        new CustomEvent('miqat:toast', { detail: { message: 'Settings imported successfully!' } })
      );
    } catch {
      window.dispatchEvent(
        new CustomEvent('miqat:toast', { detail: { message: 'Error: Invalid JSON settings file' } })
      );
    }
  };
  reader.readAsText(file);
}
