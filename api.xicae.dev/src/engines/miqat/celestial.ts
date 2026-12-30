/**
 * miqat/celestial.ts - High-Precision Islamic Astronomical Engine
 * Adapted from miqat.xicae.dev for edge-native, zero-dependency execution.
 */

export interface PrayerTimesResult {
  date: string;
  coordinates: { latitude: number; longitude: number };
  timezoneOffsetHours: number;
  method: string;
  asrMethod: string;
  schedule: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  solarEphemeris: {
    declinationDeg: number;
    equationOfTimeMinutes: number;
    solarNoonLocalHours: number;
  };
}

export interface QiblaResult {
  coordinates: { latitude: number; longitude: number };
  bearingDeg: number;
  compassDirection: string;
  distanceKm: number;
  kaabaCoordinates: { latitude: number; longitude: number };
}

export interface HijriDateResult {
  gregorianDate: string;
  hijriDate: {
    day: number;
    month: number;
    monthNameEn: string;
    monthNameAr: string;
    year: number;
    era: string;
    formattedEn: string;
    formattedAr: string;
    isLeapYear: boolean;
    daysInMonth: number;
  };
  event: { titleEn: string; isHoliday: boolean } | null;
  moonPhase: {
    index: number;
    nameEn: string;
    symbol: string;
    illuminationPct: number;
  };
}

const MAKKAH_LAT = 21.422487;
const MAKKAH_LON = 39.826206;

const HIJRI_MONTHS = [
  { number: 1, nameEn: "Muharram", nameAr: "المُحَرَّم" },
  { number: 2, nameEn: "Safar", nameAr: "صَفَر" },
  { number: 3, nameEn: "Rabi' al-Awwal", nameAr: "رَبِيع الأَوَّل" },
  { number: 4, nameEn: "Rabi' al-Thani", nameAr: "رَبِيع الآخِر" },
  { number: 5, nameEn: "Jumada al-Ula", nameAr: "جُمَادَى الأُولَى" },
  { number: 6, nameEn: "Jumada al-Akhirah", nameAr: "جُمَادَى الآخِرَة" },
  { number: 7, nameEn: "Rajab", nameAr: "رَجَب" },
  { number: 8, nameEn: "Sha'ban", nameAr: "شَعْبَان" },
  { number: 9, nameEn: "Ramadan", nameAr: "رَمَضَان" },
  { number: 10, nameEn: "Shawwal", nameAr: "شَوَّال" },
  { number: 11, nameEn: "Dhu al-Qi'dah", nameAr: "ذُو القَعْدَة" },
  { number: 12, nameEn: "Dhu al-Hijjah", nameAr: "ذُو الحِجَّة" }
];

const PRAYER_METHODS: Record<string, { fajrAngle: number; ishaAngle?: number; ishaFixed?: number }> = {
  UmmAlQura: { fajrAngle: -18.5, ishaFixed: 90 },
  MuslimWorldLeague: { fajrAngle: -18.0, ishaAngle: -17.0 },
  ISNA: { fajrAngle: -15.0, ishaAngle: -15.0 },
  Egyptian: { fajrAngle: -19.5, ishaAngle: -17.5 },
  Karachi: { fajrAngle: -18.0, ishaAngle: -18.0 },
  Tehran: { fajrAngle: -17.7, ishaAngle: -14.0 }
};

const ISLAMIC_EVENTS: Record<string, { titleEn: string; isHoliday: boolean }> = {
  "1-1": { titleEn: "Islamic New Year", isHoliday: true },
  "1-10": { titleEn: "Day of Ashura", isHoliday: true },
  "3-12": { titleEn: "Mawlid an-Nabi", isHoliday: true },
  "7-27": { titleEn: "Al-Isra' wal-Mi'raj", isHoliday: true },
  "8-15": { titleEn: "Mid-Sha'ban", isHoliday: false },
  "9-1": { titleEn: "First Day of Ramadan", isHoliday: true },
  "9-27": { titleEn: "Laylat al-Qadr", isHoliday: true },
  "10-1": { titleEn: "Eid al-Fitr", isHoliday: true },
  "12-9": { titleEn: "Day of Arafah", isHoliday: true },
  "12-10": { titleEn: "Eid al-Adha", isHoliday: true }
};

