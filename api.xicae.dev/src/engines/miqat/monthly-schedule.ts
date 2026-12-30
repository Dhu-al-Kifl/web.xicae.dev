/**
 * monthly-schedule.ts - Full 30-Day Monthly & Ramadan Prayer Calendar Generator
 * Matches miqat.xicae.dev prayer schedules across 11,500 cities.
 */

import { calculatePrayerTimes, convertHijri, type PrayerTimesResult, type HijriDateResult } from './celestial';

export interface DailyPrayerEntry {
  day: number;
  date: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  fastDurationMinutes: number;
  formattedFastDuration: string;
  hijriDate: string;
  event: string | null;
}

export interface MonthlyPrayerScheduleResult {
  year: number;
  month: number;
  monthName: string;
  daysCount: number;
  coordinates: { latitude: number; longitude: number };
  timezoneOffsetHours: number;
  calculationMethod: string;
  asrMethod: string;
  summary: {
    earliestFajr: string;
    latestMaghrib: string;
    avgFastDurationHours: number;
    hijriMonthsSpanned: string[];
    specialEvents: Array<{ date: string; titleEn: string }>;
  };
  days: DailyPrayerEntry[];
}

function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 0;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

export function calculateMonthlyPrayerTimes(options: {
  year: number;
  month: number; // 1-12
  latitude: number;
  longitude: number;
  methodName?: string;
  asrMethod?: 'Shafi' | 'Hanafi';
  timezoneOffsetHours?: number;
}): MonthlyPrayerScheduleResult {
  const { year, month, latitude, longitude, methodName = 'UmmAlQura', asrMethod = 'Shafi', timezoneOffsetHours } = options;

  // Number of days in specified month
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthName = monthNames[month - 1] || 'Month';

  const days: DailyPrayerEntry[] = [];
  const hijriMonthSet = new Set<string>();
  const specialEvents: Array<{ date: string; titleEn: string }> = [];

  let minFajrMins = Infinity;
  let earliestFajrStr = '';
  let maxMaghribMins = -Infinity;
  let latestMaghribStr = '';
  let totalFastMinutes = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const padM = String(month).padStart(2, '0');
    const padD = String(d).padStart(2, '0');
    const dateStr = `${year}-${padM}-${padD}`;
    const dateObj = new Date(Date.UTC(year, month - 1, d, 12, 0, 0));

    const prayer: PrayerTimesResult = calculatePrayerTimes(dateObj, latitude, longitude, methodName, asrMethod, timezoneOffsetHours);
    const hijri: HijriDateResult = convertHijri(dateObj);

    hijriMonthSet.add(`${hijri.hijriDate.monthNameEn} ${hijri.hijriDate.year} AH`);

    const fajrMins = parseTimeToMinutes(prayer.schedule.fajr);
    const maghribMins = parseTimeToMinutes(prayer.schedule.maghrib);
    const fastDurationMins = Math.max(0, maghribMins - fajrMins);
    totalFastMinutes += fastDurationMins;

    if (fajrMins < minFajrMins) {
      minFajrMins = fajrMins;
      earliestFajrStr = prayer.schedule.fajr;
    }
    if (maghribMins > maxMaghribMins) {
      maxMaghribMins = maghribMins;
      latestMaghribStr = prayer.schedule.maghrib;
    }

    const fastH = Math.floor(fastDurationMins / 60);
    const fastM = fastDurationMins % 60;
    const formattedFast = `${fastH}h ${fastM}m`;

    if (hijri.event) {
      specialEvents.push({ date: dateStr, titleEn: hijri.event.titleEn });
    }

    days.push({
      day: d,
      date: dateStr,
      fajr: prayer.schedule.fajr,
      sunrise: prayer.schedule.sunrise,
      dhuhr: prayer.schedule.dhuhr,
      asr: prayer.schedule.asr,
      maghrib: prayer.schedule.maghrib,
      isha: prayer.schedule.isha,
      fastDurationMinutes: fastDurationMins,
      formattedFastDuration: formattedFast,
      hijriDate: hijri.hijriDate.formattedEn,
      event: hijri.event ? hijri.event.titleEn : null
    });
  }

  const avgFastDurationHours = Math.round((totalFastMinutes / daysInMonth / 60) * 10) / 10;
  const resolvedTz = typeof timezoneOffsetHours === 'number' ? timezoneOffsetHours : calculatePrayerTimes(new Date(Date.UTC(year, month - 1, 1)), latitude, longitude).timezoneOffsetHours;

  return {
    year,
    month,
    monthName,
    daysCount: daysInMonth,
    coordinates: { latitude, longitude },
    timezoneOffsetHours: resolvedTz,
    calculationMethod: methodName,
    asrMethod,
    summary: {
      earliestFajr: earliestFajrStr,
      latestMaghrib: latestMaghribStr,
      avgFastDurationHours,
      hijriMonthsSpanned: Array.from(hijriMonthSet),
      specialEvents
    },
    days
  };
}
