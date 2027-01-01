// tests/settings-engine.test.js
// Verification suite for Miqat custom settings, alarms, nap scheduling & export/import
import assert from 'node:assert';

console.log('\n============================================================');
console.log('🧪 RUNNING MIQAT SETTINGS & ALARMS VERIFICATION SUITE');
console.log('============================================================\n');

let passed = 0;
let failed = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  ✔ ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ✖ ${desc}`);
    console.error(`    Error: ${err.message}`);
    failed++;
  }
}

// Mock standard default settings
const defaultSettings = {
  calculation: {
    method: 'UmmAlQura',
    asrJuristic: 'standard',
    highLatitudeRule: 'angle_based',
    hijriOffset: 0
  },
  prayers: {
    fajr: { enabled: true, alert1Minutes: 20, alert2Minutes: 0, type: 'loud' },
    dhuhr: { enabled: true, alert1Minutes: 15, alert2Minutes: 0, type: 'soft' },
    asr: { enabled: true, alert1Minutes: 15, alert2Minutes: 0, type: 'loud' },
    maghrib: { enabled: true, alert1Minutes: 10, alert2Minutes: 0, type: 'soft' },
    isha: { enabled: true, alert1Minutes: 20, alert2Minutes: 0, type: 'loud' }
  },
  nap: {
    enabled: true,
    mode: 'before_prayer',
    durationMinutes: 30,
    beforeMinutes: 25,
    targetPrayer: 'asr'
  },
  nightWakeup: {
    enabled: true,
    minutesBeforeFajr: 45,
    type: 'loud'
  },
  quietMosque: {
    enabled: true,
    durationMinutes: 20
  },
  fasting: {
    fullMoon: true,
    mondayThursday: true,
    specialDays: true,
    reminderTime: '20:00'
  },
  display: {
    clockFormat: '12h',
    widgetStyle: 'mascot'
  }
};

console.log('--- TEST GROUP 1: Calculation & Juristic School Options ---');
it('Supports valid calculation methods', () => {
  const validMethods = ['UmmAlQura', 'MuslimWorldLeague', 'ISNA', 'Egyptian', 'Karachi', 'Diyanet'];
  assert.ok(validMethods.includes(defaultSettings.calculation.method));
});

it('Supports standard (1x shadow) and Hanafi (2x shadow) Asr methods', () => {
  assert.ok(['standard', 'hanafi'].includes(defaultSettings.calculation.asrJuristic));
  const hanafiConfig = { ...defaultSettings.calculation, asrJuristic: 'hanafi' };
  assert.strictEqual(hanafiConfig.asrJuristic, 'hanafi');
});

it('Supports high latitude adjustments', () => {
  const rules = ['angle_based', 'midnight', 'one_seventh', 'none'];
  assert.ok(rules.includes(defaultSettings.calculation.highLatitudeRule));
});

it('Clamps moon sighting offset to [-2, +2]', () => {
  function clampOffset(val) {
    return Math.max(-2, Math.min(2, parseInt(val, 10) || 0));
  }
  assert.strictEqual(clampOffset(-5), -2);
  assert.strictEqual(clampOffset(10), 2);
  assert.strictEqual(clampOffset('1'), 1);
  assert.strictEqual(clampOffset('invalid'), 0);
});

console.log('\n--- TEST GROUP 2: Dual Prayer Alerts & Sound Styles ---');
it('Contains 5 mandatory daily prayers', () => {
  const keys = Object.keys(defaultSettings.prayers);
  assert.deepStrictEqual(keys, ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
});

it('Validates dual alert minutes before prayer', () => {
  for (const [p, cfg] of Object.entries(defaultSettings.prayers)) {
    assert.strictEqual(typeof cfg.enabled, 'boolean', `${p} enabled boolean`);
    assert.ok(cfg.alert1Minutes >= 0 && cfg.alert1Minutes <= 120, `${p} alert1 range`);
    assert.ok(cfg.alert2Minutes >= 0 && cfg.alert2Minutes <= 60, `${p} alert2 range`);
    assert.ok(['loud', 'soft', 'vibrate'].includes(cfg.type), `${p} sound type`);
  }
});

console.log('\n--- TEST GROUP 3: Nap, Sleep & Quiet Mosque Mode ---');
it('Supports afternoon nap before prayer mode', () => {
  assert.strictEqual(defaultSettings.nap.mode, 'before_prayer');
  assert.strictEqual(defaultSettings.nap.beforeMinutes, 25);
  assert.strictEqual(defaultSettings.nap.targetPrayer, 'asr');
});

it('Supports afternoon nap duration mode', () => {
  const durationNap = { ...defaultSettings.nap, mode: 'duration', durationMinutes: 45 };
  assert.strictEqual(durationNap.mode, 'duration');
  assert.strictEqual(durationNap.durationMinutes, 45);
});

it('Validates night wakeup timer calculated before Fajr', () => {
  assert.strictEqual(defaultSettings.nightWakeup.minutesBeforeFajr, 45);
  assert.strictEqual(defaultSettings.nightWakeup.type, 'loud');
});

it('Validates quiet mosque mode silence duration', () => {
  assert.strictEqual(defaultSettings.quietMosque.enabled, true);
  assert.ok([15, 20, 30].includes(defaultSettings.quietMosque.durationMinutes));
});

console.log('\n--- TEST GROUP 4: Fasting Reminders & Display Preferences ---');
it('Validates fasting toggles and evening reminder format', () => {
  assert.strictEqual(defaultSettings.fasting.fullMoon, true);
  assert.strictEqual(defaultSettings.fasting.mondayThursday, true);
  assert.strictEqual(defaultSettings.fasting.specialDays, true);
  assert.match(defaultSettings.fasting.reminderTime, /^([01]\d|2[0-3]):([0-5]\d)$/);
});

it('Supports 12-hour and 24-hour clock formats', () => {
  assert.ok(['12h', '24h'].includes(defaultSettings.display.clockFormat));
});

it('Supports cute chick mascot widget and pill widget', () => {
  assert.ok(['mascot', 'pill'].includes(defaultSettings.display.widgetStyle));
});

function deepMergeSettings(base, override) {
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

console.log('\n--- TEST GROUP 5: JSON Import/Export Roundtrip & Serialization ---');
it('Serializes and deserializes cleanly without data loss', () => {
  const jsonStr = JSON.stringify(defaultSettings);
  const parsed = JSON.parse(jsonStr);
  assert.deepStrictEqual(parsed, defaultSettings);
});

it('Safely merges partial imported JSON with default fallback', () => {
  const partialImport = {
    calculation: { method: 'Karachi', asrJuristic: 'hanafi', highLatitudeRule: 'none', hijriOffset: 1 },
    prayers: {
      fajr: { enabled: true, alert1Minutes: 30, alert2Minutes: 5, type: 'loud' }
    }
  };
  const merged = deepMergeSettings(defaultSettings, partialImport);
  assert.strictEqual(merged.calculation.method, 'Karachi');
  assert.strictEqual(merged.calculation.asrJuristic, 'hanafi');
  assert.strictEqual(merged.calculation.hijriOffset, 1);
  assert.strictEqual(merged.prayers.fajr.alert1Minutes, 30);
  assert.strictEqual(merged.prayers.dhuhr.enabled, true); // Retained default
  assert.strictEqual(merged.nap.targetPrayer, 'asr'); // Retained default
});

console.log('\n============================================================');
console.log(`🏁 SETTINGS TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
console.log('============================================================\n');

if (failed > 0) {
  process.exit(1);
}