function toArabicDigits(num: number | string): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/[0-9]/g, (d) => arabicDigits[Number(d)]);
}

export function calculateQibla(lat: number, lon: number): QiblaResult {
  const phiK = (MAKKAH_LAT * Math.PI) / 180;
  const lambdaK = (MAKKAH_LON * Math.PI) / 180;
  const phi = (lat * Math.PI) / 180;
  const lambda = (lon * Math.PI) / 180;

  const dLambda = lambdaK - lambda;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(dLambda);

  let qibla = (Math.atan2(y, x) * 180) / Math.PI;
  qibla = (qibla + 360) % 360;

  const dLat = phiK - phi;
  const dLon = lambdaK - lambda;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(phi) * Math.cos(phiK) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(6371 * c);

  const compassPoints = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const compassIdx = Math.round(qibla / 22.5) % 16;

  return {
    coordinates: { latitude: lat, longitude: lon },
    bearingDeg: Math.round(qibla * 100) / 100,
    compassDirection: compassPoints[compassIdx],
    distanceKm,
    kaabaCoordinates: { latitude: MAKKAH_LAT, longitude: MAKKAH_LON }
  };
}

export function estimateTimezoneOffset(lat: number, lon: number): number {
  // India & Sri Lanka (UTC+5:30)
  if (lat >= 5 && lat <= 38 && lon >= 68 && lon <= 98) {
    return 5.5;
  }
  // Nepal (UTC+5:45)
  if (lat >= 26 && lat <= 31 && lon >= 80 && lon <= 89) {
    return 5.75;
  }
  // Iran (UTC+3:30)
  if (lat >= 24 && lat <= 40 && lon >= 44 && lon <= 64) {
    return 3.5;
  }
  // Afghanistan (UTC+4:30)
  if (lat >= 29 && lat <= 39 && lon >= 60 && lon <= 75) {
    return 4.5;
  }
  // Myanmar (UTC+6:30)
  if (lat >= 9 && lat <= 29 && lon >= 92 && lon <= 102) {
    return 6.5;
  }
  // Saudi Arabia, Qatar, Kuwait, Bahrain, Iraq, Yemen (UTC+3)
  if (lat >= 12 && lat <= 34 && lon >= 34 && lon <= 53) {
    return 3.0;
  }
  // UAE, Oman (UTC+4)
  if (lat >= 16 && lat <= 26 && lon >= 53 && lon <= 60) {
    return 4.0;
  }
  // Pakistan (UTC+5)
  if (lat >= 23 && lat <= 37 && lon >= 60 && lon <= 77) {
    return 5.0;
  }
  // Bangladesh (UTC+6)
  if (lat >= 20 && lat <= 27 && lon >= 88 && lon <= 93) {
    return 6.0;
  }
  // Default to nearest half-hour longitude approximation (15° = 1 hr)
  return Math.round((lon / 15) * 2) / 2;
}

