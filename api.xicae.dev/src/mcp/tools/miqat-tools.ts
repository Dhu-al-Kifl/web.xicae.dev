import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  calculatePrayerTimes,
  calculateQibla,
  convertHijri,
  calculateCrescentVisibility,
  calculateSunPosition
} from '../../engines/miqat/celestial';
import { resolveLocation } from '../../engines/miqat/city-resolver';
import { calculateMonthlyPrayerTimes } from '../../engines/miqat/monthly-schedule';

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

function normalizeTime24(timeStr: string): string {
  const totalMins = parseTimeToMinutes(timeStr);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function normalizeTime12(timeStr: string): string {
  const totalMins = parseTimeToMinutes(timeStr);
  let h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function registerMiqatTools(server: McpServer) {
  // 1. Daily Islamic Prayer Times & Suhoor/Iftar Schedule
  server.tool(
    'miqat_get_prayer_times',
    'Calculate verified daily Islamic prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha), Suhoor end, Iftar time, fasting duration, and Qibla bearing. Accepts global city names or postal codes (e.g. "London", "New York", "Dubai", "Tokyo") with zero manual coordinates needed.',
    {
      city_or_pin_code: z.string().optional().describe('City name or postal code (e.g. "London", "New York", "Dubai", "Tokyo", "Istanbul"). Automatically resolves coordinates, timezone, calculation method, and Asr school.'),
      latitude: z.number().min(-90).max(90).optional().describe('Observer latitude in decimal degrees (optional if location is provided)'),
      longitude: z.number().min(-180).max(180).optional().describe('Observer longitude in decimal degrees (optional if location is provided)'),
      date: z.string().optional().describe('Date in YYYY-MM-DD format (defaults to current date)'),
      calculation_method: z.enum(['UmmAlQura', 'MuslimWorldLeague', 'ISNA', 'Egyptian', 'Karachi', 'Tehran']).optional().describe('Standard juristic convention. If omitted, automatically recommended based on geographic region.'),
      asr_school: z.enum(['Shafi', 'Hanafi']).optional().describe('Asr shadow ratio standard (Shafi=1x shadow, Hanafi=2x shadow). If omitted, automatically recommended by region.'),
      timezone_offset: z.number().min(-12).max(14).optional().describe('Timezone offset in hours from UTC (e.g. 0 for UTC, -5 for EST, 4 for GST). If omitted, automatically determined.')
    },
    async ({ city_or_pin_code, latitude, longitude, date, calculation_method, asr_school, timezone_offset }) => {
      let resolvedLat = latitude;
      let resolvedLon = longitude;
      let resolvedTz = timezone_offset;
      let resolvedMethod = calculation_method;
      let resolvedAsr = asr_school;
      let locationMeta: any = null;

      if (city_or_pin_code || (resolvedLat === undefined || resolvedLon === undefined)) {
        const loc = await resolveLocation(city_or_pin_code || '');
        locationMeta = loc;
        if (resolvedLat === undefined || resolvedLon === undefined) {
          resolvedLat = loc.latitude;
          resolvedLon = loc.longitude;
        }
        if (resolvedTz === undefined) {
          resolvedTz = loc.timezoneOffsetHours;
        }
        if (!resolvedMethod) {
          resolvedMethod = loc.recommendedCalculationMethod;
        }
        if (!resolvedAsr) {
          resolvedAsr = loc.recommendedAsrSchool;
        }
      }

      const activeMethod = resolvedMethod || 'MuslimWorldLeague';
      const activeAsr = resolvedAsr || 'Shafi';
      const evalDate = date ? new Date(date) : new Date();

      const rawResult = calculatePrayerTimes(
        evalDate,
        resolvedLat!,
        resolvedLon!,
        activeMethod,
        activeAsr,
        resolvedTz
      );

      // Pre-calculate 12-hour and 24-hour formatted times
      const times12h: Record<string, string> = {
        fajr: normalizeTime12(rawResult.schedule.fajr),
        sunrise: normalizeTime12(rawResult.schedule.sunrise),
        dhuhr: normalizeTime12(rawResult.schedule.dhuhr),
        asr: normalizeTime12(rawResult.schedule.asr),
        maghrib: normalizeTime12(rawResult.schedule.maghrib),
        isha: normalizeTime12(rawResult.schedule.isha)
      };

      const times24h: Record<string, string> = {
        fajr: normalizeTime24(rawResult.schedule.fajr),
        sunrise: normalizeTime24(rawResult.schedule.sunrise),
        dhuhr: normalizeTime24(rawResult.schedule.dhuhr),
        asr: normalizeTime24(rawResult.schedule.asr),
        maghrib: normalizeTime24(rawResult.schedule.maghrib),
        isha: normalizeTime24(rawResult.schedule.isha)
      };

      // Pre-calculate fasting metrics (Suhoor cut-off is Fajr, Iftar is Maghrib)
      const fajrMins = parseTimeToMinutes(rawResult.schedule.fajr);
      const maghribMins = parseTimeToMinutes(rawResult.schedule.maghrib);
      let fastingDurationMinutes = maghribMins - fajrMins;
      if (fastingDurationMinutes < 0) fastingDurationMinutes += 24 * 60;
      const fastingHours = Math.floor(fastingDurationMinutes / 60);
      const fastingRemainderMins = fastingDurationMinutes % 60;

      // Integrated Qibla bearing
      const qiblaResult = calculateQibla(resolvedLat!, resolvedLon!);

      // Gregorian and Hijri info
      const hijriInfo = convertHijri(evalDate);

      // Human readable summary
      const locationLabel = locationMeta ? `${locationMeta.name}, ${locationMeta.country}` : `Coordinates (${resolvedLat}, ${resolvedLon})`;
      const fallbackWarning = locationMeta?.fallbackOccurred
        ? ` (Notice: Could not resolve exact match for "${city_or_pin_code}". Showing timetable for Makkah as default fallback).`
        : '';
      const summary = `Prayer schedule for ${locationLabel} on ${rawResult.date}: Fajr (Suhoor End) ${times12h.fajr}, Sunrise ${times12h.sunrise}, Dhuhr ${times12h.dhuhr}, Asr ${times12h.asr} (${activeAsr}), Maghrib (Iftar) ${times12h.maghrib}, Isha ${times12h.isha}. Fasting duration is ${fastingHours}h ${fastingRemainderMins}m. Qibla bearing is ${qiblaResult.bearingDeg}° (${qiblaResult.compassDirection}).${fallbackWarning}`;

      const response = {
        location: {
          query: city_or_pin_code || null,
          displayName: locationMeta ? locationMeta.name : 'Custom Coordinates',
          country: locationMeta ? locationMeta.country : null,
          countryCode: locationMeta ? locationMeta.countryCode : null,
          latitude: resolvedLat,
          longitude: resolvedLon,
          timezoneOffsetHours: resolvedTz,
          source: locationMeta ? locationMeta.source : 'explicit_coordinates',
          resolvedCity: locationMeta ? locationMeta.name : 'Custom Coordinates',
          fallbackOccurred: Boolean(locationMeta?.fallbackOccurred),
          warning: locationMeta?.fallbackOccurred ? `Could not find exact match for "${city_or_pin_code}". Showing Holy Makkah as default.` : null
        },
        date: {
          gregorian: rawResult.date,
          hijri: hijriInfo.hijriDate.formattedEn,
          islamicEvent: hijriInfo.event ? hijriInfo.event.titleEn : null,
          moonPhase: {
            name: hijriInfo.moonPhase.nameEn,
            illuminationPct: hijriInfo.moonPhase.illuminationPct,
            symbol: hijriInfo.moonPhase.symbol
          }
        },
        calculationSettings: {
          method: activeMethod,
          asrSchool: activeAsr
        },
        prayerTimes: times24h,
        timings: times24h,
        prayerTimes24h: times24h,
        prayerTimes12h: times12h,
        fasting: {
          suhoorCutoff: times24h.fajr,
          suhoorCutoff12h: times12h.fajr,
          iftarTime: times24h.maghrib,
          iftarTime12h: times12h.maghrib,
          fastingDurationMinutes,
          fastingDurationFormatted: `${fastingHours}h ${fastingRemainderMins}m`
        },
        qibla: {
          bearingDegrees: qiblaResult.bearingDeg,
          compassQuadrant: qiblaResult.compassDirection,
          distanceKm: qiblaResult.distanceKm,
          distanceMiles: Math.round(qiblaResult.distanceKm * 0.621371)
        },
        humanSummary: summary
      };

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(response, null, 2)
          }
        ]
      };
    }
  );

  // 2. Kaaba Qibla Azimuth & Geodesic Vector
  server.tool(
    'miqat_calculate_qibla_vector',
    'Calculate Great Circle geodesic forward azimuth bearing in degrees, compass quadrant, and distance in km from any global city, postal code, or latitude/longitude to the Kaaba in Mecca.',
    {
      city_or_pin_code: z.string().optional().describe('City name or postal code (e.g. "London", "New York", "Dubai", "Tokyo")'),
      latitude: z.number().min(-90).max(90).optional().describe('Observer latitude in decimal degrees'),
      longitude: z.number().min(-180).max(180).optional().describe('Observer longitude in decimal degrees')
    },
    async ({ city_or_pin_code, latitude, longitude }) => {
      let resolvedLat = latitude;
      let resolvedLon = longitude;
      let locMeta: any = null;

      if (city_or_pin_code || (resolvedLat === undefined || resolvedLon === undefined)) {
        locMeta = await resolveLocation(city_or_pin_code || '');
        if (resolvedLat === undefined || resolvedLon === undefined) {
          resolvedLat = locMeta.latitude;
          resolvedLon = locMeta.longitude;
        }
      }

      const result = calculateQibla(resolvedLat!, resolvedLon!);
      const response = {
        location: {
          displayName: locMeta ? locMeta.name : `Coordinates (${resolvedLat}, ${resolvedLon})`,
          country: locMeta ? locMeta.country : null,
          latitude: resolvedLat,
          longitude: resolvedLon
        },
        qiblaBearingDeg: result.bearingDeg,
        compassDirection: result.compassDirection,
        qibla: {
          bearingDegrees: result.bearingDeg,
          compassDirection: result.compassDirection,
          distanceKm: result.distanceKm,
          distanceMiles: Math.round(result.distanceKm * 0.621371),
          kaabaCoordinates: result.kaabaCoordinates
        },
        compassInstruction: `Align compass face north (0°), then rotate clockwise to ${result.bearingDeg}° (${result.compassDirection}). The Kaaba is ${result.distanceKm.toLocaleString()} km away.`
      };

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(response, null, 2)
          }
        ]
      };
    }
  );

  // 3. Hijri Calendar Conversion & Moon Phase
  server.tool(
    'miqat_convert_hijri_date',
    'Convert between Gregorian date and Umm al-Qura Islamic Hijri calendar with moon phase illumination, Islamic month details, and holiday detection.',
    {
      date: z.string().optional().describe('Gregorian date in YYYY-MM-DD format (defaults to today)'),
      offset_days: z.number().min(-2).max(2).optional().describe('Astronomical moon sighting manual offset (-2 to +2 days)')
    },
    async ({ date, offset_days }) => {
      const result = convertHijri(date || new Date(), offset_days || 0);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              hijri: result.hijriDate,
              moonPhase: result.moonPhase
            }, null, 2)
          }
        ]
      };
    }
  );

  // 4. Crescent Moon Visibility (Odeh & Yallop Criteria)
  server.tool(
    'miqat_crescent_visibility',
    'Calculate astronomical lunar crescent visibility score using Odeh and Yallop criteria, moon lag time after sunset, topocentric altitude, elongation angle, and visibility classification (Zone A to Zone D) for Eid and Islamic month starts.',
    {
      city_or_pin_code: z.string().optional().describe('City name or postal code (e.g. "London", "Dubai", "New York")'),
      latitude: z.number().min(-90).max(90).optional().describe('Observer latitude in decimal degrees'),
      longitude: z.number().min(-180).max(180).optional().describe('Observer longitude in decimal degrees'),
      date: z.string().optional().describe('Date in YYYY-MM-DD format (defaults to current date)')
    },
    async ({ city_or_pin_code, latitude, longitude, date }) => {
      let resolvedLat = latitude;
      let resolvedLon = longitude;
      let locMeta: any = null;

      if (city_or_pin_code || (resolvedLat === undefined || resolvedLon === undefined)) {
        locMeta = await resolveLocation(city_or_pin_code || '');
        if (resolvedLat === undefined || resolvedLon === undefined) {
          resolvedLat = locMeta.latitude;
          resolvedLon = locMeta.longitude;
        }
      }

      const result = calculateCrescentVisibility(date || new Date(), resolvedLat!, resolvedLon!);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              location: locMeta ? { name: locMeta.name, country: locMeta.country, latitude: resolvedLat, longitude: resolvedLon } : { latitude: resolvedLat, longitude: resolvedLon },
              ...result,
              visibilityAssessment: result.visibilityZone,
              solarEphemeris: {
                moonAltitudeDeg: result.moonAltitudeDeg,
                elongationDeg: result.elongationDeg,
                lagTimeMinutes: result.lagTimeMinutes
              }
            }, null, 2)
          }
        ]
      };
    }
  );

  // 5. Real-Time Solar Position & Shadow Ratio
  server.tool(
    'miqat_sun_position_now',
    'Calculate instantaneous solar altitude angle, solar azimuth bearing, solar zenith angle, equation of time, declination, and sundial shadow length multiplier for any global observer coordinates or city.',
    {
      city_or_pin_code: z.string().optional().describe('City name or postal code (e.g. "London", "Dubai", "Tokyo")'),
      latitude: z.number().min(-90).max(90).optional().describe('Observer latitude in decimal degrees'),
      longitude: z.number().min(-180).max(180).optional().describe('Observer longitude in decimal degrees'),
      date: z.string().optional().describe('Date and time in ISO format or YYYY-MM-DD (defaults to now)')
    },
    async ({ city_or_pin_code, latitude, longitude, date }) => {
      let resolvedLat = latitude;
      let resolvedLon = longitude;
      let locMeta: any = null;

      if (city_or_pin_code || (resolvedLat === undefined || resolvedLon === undefined)) {
        locMeta = await resolveLocation(city_or_pin_code || '');
        if (resolvedLat === undefined || resolvedLon === undefined) {
          resolvedLat = locMeta.latitude;
          resolvedLon = locMeta.longitude;
        }
      }

      const result = calculateSunPosition(date || new Date(), resolvedLat!, resolvedLon!);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              location: locMeta ? { name: locMeta.name, country: locMeta.country, latitude: resolvedLat, longitude: resolvedLon } : { latitude: resolvedLat, longitude: resolvedLon },
              ...result,
              altitudeDeg: result.solarAltitudeDeg,
              azimuthDeg: result.solarAzimuthDeg
            }, null, 2)
          }
        ]
      };
    }
  );

  // 6. Full 30-Day Monthly & Ramadan Prayer Schedule
  server.tool(
    'miqat_get_monthly_schedule',
    'Generate verified 30-day monthly Islamic prayer calendars (Ramadan timetables, daily Fajr-to-Maghrib fasting hours, Hijri lunar dates, Islamic holiday events, and monthly solar ephemeris). Accepts any city name or postal code.',
    {
      city_or_pin_code: z.string().optional().describe('City name or postal code (e.g. "London", "Dubai", "New York", "Istanbul")'),
      latitude: z.number().min(-90).max(90).optional().describe('Observer latitude in decimal degrees'),
      longitude: z.number().min(-180).max(180).optional().describe('Observer longitude in decimal degrees'),
      year: z.number().min(1900).max(2100).optional().describe('Calendar year (e.g. 2026, 2027). Defaults to current year.'),
      month: z.number().min(1).max(12).optional().describe('Calendar month (1 for January to 12 for December). Defaults to current month.'),
      calculation_method: z.enum(['UmmAlQura', 'MuslimWorldLeague', 'ISNA', 'Egyptian', 'Karachi', 'Tehran']).optional().describe('Standard juristic convention'),
      asr_school: z.enum(['Shafi', 'Hanafi']).optional().describe('Asr shadow ratio standard (Shafi=1x shadow, Hanafi=2x shadow)'),
      timezone_offset: z.number().min(-12).max(14).optional().describe('Timezone offset in hours from UTC')
    },
    async ({ city_or_pin_code, latitude, longitude, year, month, calculation_method, asr_school, timezone_offset }) => {
      let resolvedLat = latitude;
      let resolvedLon = longitude;
      let resolvedTz = timezone_offset;
      let resolvedMethod = calculation_method;
      let resolvedAsr = asr_school;
      let locationMeta: any = null;

      if (city_or_pin_code || (resolvedLat === undefined || resolvedLon === undefined)) {
        const loc = await resolveLocation(city_or_pin_code || '');
        locationMeta = loc;
        if (resolvedLat === undefined || resolvedLon === undefined) {
          resolvedLat = loc.latitude;
          resolvedLon = loc.longitude;
        }
        if (resolvedTz === undefined) {
          resolvedTz = loc.timezoneOffsetHours;
        }
        if (!resolvedMethod) {
          resolvedMethod = loc.recommendedCalculationMethod;
        }
        if (!resolvedAsr) {
          resolvedAsr = loc.recommendedAsrSchool;
        }
      }

      const now = new Date();
      const targetYear = year || now.getFullYear();
      const targetMonth = month || (now.getMonth() + 1);

      const schedule = calculateMonthlyPrayerTimes({
        year: targetYear,
        month: targetMonth,
        latitude: resolvedLat!,
        longitude: resolvedLon!,
        methodName: resolvedMethod || 'MuslimWorldLeague',
        asrMethod: resolvedAsr || 'Shafi',
        timezoneOffsetHours: resolvedTz
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              location: locationMeta ? {
                city: locationMeta.name,
                country: locationMeta.country,
                countryCode: locationMeta.countryCode,
                latitude: resolvedLat,
                longitude: resolvedLon
              } : { latitude: resolvedLat, longitude: resolvedLon },
              ...schedule
            }, null, 2)
          }
        ]
      };
    }
  );
}
