import {
  computePrayerTimes,
  getHijriDate,
  getQiblaDirection,
  getSunPosition,
  hijriToGregorian,
} from '../utils/islamic-engine.js';

type McpEntry = Record<string, unknown>;

function registerMcp(tools: McpEntry[]): void {
  const w = window as unknown as {
    __XICAE_MCP__?: { registerSiteTools?: (t: McpEntry[]) => void };
    __XICAE_PENDING_SITE_TOOLS__?: McpEntry[];
  };
  if (w.__XICAE_MCP__?.registerSiteTools) w.__XICAE_MCP__.registerSiteTools(tools);
  else (w.__XICAE_PENDING_SITE_TOOLS__ = w.__XICAE_PENDING_SITE_TOOLS__ || []).push(...tools);
}

export function initMiqatMcp(): void {
  if (typeof window === 'undefined') return;

  const tools: McpEntry[] = [
    {
      name: 'miqat_get_schedule',
      description: 'Read current location and rendered prayer/Hijri schedule from the Miqat DOM.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        const main = document.getElementById('miqat-main-content');
        return {
          url: window.location.href,
          savedLocation: localStorage.getItem('miqat_location') || localStorage.getItem('selected_city') || null,
          renderedText: (main || document.body).innerText.slice(0, 4000),
        };
      },
    },
    {
      name: 'miqat_compute_times',
      description: 'Compute exact solar prayer times directly in-browser for any lat/lon, date, timezone offset, and method.',
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: 'object',
        required: ['lat', 'lon'],
        properties: {
          lat: { type: 'number' },
          lon: { type: 'number' },
          date: { type: 'string', description: 'ISO date string (defaults to today).' },
          tzOffsetHours: { type: 'number', description: 'UTC offset hours (default 0).' },
          asrMethod: { type: 'string', enum: ['standard', 'hanafi'] },
          method: { type: 'string', description: 'UmmAlQura, MWL, ISNA, Egypt, Karachi' },
        },
      },
      execute: (args: Record<string, unknown>) => {
        const dt = args.date ? new Date(String(args.date)) : new Date();
        const lat = Number(args.lat);
        const lon = Number(args.lon);
        const tz = typeof args.tzOffsetHours === 'number' ? args.tzOffsetHours : 0;
        const asr = args.asrMethod === 'hanafi' ? 'hanafi' : 'standard';
        const method = typeof args.method === 'string' ? args.method : 'UmmAlQura';
        return computePrayerTimes(dt, lat, lon, tz, asr, 'UTC', method);
      },
    },
    {
      name: 'miqat_hijri_convert',
      description: 'Convert Gregorian date (ISO or year/month/day) to Hijri, or Hijri (hijriYear/hijriMonth/hijriDay) to Gregorian.',
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: 'object',
        properties: {
          date: { type: 'string' },
          year: { type: 'number' },
          month: { type: 'number' },
          day: { type: 'number' },
          hijriYear: { type: 'number' },
          hijriMonth: { type: 'number' },
          hijriDay: { type: 'number' },
        },
      },
      execute: (args: Record<string, unknown>) => {
        if (typeof args.hijriYear === 'number' && typeof args.hijriMonth === 'number' && typeof args.hijriDay === 'number') {
          const gDate = hijriToGregorian(args.hijriYear, args.hijriMonth, args.hijriDay);
          return {
            gregorianIso: gDate.toISOString().slice(0, 10),
            gregorian: { year: gDate.getUTCFullYear(), month: gDate.getUTCMonth() + 1, day: gDate.getUTCDate() },
            hijri: { year: args.hijriYear, month: args.hijriMonth, day: args.hijriDay },
          };
        }
        const dt =
          typeof args.year === 'number' && typeof args.month === 'number' && typeof args.day === 'number'
            ? new Date(Date.UTC(args.year, args.month - 1, args.day, 12, 0, 0))
            : args.date
            ? new Date(String(args.date))
            : new Date();
        const hijri = getHijriDate(dt, { timeZone: 'UTC' });
        return {
          gregorianIso: dt.toISOString().slice(0, 10),
          hijri,
        };
      },
    },
    {
      name: 'miqat_qibla',
      description: 'Calculate great-circle Qibla bearing and solar position for given coordinates.',
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: 'object',
        required: ['lat', 'lon'],
        properties: { lat: { type: 'number' }, lon: { type: 'number' } },
      },
      execute: (args: Record<string, unknown>) => {
        const lat = Number(args.lat);
        const lon = Number(args.lon);
        return {
          qibla: getQiblaDirection(lat, lon),
          sunNow: getSunPosition(new Date(), lat, lon),
        };
      },
    },
  ];

  registerMcp(tools);
}

initMiqatMcp();