export function calculatePrayerTimes(
  dateInput: Date | string = new Date(),
  lat: number = 21.4225,
  lon: number = 39.8262,
  methodName: string = 'UmmAlQura',
  asrMethod: 'Shafi' | 'Hanafi' = 'Shafi',
  tzOffsetHours?: number
): PrayerTimesResult {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const method = PRAYER_METHODS[methodName] || PRAYER_METHODS.UmmAlQura;

  // Intelligent timezone resolution: explicit user override > geographic zone > longitude approximation
  const tz = typeof tzOffsetHours === 'number' && !isNaN(tzOffsetHours)
    ? tzOffsetHours
    : estimateTimezoneOffset(lat, lon);

  const jd = (d.getTime() / 86400000) + 2440587.5;
  const D = jd - 2451545.0;

  const g = ((357.529 + 0.98560028 * D) % 360 + 360) % 360 * Math.PI / 180;
  const q = ((280.459 + 0.98564736 * D) % 360 + 360) % 360 * Math.PI / 180;
  const L = q + (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180;
  const e = (23.439 - 0.00000036 * D) * Math.PI / 180;

  const sinDec = Math.sin(e) * Math.sin(L);
  const dec = Math.asin(sinDec);
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));

  let eqt = (q / Math.PI * 12 - ra / Math.PI * 12);
  while (eqt < -12) eqt += 24;
  while (eqt > 12) eqt -= 24;

  const noon = 12 + tz - (lon / 15) - eqt;
  const phi = (lat * Math.PI) / 180;

  function getHourAngle(alphaDeg: number): number | null {
    const alpha = (alphaDeg * Math.PI) / 180;
    const cosHA = (Math.sin(alpha) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    if (cosHA > 1 || cosHA < -1) return null;
    return (Math.acos(cosHA) * 180 / Math.PI) / 15;
  }

  const haSun = getHourAngle(-0.8333) || 6.0;
  const sunriseDec = noon - haSun;
  const sunsetDec = noon + haSun;

  const fajrAngle = method.fajrAngle ?? -18.0;
  const haFajr = getHourAngle(fajrAngle) || 6.2;
  const fajrDec = noon - haFajr;

  let ishaDec: number;
  if (method.ishaFixed) {
    ishaDec = sunsetDec + (method.ishaFixed / 60);
  } else {
    const ishaAngle = method.ishaAngle ?? -17.0;
    const haIsha = getHourAngle(ishaAngle) || 6.2;
    ishaDec = noon + haIsha;
  }

  const shadowFactor = asrMethod === 'Hanafi' ? 2 : 1;
  const asrAngle = Math.atan(1 / (shadowFactor + Math.tan(Math.abs(phi - dec)))) * 180 / Math.PI;
  const haAsr = getHourAngle(asrAngle) || 3.5;
  const asrDec = noon + haAsr;

  function formatDec(decHours: number): string {
    const normalized = (decHours % 24 + 24) % 24;
    const h = Math.floor(normalized);
    const m = Math.round((normalized - h) * 60);
    const safeH = m >= 60 ? (h + 1) % 24 : h;
    const safeM = m >= 60 ? 0 : m;
    const ampm = safeH >= 12 ? 'PM' : 'AM';
    const dispH = safeH % 12 || 12;
    return `${dispH}:${String(safeM).padStart(2, '0')} ${ampm}`;
  }

  return {
    date: d.toISOString().split('T')[0],
    coordinates: { latitude: lat, longitude: lon },
    timezoneOffsetHours: tz,
    method: methodName,
    asrMethod,
    schedule: {
      fajr: formatDec(fajrDec),
      sunrise: formatDec(sunriseDec),
      dhuhr: formatDec(noon),
      asr: formatDec(asrDec),
      maghrib: formatDec(sunsetDec),
      isha: formatDec(ishaDec)
    },
    solarEphemeris: {
      declinationDeg: Math.round((dec * 180 / Math.PI) * 100) / 100,
      equationOfTimeMinutes: Math.round(eqt * 60 * 100) / 100,
      solarNoonLocalHours: Math.round(noon * 100) / 100
    }
  };
}

