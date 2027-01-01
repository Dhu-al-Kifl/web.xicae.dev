// settings-types.ts
// Data structures and defaults for customizable settings, alarms, fiqh & widgets
// Strictly follows < 300 Lines Rule

export interface PrayerAlert {
  enabled: boolean;
  alert1Minutes: number; // e.g. 20 min before
  alert2Minutes: number; // e.g. 0 min (at prayer time) or 5 min before
  type: 'loud' | 'soft' | 'vibrate';
}

export interface CalculationSettings {
  method: 'UmmAlQura' | 'MuslimWorldLeague' | 'ISNA' | 'Egyptian' | 'Karachi' | 'Diyanet';
  asrJuristic: 'standard' | 'hanafi';
  highLatitudeRule: 'angle_based' | 'midnight' | 'one_seventh' | 'none';
  hijriOffset: number; // -2 to +2
}

export interface NapSettings {
  enabled: boolean;
  mode: 'duration' | 'before_prayer';
  durationMinutes: number;
  beforeMinutes: number;
  targetPrayer: string;
}

export interface NightWakeupSettings {
  enabled: boolean;
  minutesBeforeFajr: number;
  type: 'loud' | 'soft';
}

export interface QuietMosqueSettings {
  enabled: boolean;
  durationMinutes: number; // 15, 20, 30
}

export interface FastingSettings {
  fullMoon: boolean;
  mondayThursday: boolean;
  specialDays: boolean;
  reminderTime: string;
}

export interface DisplaySettings {
  clockFormat: '12h' | '24h';
  widgetStyle: 'pill' | 'minimal' | 'mascot';
}

export interface UserSettings {
  calculation: CalculationSettings;
  prayers: { [key: string]: PrayerAlert };
  nap: NapSettings;
  nightWakeup: NightWakeupSettings;
  quietMosque: QuietMosqueSettings;
  fasting: FastingSettings;
  display: DisplaySettings;
}

export const SETTINGS_STORAGE_KEY = 'miqat_custom_settings_v3';

export const defaultSettings: UserSettings = {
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
    widgetStyle: 'pill'
  }
};