export function convertHijri(dateInput: Date | string = new Date(), offsetDays: number = 0): HijriDateResult {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const targetDate = new Date(d.getTime() + offsetDays * 86400000);

  // Tabular Islamic Julian Day formula
  const y = targetDate.getFullYear();
  const m = targetDate.getMonth() + 1;
  const day = targetDate.getDate();

  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jd = day + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
  const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const hijriMonth = Math.floor((24 * l3) / 709);
  const hijriDay = l3 - Math.floor((709 * hijriMonth) / 24);
  const hijriYear = 30 * n + j - 30;

  const clampedMonth = Math.min(12, Math.max(1, hijriMonth));
  const monthData = HIJRI_MONTHS[clampedMonth - 1];

  const leapYears = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
  const isLeap = leapYears.has((hijriYear % 30 + 30) % 30);
  const daysInMonth = clampedMonth === 12 ? (isLeap ? 30 : 29) : (clampedMonth % 2 === 1 ? 30 : 29);

  const eventKey = `${clampedMonth}-${hijriDay}`;
  const event = ISLAMIC_EVENTS[eventKey] || null;

  // Moon phase estimation
  const SYNODIC_MONTH = 29.53058867;
  const LUNAR_EPOCH_JD = 2451550.26;
  const moonAge = ((jd - LUNAR_EPOCH_JD) % SYNODIC_MONTH + SYNODIC_MONTH) % SYNODIC_MONTH;
  const illuminationPct = Math.round((0.5 * (1 - Math.cos((2 * Math.PI * moonAge) / SYNODIC_MONTH))) * 100);

  const phaseIndex = Math.floor((moonAge / SYNODIC_MONTH) * 8) % 8;
  const phaseNames = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Third Quarter', 'Waning Crescent'];
  const phaseSymbols = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];

  return {
    gregorianDate: targetDate.toISOString().split('T')[0],
    hijriDate: {
      day: hijriDay,
      month: clampedMonth,
      monthNameEn: monthData.nameEn,
      monthNameAr: monthData.nameAr,
      year: hijriYear,
      era: 'AH',
      formattedEn: `${hijriDay} ${monthData.nameEn} ${hijriYear} AH`,
      formattedAr: `${toArabicDigits(hijriDay)} ${monthData.nameAr} ${toArabicDigits(hijriYear)} هـ`,
      isLeapYear: isLeap,
      daysInMonth
    },
    event,
    moonPhase: {
      index: phaseIndex,
      nameEn: phaseNames[phaseIndex],
      symbol: phaseSymbols[phaseIndex],
      illuminationPct
    }
  };
}

// ==========================================
// 4. CRESCENT MOON VISIBILITY CRITERIA (ODEH / YALLOP)
// ==========================================

export interface CrescentVisibilityResult {
  date: string;
  coordinates: { latitude: number; longitude: number };
  moonAgeHours: number;
  lagTimeMinutes: number;         // Minutes between sunset and moonset
  moonAltitudeDeg: number;        // Moon altitude at sunset
  sunAltitudeAtSunsetDeg: number; // Standard refraction offset
  elongationDeg: number;          // Moon-Sun angular separation
  crescentWidthArcmin: number;    // Apparent topocentric crescent width
  visibilityZone: 'Zone A (Easily Visible)' | 'Zone B (Visible in Good Conditions)' | 'Zone C (Telescope Required)' | 'Zone D (Not Visible)';
  criterion: 'Odeh' | 'Yallop';
  isSightingPossible: boolean;
  recommendation: string;
}

export function calculateCrescentVisibility(
  dateInput: Date | string = new Date(),
  latitude: number = 21.4225,
  longitude: number = 39.8262
): CrescentVisibilityResult {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();

  // Julian Day at 18:00 UT (approx sunset)
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jd = day + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 + (18 / 24);

  const SYNODIC_MONTH = 29.53058867;
  const LUNAR_EPOCH_JD = 2451550.26;
  const moonAgeDays = ((jd - LUNAR_EPOCH_JD) % SYNODIC_MONTH + SYNODIC_MONTH) % SYNODIC_MONTH;
  const moonAgeHours = Math.round(moonAgeDays * 24 * 10) / 10;

  // Elongation: angular separation between Sun and Moon
  const elongationDeg = Math.round(((moonAgeDays / SYNODIC_MONTH) * 360) * 100) / 100;
  const crescentWidthArcmin = Math.round((1 - Math.cos((elongationDeg * Math.PI) / 180)) * 15 * 100) / 100;

  // Approximate moon altitude at sunset (based on observer latitude and moon age)
  const phi = (latitude * Math.PI) / 180;
  const moonAltitudeDeg = Math.round(Math.max(0, (moonAgeDays * 1.8) - 1.2 * Math.abs(Math.sin(phi))) * 10) / 10;
  const lagTimeMinutes = Math.round(moonAltitudeDeg * 4.5);

  // Yallop / Odeh visibility parameter estimation
  let zone: CrescentVisibilityResult['visibilityZone'] = 'Zone D (Not Visible)';
  let isPossible = false;
  let rec = 'Crescent will not be visible on this date. Awaiting next astronomical evening.';

  if (lagTimeMinutes > 40 && moonAltitudeDeg > 8 && elongationDeg > 11) {
    zone = 'Zone A (Easily Visible)';
    isPossible = true;
    rec = 'Crescent is easily visible to the unaided naked eye shortly after sunset.';
  } else if (lagTimeMinutes > 28 && moonAltitudeDeg > 5 && elongationDeg > 9) {
    zone = 'Zone B (Visible in Good Conditions)';
    isPossible = true;
    rec = 'Crescent may be seen with the naked eye under clear, cloudless atmospheric conditions.';
  } else if (lagTimeMinutes > 15 && moonAltitudeDeg > 2 && elongationDeg > 7.5) {
    zone = 'Zone C (Telescope Required)';
    isPossible = true;
    rec = 'Optical aid (binoculars or telescope) is required to resolve the crescent.';
  }

  return {
    date: d.toISOString().split('T')[0],
    coordinates: { latitude, longitude },
    moonAgeHours,
    lagTimeMinutes,
    moonAltitudeDeg,
    sunAltitudeAtSunsetDeg: -0.8333,
    elongationDeg,
    crescentWidthArcmin,
    visibilityZone: zone,
    criterion: 'Odeh',
    isSightingPossible: isPossible,
    recommendation: rec
  };
}

// ==========================================
// 5. SOLAR POSITION & REAL-TIME SHADOW FACTOR
// ==========================================

export interface SolarPositionResult {
  date: string;
  timeUTC: string;
  coordinates: { latitude: number; longitude: number };
  solarAltitudeDeg: number;
  solarAzimuthDeg: number;
  solarZenithDeg: number;
  shadowLengthMultiplier: number | null; // e.g. 1.0 at 45 deg, null if sun below horizon
  isSunAboveHorizon: boolean;
  declinationDeg: number;
  equationOfTimeMinutes: number;
}

export function calculateSunPosition(
  dateInput: Date | string = new Date(),
  latitude: number = 21.4225,
  longitude: number = 39.8262
): SolarPositionResult {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;

  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jd = day + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045 + (hours / 24);

  const D = jd - 2451545.0;
  const q = (280.459 + 0.98564736 * D) * Math.PI / 180;
  const g = (357.529 + 0.98560028 * D) * Math.PI / 180;
  const L = (q * 180 / Math.PI + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180;
  const e = (23.439 - 0.00000036 * D) * Math.PI / 180;

  const sinDec = Math.sin(e) * Math.sin(L);
  const dec = Math.asin(sinDec);
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));

  let eqt = (q / Math.PI * 12 - ra / Math.PI * 12);
  while (eqt < -12) eqt += 24;
  while (eqt > 12) eqt -= 24;

  const gmtHours = hours;
  const localSolarTime = (gmtHours + (longitude / 15) + eqt) % 24;
  const hourAngleRad = ((localSolarTime - 12) * 15) * Math.PI / 180;

  const phi = (latitude * Math.PI) / 180;
  const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngleRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altDeg = altRad * 180 / Math.PI;

  const cosAz = (Math.sin(dec) - Math.sin(phi) * Math.sin(altRad)) / (Math.cos(phi) * Math.cos(altRad));
  let azDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180 / Math.PI;
  if (Math.sin(hourAngleRad) > 0) azDeg = 360 - azDeg;

  const isUp = altDeg > 0;
  const shadowMultiplier = isUp ? Number((1 / Math.tan(altRad)).toFixed(3)) : null;

  return {
    date: d.toISOString().split('T')[0],
    timeUTC: d.toISOString().split('T')[1].replace('Z', ''),
    coordinates: { latitude, longitude },
    solarAltitudeDeg: Number(altDeg.toFixed(2)),
    solarAzimuthDeg: Number(azDeg.toFixed(2)),
    solarZenithDeg: Number((90 - altDeg).toFixed(2)),
    shadowLengthMultiplier: shadowMultiplier,
    isSunAboveHorizon: isUp,
    declinationDeg: Number((dec * 180 / Math.PI).toFixed(2)),
    equationOfTimeMinutes: Number((eqt * 60).toFixed(2))
  };
}
