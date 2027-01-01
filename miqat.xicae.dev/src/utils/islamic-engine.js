/**
 * ============================================================================
 * MIQAT CELRESTIAL ENGINE - CORE MATHEMATICAL & TIME UTILITIES
 * Pure standalone Islamic/Hijri Calendar & Celestial Astronomy Engine
 * miqat.xicae.dev
 * ============================================================================
 */

// --- ASTRONOMICAL CONSTANTS ---
export const SYNODIC_MONTH = 29.53058867; // Mean synodic month in days (New moon to new moon)
export const LUNAR_EPOCH_JD = 2451550.259722; // Reference New Moon: Jan 6, 2000, 18:14:00 UTC
export const JDN_HIJRI_EPOCH_CIVIL = 1948440; // Civil epoch: Friday, July 16, 622 CE (1 Muharram 1 AH)
export const JDN_HIJRI_EPOCH_ASTRO = 1948439.5; // Astronomical epoch: Thursday, July 15, 622 CE

// 30-year Islamic tabular intercalary cycle leap years (years 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29)
export const HIJRI_LEAP_YEARS_IN_CYCLE = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);

// --- METADATA & DATASETS ---

export const HIJRI_MONTHS = Object.freeze([
  { number: 1, nameEn: "Muharram", nameAr: "المُحَرَّم", transliteration: "Muḥarram", meaning: "Sacred / Forbidden", isSacred: true },
  { number: 2, nameEn: "Safar", nameAr: "صَفَر", transliteration: "Ṣafar", meaning: "Void / Departure", isSacred: false },
  { number: 3, nameEn: "Rabi' al-Awwal", nameAr: "رَبِيع الأَوَّل", transliteration: "Rabīʿ al-Awwal", meaning: "The First Spring", isSacred: false },
  { number: 4, nameEn: "Rabi' al-Thani", nameAr: "رَبِيع الآخِر", transliteration: "Rabīʿ al-Thānī", meaning: "The Second Spring", isSacred: false },
  { number: 5, nameEn: "Jumada al-Ula", nameAr: "جُمَادَى الأُولَى", transliteration: "Jumādā al-Ūlā", meaning: "The First Parched Land", isSacred: false },
  { number: 6, nameEn: "Jumada al-Akhirah", nameAr: "جُمَادَى الآخِرَة", transliteration: "Jumādā al-Ākhirah", meaning: "The Final Parched Land", isSacred: false },
  { number: 7, nameEn: "Rajab", nameAr: "رَجَب", transliteration: "Rajab", meaning: "Respect / Honor", isSacred: true },
  { number: 8, nameEn: "Sha'ban", nameAr: "شَعْبَان", transliteration: "Shaʿbān", meaning: "Scattered / Branching", isSacred: false },
  { number: 9, nameEn: "Ramadan", nameAr: "رَمَضَان", transliteration: "Ramaḍān", meaning: "Intense Scorching Heat", isSacred: false },
  { number: 10, nameEn: "Shawwal", nameAr: "شَوَّال", transliteration: "Shawwāl", meaning: "Uplift / Elevated", isSacred: false },
  { number: 11, nameEn: "Dhu al-Qi'dah", nameAr: "ذُو القَعْدَة", transliteration: "Dhū al-Qaʿdah", meaning: "The Master of Truce", isSacred: true },
  { number: 12, nameEn: "Dhu al-Hijjah", nameAr: "ذُو الحِجَّة", transliteration: "Dhū al-Ḥijjah", meaning: "The Master of Pilgrimage", isSacred: true }
]);

export const WEEKDAYS = Object.freeze([
  { index: 0, nameEn: "Sunday", nameAr: "الأَحَد", shortEn: "Sun", shortAr: "أحد" },
  { index: 1, nameEn: "Monday", nameAr: "الإِثْنَيْن", shortEn: "Mon", shortAr: "إثنين" },
  { index: 2, nameEn: "Tuesday", nameAr: "الثُّلاَثَاء", shortEn: "Tue", shortAr: "ثلاثاء" },
  { index: 3, nameEn: "Wednesday", nameAr: "الأَرْبِعَاء", shortEn: "Wed", shortAr: "أربعاء" },
  { index: 4, nameEn: "Thursday", nameAr: "الخَمِيس", shortEn: "Thu", shortAr: "خميس" },
  { index: 5, nameEn: "Friday", nameAr: "الجُمُعَة", shortEn: "Fri", shortAr: "جمعة" },
  { index: 6, nameEn: "Saturday", nameAr: "السَّبْت", shortEn: "Sat", shortAr: "سبت" }
]);

export const MOON_PHASES = Object.freeze([
  { index: 0, nameEn: "New Moon", nameAr: "المُحَاق", symbol: "🌑" },
  { index: 1, nameEn: "Waxing Crescent", nameAr: "الهِلاَل المُتَزَايِد", symbol: "🌒" },
  { index: 2, nameEn: "First Quarter", nameAr: "التَّرْبِيع الأَوَّل", symbol: "🌓" },
  { index: 3, nameEn: "Waxing Gibbous", nameAr: "الأَحْدَب المُتَزَايِد", symbol: "🌔" },
  { index: 4, nameEn: "Full Moon", nameAr: "البَدْر", symbol: "🌕" },
  { index: 5, nameEn: "Waning Gibbous", nameAr: "الأَحْدَب المُتَنَاقِص", symbol: "🌖" },
  { index: 6, nameEn: "Third Quarter", nameAr: "التَّرْبِيع الأَخِير", symbol: "🌗" },
  { index: 7, nameEn: "Waning Crescent", nameAr: "الهِلاَل المُتَنَاقِص", symbol: "🌘" }
]);

export const ISLAMIC_EVENTS = Object.freeze({
  "1-1": { titleEn: "Islamic New Year", titleAr: "رَأْسُ السَّنَةِ الهِجْرِيَّة", isHoliday: true },
  "1-9": { titleEn: "Tasu'a (Eve of Ashura)", titleAr: "تَاسُوعَاء", isHoliday: false },
  "1-10": { titleEn: "Day of Ashura", titleAr: "يَوْمُ عَاشُورَاء", isHoliday: true },
  "3-12": { titleEn: "Mawlid an-Nabi (Prophet's Birthday)", titleAr: "المَوْلِدُ النَّبَوِيُّ الشَّرِيف", isHoliday: true },
  "7-27": { titleEn: "Al-Isra' wal-Mi'raj", titleAr: "الإِسْرَاء وَالمِعْرَاج", isHoliday: true },
  "8-15": { titleEn: "Laylat al-Bara'at (Mid-Sha'ban)", titleAr: "لَيْلَةُ البَرَاءَة (نِصْفُ شَعْبَان)", isHoliday: false },
  "9-1": { titleEn: "First Day of Ramadan Fasting", titleAr: "أَوَّلُ أَيَّامِ شَهْرِ رَمَضَان", isHoliday: true },
  "9-21": { titleEn: "First Odd Night (Seeking Laylat al-Qadr)", titleAr: "أُولَى اللَّيَالِي الوِتْرِيَّة", isHoliday: false },
  "9-23": { titleEn: "Odd Night of Ramadan", titleAr: "لَيْلَةٌ وِتْرِيَّة", isHoliday: false },
  "9-25": { titleEn: "Odd Night of Ramadan", titleAr: "لَيْلَةٌ وِتْرِيَّة", isHoliday: false },
  "9-27": { titleEn: "Laylat al-Qadr (Night of Decree)", titleAr: "لَيْلَةُ القَدْر", isHoliday: true },
  "9-29": { titleEn: "Odd Night of Ramadan", titleAr: "لَيْلَةٌ وِتْرِيَّة", isHoliday: false },
  "10-1": { titleEn: "Eid al-Fitr (Day 1)", titleAr: "عِيدُ الفِطْرِ المُبَارَك (اليَوْمُ الأَوَّل)", isHoliday: true },
  "10-2": { titleEn: "Eid al-Fitr (Day 2)", titleAr: "عِيدُ الفِطْر (اليَوْمُ الثَّانِي)", isHoliday: true },
  "10-3": { titleEn: "Eid al-Fitr (Day 3)", titleAr: "عِيدُ الفِطْر (اليَوْمُ الثَّالِث)", isHoliday: true },
  "12-1": { titleEn: "Beginning of the Ten Sacred Nights", titleAr: "بِدَايَةُ العَشْرِ الأَوَائِلِ مِنْ ذِي الحِجَّة", isHoliday: false },
  "12-8": { titleEn: "Yawm at-Tarwiyah (Hajj begins)", titleAr: "يَوْمُ التَّرْوِيَة", isHoliday: false },
  "12-9": { titleEn: "Day of Arafah", titleAr: "يَوْمُ عَرَفَة", isHoliday: true },
  "12-10": { titleEn: "Eid al-Adha (Day of Sacrifice)", titleAr: "عِيدُ الأَضْحَى المُبَارَك (يَوْمُ النَّحْر)", isHoliday: true },
  "12-11": { titleEn: "Days of Tashreeq (Day 1)", titleAr: "أَيَّامُ التَّشْرِيق (اليَوْمُ الأَوَّل)", isHoliday: true },
  "12-12": { titleEn: "Days of Tashreeq (Day 2)", titleAr: "أَيَّامُ التَّشْرِيق (اليَوْمُ الثَّانِي)", isHoliday: true },
  "12-13": { titleEn: "Days of Tashreeq (Day 3)", titleAr: "أَيَّامُ التَّشْرِيق (اليَوْمُ الثَّالِث)", isHoliday: true }
});

// --- HELPER UTILITIES ---

/**
 * Converts Western digits (0-9) to Eastern Arabic-Indic digits (٠-٩).
 * @param {number|string} num
 * @returns {string}
 */
export function toArabicNumerals(num) {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/[0-9]/g, (digit) => arabicDigits[Number(digit)]);
}

/**
 * Validates and clamps moon offset to allowed bounds [-2, +2].
 * @param {number} offset
 * @returns {number}
 */
export function sanitizeOffset(offset) {
  const parsed = Number(offset);
  if (isNaN(parsed)) return 0;
  return Math.min(2, Math.max(-2, Math.trunc(parsed)));
}

// --- PRAYER TIME CALCULATION METHODS ---
/**
 * Supported prayer calculation methods with Fajr and Isha twilight angles.
 * Fajr: angle of sun below horizon at dawn (negative = below horizon)
 * Isha: angle of sun below horizon at dusk (negative = below horizon)
 * For UmmAlQura, Isha is fixed at 90 minutes after Maghrib (use ishaFixed: 90)
 * For Gulf/FixedInterval methods, ishaFixed gives minutes after Maghrib
 */
export const PRAYER_METHODS = Object.freeze({
  UmmAlQura: {
    id: 'UmmAlQura',
    nameEn: 'Umm al-Qura (Saudi Arabia)',
    nameShort: 'Umm al-Qura',
    region: 'Saudi Arabia & Gulf',
    fajrAngle: -18.5,
    ishaAngle: null,
    ishaFixed: 90, // 90 minutes after Maghrib
    asrMethod: 'Standard'
  },
  MWL: {
    id: 'MWL',
    nameEn: 'Muslim World League',
    nameShort: 'MWL',
    region: 'Europe & Far East',
    fajrAngle: -18,
    ishaAngle: -17,
    ishaFixed: null,
    asrMethod: 'Standard'
  },
  ISNA: {
    id: 'ISNA',
    nameEn: 'Islamic Society of North America',
    nameShort: 'ISNA',
    region: 'USA & Canada',
    fajrAngle: -15,
    ishaAngle: -15,
    ishaFixed: null,
    asrMethod: 'Standard'
  },
  Karachi: {
    id: 'Karachi',
    nameEn: 'University of Islamic Sciences, Karachi',
    nameShort: 'Karachi / HEF',
    region: 'Pakistan, Bangladesh, Afghanistan',
    fajrAngle: -18,
    ishaAngle: -18,
    ishaFixed: null,
    asrMethod: 'Standard'
  },
  Egypt: {
    id: 'Egypt',
    nameEn: 'Egyptian General Authority of Survey',
    nameShort: 'Egypt GAEO',
    region: 'Egypt, Sudan, North Africa',
    fajrAngle: -19.5,
    ishaAngle: -17.5,
    ishaFixed: null,
    asrMethod: 'Standard'
  },
  Hanafi: {
    id: 'Hanafi',
    nameEn: 'Hanafi (Asr Shadow = 2x)',
    nameShort: 'Hanafi Asr',
    region: 'Turkey, Central Asia, South Asia (Hanafi)',
    fajrAngle: -18,
    ishaAngle: -18,
    ishaFixed: null,
    asrMethod: 'Hanafi' // Shadow = 2x object height
  }
});

// --- LEAP YEAR & CALENDAR MATH ENGINE ---

/**
 * Determines whether a given Gregorian year is a leap year.
 * Rule: Divisible by 4, except end-of-century years which must be divisible by 400.
 * @param {number} year
 * @returns {boolean}
 */
export function isGregorianLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * Determines whether a given Hijri year is a leap year (355 days vs 354 days).
 * Under the 30-year tabular intercalary cycle:
 * Leap years are 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29 mod 30.
 * In leap years, the 12th month (Dhu al-Hijjah) has 30 days instead of 29.
 * @param {number} hijriYear
 * @returns {boolean}
 */
export function isHijriLeapYear(hijriYear) {
  const cycleYear = Math.abs(hijriYear) % 30;
  return HIJRI_LEAP_YEARS_IN_CYCLE.has(cycleYear);
}

/**
 * Returns the number of days in a given Hijri month.
 * In the tabular calendar:
 * Odd months (1, 3, 5, 7, 9, 11) have 30 days.
 * Even months (2, 4, 6, 8, 10) have 29 days.
 * Month 12 (Dhu al-Hijjah) has 30 days in a leap year, and 29 days in a common year.
 * @param {number} year
 * @param {number} month (1-12)
 * @returns {number} 29 or 30
 */
export function getDaysInHijriMonth(year, month) {
  if (month < 1 || month > 12) {
    throw new RangeError(`Hijri month must be between 1 and 12, got: ${month}`);
  }
  if (month === 12) {
    return isHijriLeapYear(year) ? 30 : 29;
  }
  return (month % 2 === 1) ? 30 : 29;
}

/**
 * Calculates Julian Day Number (JDN) from Gregorian calendar date.
 * Handles the Gregorian reform correctly.
 * @param {number} year
 * @param {number} month (1-12)
 * @param {number} day (1-31)
 * @param {number} [hour=12]
 * @param {number} [minute=0]
 * @param {number} [second=0]
 * @returns {number}
 */
export function gregorianToJDN(year, month, day, hour = 12, minute = 0, second = 0) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const dayFraction = (hour + minute / 60 + second / 3600) / 24;
  return Math.floor(365.25 * (y + 4716)) +
         Math.floor(30.6001 * (m + 1)) +
         day + dayFraction + b - 1524.5;
}

/**
 * Converts a Julian Day Number (JDN) back to Gregorian date components.
 * @param {number} jd
 * @returns {{ year: number, month: number, day: number, hour: number, minute: number, second: number }}
 */
export function jdnToGregorian(jd) {
  const z = Math.floor(jd + 0.5);
  const f = (jd + 0.5) - z;

  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }

  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);

  const day = b - d - Math.floor(30.6001 * e);
  const month = (e < 14) ? e - 1 : e - 13;
  const year = (month > 2) ? c - 4716 : c - 4715;

  const totalSeconds = Math.round(f * 86400);
  const hour = Math.floor(totalSeconds / 3600);
  const minute = Math.floor((totalSeconds % 3600) / 60);
  const second = totalSeconds % 60;

  return { year, month, day, hour, minute, second };
}

/**
 * Mathematical Fallback: Converts Julian Day Number to Tabular Hijri date.
 * Based on the civil 30-year Islamic cycle epoch.
 * @param {number} jd
 * @returns {{ year: number, month: number, day: number }}
 */
export function jdnToHijriTabular(jd) {
  const jd0 = Math.floor(jd + 0.5);
  const l = jd0 - JDN_HIJRI_EPOCH_CIVIL + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l1 = l - 10631 * n + 354;
  const j = (Math.floor((10985 - l1) / 5316)) * (Math.floor((50 * l1) / 17719)) +
            (Math.floor(l1 / 5670)) * (Math.floor((43 * l1) / 15238));
  const l2 = l1 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) -
             (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const month = Math.floor((24 * l2) / 709);
  const day = l2 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return { year, month, day };
}

/**
 * Converts a Tabular Hijri date back to Julian Day Number.
 * @param {number} year
 * @param {number} month (1-12)
 * @param {number} day (1-30)
 * @returns {number}
 */
export function hijriToJDN(year, month, day) {
  return day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + (11 * year)) / 30) +
    JDN_HIJRI_EPOCH_CIVIL - 1;
}

const _hijriToGregCache = new Map();

/**
 * Bi-directional converter: Converts a Hijri date to Gregorian Date object.
 * Calibrated against astronomical Umm al-Qura calendar (with mathematical fallback).
 * @param {number} year
 * @param {number} month (1-12)
 * @param {number} day (1-30)
 * @returns {Date}
 */
export function hijriToGregorian(year, month, day) {
  const cacheKey = `${year}-${month}-${day}`;
  if (_hijriToGregCache.has(cacheKey)) {
    return _hijriToGregCache.get(cacheKey);
  }

  const jdn = hijriToJDN(year, month, day);
  const g = jdnToGregorian(jdn);
  const approx = new Date(Date.UTC(g.year, g.month - 1, g.day, 12, 0, 0));

  for (let delta = -4; delta <= 4; delta++) {
    const candidate = new Date(approx.getTime() + delta * 86400000);
    const h = getHijriDate(candidate, { timeZone: 'UTC' });
    if (h.year === year && h.month === month && h.day === day) {
      _hijriToGregCache.set(cacheKey, candidate);
      return candidate;
    }
  }

  _hijriToGregCache.set(cacheKey, approx);
  return approx;
}

// --- MOON PHASE & ILLUMINATION ALGORITHM ---

/**
 * Computes the astronomical moon phase, age, and illumination percentage.
 * Uses synodic month cycle (29.53058867 days) anchored to reference new moon epoch.
 *
 * Illumination formula: k = (1 - cos(phi)) / 2
 * where phi is the phase angle: 2 * PI * (moonAge / synodicMonth)
 *
 * @param {Date} [date=new Date()]
 * @returns {{
 *   moonAgeDays: number,
 *   fraction: number,
 *   illumination: number,
 *   phaseAngleRad: number,
 *   phaseIndex: number,
 *   phaseNameEn: string,
 *   phaseNameAr: string,
 *   symbol: string,
 *   isWaxing: boolean
 * }}
 */
export function getMoonPhase(date = new Date()) {
  const timeMs = date.getTime();
  const jd = (timeMs / 86400000) + 2440587.5; // Precise Julian Date
  const daysSinceEpoch = jd - LUNAR_EPOCH_JD;
  
  // Normalize moon age to [0, SYNODIC_MONTH)
  let moonAgeDays = daysSinceEpoch % SYNODIC_MONTH;
  if (moonAgeDays < 0) {
    moonAgeDays += SYNODIC_MONTH;
  }

  // Phase angle in radians: 0 at New Moon, PI at Full Moon, 2*PI back at New Moon
  const phaseAngleRad = (moonAgeDays / SYNODIC_MONTH) * 2 * Math.PI;

  // Illumination percentage: 0% at New Moon, 100% at Full Moon
  const fraction = (1 - Math.cos(phaseAngleRad)) / 2;
  const illumination = Math.round(fraction * 1000) / 10; // e.g. 84.2%

  const isWaxing = moonAgeDays < (SYNODIC_MONTH / 2);

  // Divide the 29.53-day synodic cycle into 8 distinct lunar phases:
  // Phase 0: New Moon (centered around age 0/29.53, +/- 1.84 days)
  // Phase 1: Waxing Crescent
  // Phase 2: First Quarter (centered around 7.38 days, +/- 1.84 days)
  // Phase 3: Waxing Gibbous
  // Phase 4: Full Moon (centered around 14.76 days, +/- 1.84 days)
  // Phase 5: Waning Gibbous
  // Phase 6: Third Quarter (centered around 22.15 days, +/- 1.84 days)
  // Phase 7: Waning Crescent
  const octant = (moonAgeDays / SYNODIC_MONTH) * 8;
  const normalizedOctant = (octant + 0.5) % 8;
  const phaseIndex = Math.floor(normalizedOctant);

  const phaseMeta = MOON_PHASES[phaseIndex] || MOON_PHASES[0];

  return {
    moonAgeDays: Math.round(moonAgeDays * 100) / 100,
    fraction: Math.round(fraction * 10000) / 10000,
    illumination,
    phaseAngleRad,
    phaseIndex,
    phaseNameEn: phaseMeta.nameEn,
    phaseNameAr: phaseMeta.nameAr,
    symbol: phaseMeta.symbol,
    isWaxing
  };
}

// --- SUNNAH & ISLAMIC FASTING DETECTION ---

/**
 * Detects whether a given date is a day of voluntary (Sunnah), obligatory (Fard),
 * or prohibited (Haram) fasting in the Islamic tradition.
 *
 * Rules:
 * 1. Prohibited (Haram) to fast:
 *    - Eid al-Fitr (1 Shawwal)
 *    - Eid al-Adha (10 Dhu al-Hijjah)
 *    - Days of Tashreeq (11, 12, 13 Dhu al-Hijjah)
 * 2. Compulsory (Fard):
 *    - Whole month of Ramadan (month 9)
 * 3. Recommended Sunnah Fasts:
 *    - Mondays & Thursdays (weekly Sunnah)
 *    - Ayyam al-Beed (The White Days: 13th, 14th, 15th of every Hijri month)
 *      *Exception: 13 Dhu al-Hijjah is prohibited because it is Tashreeq.
 *    - Day of Arafah (9 Dhu al-Hijjah - highly recommended for non-pilgrims)
 *    - Day of Ashura (10 Muharram) & Tasu'a (9 Muharram)
 *    - First 9 days of Dhu al-Hijjah
 *    - 6 days of Shawwal (except 1 Shawwal)
 *
 * @param {number} hijriMonth
 * @param {number} hijriDay
 * @param {number} weekdayIndex (0 for Sunday ... 6 for Saturday)
 * @returns {{
 *   isFastDay: boolean,
 *   isSunnahFast: boolean,
 *   isFardFast: boolean,
 *   isFastingProhibited: boolean,
 *   isMonday: boolean,
 *   isThursday: boolean,
 *   isAyyamAlBeed: boolean,
 *   reasons: string[],
 *   reasonsAr: string[]
 * }}
 */
export function detectFasting(hijriMonth, hijriDay, weekdayIndex) {
  const isMonday = weekdayIndex === 1;
  const isThursday = weekdayIndex === 4;
  const isAyyamAlBeedDay = (hijriDay === 13 || hijriDay === 14 || hijriDay === 15);

  const reasons = [];
  const reasonsAr = [];

  // Check Prohibition (Haram)
  const isEidAlFitr = (hijriMonth === 10 && hijriDay === 1);
  const isEidAlAdha = (hijriMonth === 12 && hijriDay === 10);
  const isTashreeq = (hijriMonth === 12 && (hijriDay === 11 || hijriDay === 12 || hijriDay === 13));
  const isFastingProhibited = isEidAlFitr || isEidAlAdha || isTashreeq;

  if (isFastingProhibited) {
    let reason = "Fasting is prohibited (Eid / Tashreeq)";
    let reasonAr = "يَحْرُمُ الصِّيَام (عِيد / أَيَّام التَّشْرِيق)";
    if (isEidAlFitr) {
      reason = "Eid al-Fitr (Fasting prohibited)";
      reasonAr = "عِيدُ الفِطْر (يَحْرُمُ صِيَامُهُ)";
    } else if (isEidAlAdha) {
      reason = "Eid al-Adha (Fasting prohibited)";
      reasonAr = "عِيدُ الأَضْحَى (يَحْرُمُ صِيَامُهُ)";
    } else if (isTashreeq) {
      reason = `Days of Tashreeq Day ${hijriDay - 10} (Fasting prohibited)`;
      reasonAr = `أَيَّامُ التَّشْرِيق - اليَوْم ${hijriDay - 10} (يَحْرُمُ صِيَامُهُ)`;
    }
    return {
      isFastDay: false,
      isSunnahFast: false,
      isFardFast: false,
      isFastingProhibited: true,
      isMonday,
      isThursday,
      isAyyamAlBeed: isAyyamAlBeedDay && hijriMonth !== 12,
      reasons: [reason],
      reasonsAr: [reasonAr]
    };
  }

  // Check Compulsory (Fard - Ramadan)
  const isFardFast = (hijriMonth === 9);
  if (isFardFast) {
    reasons.push("Ramadan Compulsory Fast (Fard)");
    reasonsAr.push("صِيَامُ فَرِيضَةِ رَمَضَان");
  }

  // Check Voluntary Sunnah Fasts
  let isSunnahFast = false;

  // Ayyam al-Beed (13, 14, 15) - only valid outside of Ramadan & outside 13 Dhu al-Hijjah
  const isAyyamAlBeed = isAyyamAlBeedDay && hijriMonth !== 9 && !(hijriMonth === 12 && hijriDay === 13);
  if (isAyyamAlBeed) {
    isSunnahFast = true;
    reasons.push("Ayyam al-Beed (White Days - 13, 14, 15)");
    reasonsAr.push("أَيَّامُ البِيض (١٣، ١٤، ١٥)");
  }

  // Weekly Sunnah (Monday & Thursday)
  if (isMonday && !isFardFast) {
    isSunnahFast = true;
    reasons.push("Monday Sunnah Fast");
    reasonsAr.push("صِيَامُ يَوْمِ الإِثْنَيْن (سُنَّة)");
  }
  if (isThursday && !isFardFast) {
    isSunnahFast = true;
    reasons.push("Thursday Sunnah Fast");
    reasonsAr.push("صِيَامُ يَوْمِ الخَمِيس (سُنَّة)");
  }

  // Special Sunnah Occasions
  if (hijriMonth === 1 && hijriDay === 10) {
    isSunnahFast = true;
    reasons.push("Day of Ashura (10 Muharram)");
    reasonsAr.push("صِيَامُ يَوْمِ عَاشُورَاء (١٠ مُحَرَّم)");
  } else if (hijriMonth === 1 && hijriDay === 9) {
    isSunnahFast = true;
    reasons.push("Tasu'a (9 Muharram)");
    reasonsAr.push("صِيَامُ تَاسُوعَاء (٩ مُحَرَّم)");
  } else if (hijriMonth === 12 && hijriDay === 9) {
    isSunnahFast = true;
    reasons.push("Day of Arafah (9 Dhu al-Hijjah)");
    reasonsAr.push("صِيَامُ يَوْمِ عَرَفَة (٩ ذِي الحِجَّة)");
  } else if (hijriMonth === 12 && hijriDay >= 1 && hijriDay <= 8) {
    isSunnahFast = true;
    reasons.push("First Ten Days of Dhu al-Hijjah");
    reasonsAr.push("فَضْلُ العَشْرِ الأَوَائِلِ مِنْ ذِي الحِجَّة");
  }

  const isFastDay = isFardFast || isSunnahFast;

  return {
    isFastDay,
    isSunnahFast,
    isFardFast,
    isFastingProhibited: false,
    isMonday,
    isThursday,
    isAyyamAlBeed,
    reasons,
    reasonsAr
  };
}

// --- CORE HIJRI ENGINE & INTL ADAPTER ---

/**
 * Computes the Hijri date for a given Date, applying Intl Umm al-Qura formatting
 * with a resilient mathematical fallback when Intl is unavailable.
 *
 * Handles:
 * - Dynamic Day Offsets (-2, -1, 0, +1, +2) for local moon sighting adjustments.
 * - Timezone normalization without DST drift.
 * - Bilingual formatting (English & Arabic).
 * - Leap year indicators & days-in-month metadata.
 * - Moon phase & illumination.
 * - Sunnah fasting detection.
 * - Islamic historical events.
 *
 * @param {Date} [inputDate=new Date()]
 * @param {Object} [options={}]
 * @param {number} [options.offsetDays=0] - Sighting offset: -2, -1, 0, +1, +2
 * @param {string|null} [options.timeZone=null] - IANA Timezone, e.g. "Asia/Riyadh" or "America/New_York"
 * @returns {Object} Comprehensive Hijri date record
 */
export function getHijriDate(inputDate = new Date(), options = {}) {
  const offsetDays = sanitizeOffset(options.offsetDays ?? 0);
  let timeZone = options.timeZone;
  if (timeZone) {
    try {
      new Intl.DateTimeFormat(undefined, { timeZone });
    } catch (_) {
      timeZone = undefined;
    }
  }
  if (!timeZone) {
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch (_) {
      timeZone = 'UTC';
    }
  }

  // Apply offset safely to the date instance without mutating input
  // We offset by 24-hour periods (86,400,000 ms)
  const adjustedTimeMs = inputDate.getTime() + (offsetDays * 86400000);
  const targetDate = new Date(adjustedTimeMs);

  let hijriYear, hijriMonth, hijriDay, era = 'AH';
  let calculationMethod = 'Intl-UmmAlQura';

  // Attempt 1: Browser/Node Native Intl.DateTimeFormat with islamic-umalqura
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      era: 'short',
      timeZone: timeZone || undefined
    });

    const parts = formatter.formatToParts(targetDate);
    for (const part of parts) {
      if (part.type === 'year') hijriYear = parseInt(part.value, 10);
      else if (part.type === 'month') hijriMonth = parseInt(part.value, 10);
      else if (part.type === 'day') hijriDay = parseInt(part.value, 10);
      else if (part.type === 'era') era = part.value;
    }

    if (!hijriYear || !hijriMonth || !hijriDay) {
      throw new Error("Intl output incomplete");
    }
  } catch (err) {
    // Attempt 2: Standard islamic calendar fallback if umalqura subcalendar is unsupported
    try {
      const fallbackFormatter = new Intl.DateTimeFormat('en-u-ca-islamic', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        era: 'short',
        timeZone: timeZone || undefined
      });
      const parts = fallbackFormatter.formatToParts(targetDate);
      for (const part of parts) {
        if (part.type === 'year') hijriYear = parseInt(part.value, 10);
        else if (part.type === 'month') hijriMonth = parseInt(part.value, 10);
        else if (part.type === 'day') hijriDay = parseInt(part.value, 10);
        else if (part.type === 'era') era = part.value;
      }
      calculationMethod = 'Intl-IslamicStandard';
    } catch (e2) {
      // Attempt 3: Pure Standalone Mathematical Fallback (Astronomical JDN Tabular)
      const jd = gregorianToJDN(
        targetDate.getUTCFullYear(),
        targetDate.getUTCMonth() + 1,
        targetDate.getUTCDate(),
        targetDate.getUTCHours(),
        targetDate.getUTCMinutes(),
        targetDate.getUTCSeconds()
      );
      const tabular = jdnToHijriTabular(jd);
      hijriYear = tabular.year;
      hijriMonth = tabular.month;
      hijriDay = tabular.day;
      calculationMethod = 'AstronomicalTabularFallback';
    }
  }

  // Strictly enforce authentic Islamic era ("AH" for Anno Hegirae, "BH" for Before Hijrah)
  // Completely guards against Android WebView / ICU bugs where Gregorian "BC" or "AD" is returned
  era = (era === 'BH' || (typeof era === 'string' && era.toLowerCase().includes('before'))) ? 'BH' : 'AH';

  // Ensure bounds are valid
  hijriMonth = Math.min(12, Math.max(1, hijriMonth));
  hijriDay = Math.min(30, Math.max(1, hijriDay));

  const monthData = HIJRI_MONTHS[hijriMonth - 1] || HIJRI_MONTHS[0];
  let weekdayIndex = targetDate.getDay();
  try {
    const weekdayShort = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone }).format(targetDate);
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    if (weekdayShort in dayMap) {
      weekdayIndex = dayMap[weekdayShort];
    }
  } catch (_) {}
  const weekdayData = WEEKDAYS[weekdayIndex];

  // Leap year and length
  const isLeapYear = isHijriLeapYear(hijriYear);
  const daysInMonth = getDaysInHijriMonth(hijriYear, hijriMonth);

  // Fasting Detection
  const sunnahFast = detectFasting(hijriMonth, hijriDay, weekdayIndex);

  // Moon Phase
  const moonPhase = getMoonPhase(targetDate);

  // Events & Holidays
  const eventKey = `${hijriMonth}-${hijriDay}`;
  const event = ISLAMIC_EVENTS[eventKey] || null;

  // Formatted Strings
  // English: 28 Rabi' al-Awwal 1448 AH
  const hijriFormattedEn = `${hijriDay} ${monthData.nameEn} ${hijriYear} ${era}`;
  // Arabic: ٢٨ ربيع الأول ١٤٤٨ هـ
  const hijriFormattedAr = `${toArabicNumerals(hijriDay)} ${monthData.nameAr} ${toArabicNumerals(hijriYear)} هـ`;

  // Gregorian formatted
  let gregorianFormattedEn = '';
  let gregorianFormattedAr = '';
  try {
    const gregorianOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: timeZone || undefined };
    gregorianFormattedEn = new Intl.DateTimeFormat('en-US', gregorianOptions).format(targetDate);
    gregorianFormattedAr = new Intl.DateTimeFormat('ar-SA', gregorianOptions).format(targetDate);
  } catch (e) {
    const fallbackOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    gregorianFormattedEn = new Intl.DateTimeFormat('en-US', fallbackOptions).format(targetDate);
    gregorianFormattedAr = new Intl.DateTimeFormat('ar-SA', fallbackOptions).format(targetDate);
  }

  return {
    day: hijriDay,
    month: hijriMonth,
    year: hijriYear,
    era,
    monthNameEn: monthData.nameEn,
    monthNameAr: monthData.nameAr,
    monthTransliteration: monthData.transliteration,
    monthMeaning: monthData.meaning,
    isSacredMonth: monthData.isSacred,
    weekdayIndex,
    weekdayEn: weekdayData.nameEn,
    weekdayAr: weekdayData.nameAr,
    shortWeekdayEn: weekdayData.shortEn,
    shortWeekdayAr: weekdayData.shortAr,
    isLeapYear,
    daysInMonth,
    offsetDays,
    timeZone,
    calculationMethod,
    gregorianDate: targetDate,
    gregorianFormattedEn,
    gregorianFormattedAr,
    hijriFormattedEn,
    hijriFormattedAr,
    sunnahFast,
    moonPhase: {
      ...moonPhase,
      nameEn: moonPhase.phaseNameEn,
      nameAr: moonPhase.phaseNameAr
    },
    event,
    // Backward/Forward Compatibility Aliases
    monthEn: monthData.nameEn,
    monthAr: monthData.nameAr,
    dayAr: toArabicNumerals(hijriDay),
    yearAr: toArabicNumerals(hijriYear)
  };
}

/**
 * Generates an array of calendar days for a complete Hijri Month.
 * Crucial for Phase 4 (The Interactive Calendar Grid).
 *
 * @param {number} hijriYear
 * @param {number} hijriMonth (1-12)
 * @param {Object} [options={}]
 * @returns {Array<Object>} List of day cell objects
 */
export function getHijriMonthGrid(hijriYear, hijriMonth, options = {}) {
  const offsetDays = sanitizeOffset(options.offsetDays ?? 0);
  const daysInMonth = getDaysInHijriMonth(hijriYear, hijriMonth);
  const days = [];

  for (let d = 1; d <= daysInMonth; d++) {
    // Baseline Gregorian date for this Hijri date
    const baseGDate = hijriToGregorian(hijriYear, hijriMonth, d);
    // Apply local moon sighting offset
    const adjustedTimeMs = baseGDate.getTime() - (offsetDays * 86400000);
    const gDate = new Date(adjustedTimeMs);
    const weekdayIndex = gDate.getUTCDay();
    const weekdayData = WEEKDAYS[weekdayIndex];
    const fasting = detectFasting(hijriMonth, d, weekdayIndex);
    const eventKey = `${hijriMonth}-${d}`;
    const event = ISLAMIC_EVENTS[eventKey] || null;

    days.push({
      day: d,
      month: hijriMonth,
      year: hijriYear,
      gregorianDate: gDate,
      gregorianDay: gDate.getUTCDate(),
      gregorianMonth: gDate.getUTCMonth() + 1,
      gregorianYear: gDate.getUTCFullYear(),
      weekdayIndex,
      weekdayEn: weekdayData.nameEn,
      weekdayAr: weekdayData.nameAr,
      fasting,
      event
    });
  }

  const firstDayWeekday = days.length > 0 ? days[0].weekdayIndex : 0;

  return {
    year: hijriYear,
    month: hijriMonth,
    monthData: HIJRI_MONTHS[hijriMonth - 1],
    daysInMonth,
    isLeapYear: isHijriLeapYear(hijriYear),
    offsetDays,
    firstDayWeekday,
    days
  };
}

// --- ASTRONOMICAL PRAYER TIMES & QIBLA DIRECTION ENGINE ---

const MAKKAH_LAT = 21.422487;
const MAKKAH_LON = 39.826206;

/**
 * Calculates accurate Qibla direction (bearing in degrees from true North)
 * and distance in km from any latitude/longitude on Earth to the Holy Kaaba.
 * @param {number} lat
 * @param {number} lon
 * @returns {{ bearingDeg: number, compassDirection: string, distanceKm: number }}
 */
export function getQiblaDirection(lat, lon) {
  const phiK = (MAKKAH_LAT * Math.PI) / 180;
  const lambdaK = (MAKKAH_LON * Math.PI) / 180;
  const phi = (lat * Math.PI) / 180;
  const lambda = (lon * Math.PI) / 180;

  const dLambda = lambdaK - lambda;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(dLambda);

  let qibla = (Math.atan2(y, x) * 180) / Math.PI;
  qibla = (qibla + 360) % 360;

  // Great-circle distance (Haversine formula)
  const dLat = phiK - phi;
  const dLon = lambdaK - lambda;
  const aDist = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(phi) * Math.cos(phiK) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const cDist = 2 * Math.atan2(Math.sqrt(aDist), Math.sqrt(1 - aDist));
  const distanceKm = Math.round(6371 * cDist);

  // Compass quadrant
  const compassPoints = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const compIdx = Math.round(qibla / 22.5) % 16;

  return {
    bearingDeg: Math.round(qibla * 10) / 10,
    compassDirection: compassPoints[compIdx],
    distanceKm
  };
}

/**
 * Computes high-precision Islamic prayer times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha)
 * using standard astronomical solar coordinates and target timezone.
 *
 * @param {Date} [date=new Date()]
 * @param {number} [lat=26.8467]
 * @param {number} [lon=80.9462]
 * @param {number|null} [tzOffsetHours=5.5]
 * @param {'standard'|'hanafi'} [asrMethod='standard']
 * @param {string|null} [tzName='Asia/Kolkata']
 * @returns {Object}
 */
export function computePrayerTimes(
  date = new Date(),
  lat = 26.8467,
  lon = 80.9462,
  tzOffsetHours = 5.5,
  asrMethod = 'standard',
  tzName = 'Asia/Kolkata',
  calculationMethod = 'UmmAlQura'
) {
  const d = new Date(date);
  const tz = (tzOffsetHours !== null && tzOffsetHours !== undefined) ? tzOffsetHours : 5.5;

  // Selected juristic prayer calculation configuration
  const methodConfig = PRAYER_METHODS[calculationMethod] || PRAYER_METHODS.UmmAlQura;

  // Solar coordinates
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

  function getHourAngle(alphaDeg) {
    const alpha = (alphaDeg * Math.PI) / 180;
    const cosHA = (Math.sin(alpha) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    if (cosHA > 1 || cosHA < -1) return null;
    return (Math.acos(cosHA) * 180 / Math.PI) / 15;
  }

  const haSun = getHourAngle(-0.8333);
  const sunriseDec = haSun ? noon - haSun : noon - 6;
  const sunsetDec = haSun ? noon + haSun : noon + 6;

  // Fajr: calculated from method configuration (e.g. -18.5°, -18.0°, -15.0°, -19.5°)
  const fajrAngle = methodConfig.fajrAngle ?? -18.0;
  const haFajr = getHourAngle(fajrAngle) || 6.2;
  const fajrDec = noon - haFajr;

  // Isha: fixed interval after Maghrib (e.g. 90m in Umm Al Qura) or twilight angle
  let ishaDec;
  if (methodConfig.ishaFixed) {
    ishaDec = sunsetDec + (methodConfig.ishaFixed / 60);
  } else {
    const ishaAngle = methodConfig.ishaAngle ?? -17.0;
    const haIsha = getHourAngle(ishaAngle) || 6.2;
    ishaDec = noon + haIsha;
  }

  // Asr shadow: 1 for Standard (Shafi/Maliki/Hanbali), 2 for Hanafi
  const isHanafi = (asrMethod && asrMethod.toLowerCase() === 'hanafi') || (methodConfig.asrMethod === 'Hanafi');
  const shadowFactor = isHanafi ? 2 : 1;
  const asrAngle = Math.atan(1 / (shadowFactor + Math.tan(Math.abs(phi - dec)))) * 180 / Math.PI;
  const haAsr = getHourAngle(asrAngle) || 3.5;
  const asrDec = noon + haAsr;

  function format(decHours) {
    let normalized = (decHours % 24 + 24) % 24;
    let h = Math.floor(normalized);
    let m = Math.round((normalized - h) * 60);
    if (m >= 60) { h = (h + 1) % 24; m = 0; }
    const ampm = h >= 12 ? 'PM' : 'AM';
    const dispH = h % 12 || 12;
    return `${dispH}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  // Current local time in target timezone
  let currentLocalDec = 12;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tzName || (tz === 5.5 ? 'Asia/Kolkata' : undefined),
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false
    }).formatToParts(d);
    let ch = 0, cm = 0, cs = 0;
    for (const p of parts) {
      if (p.type === 'hour') ch = parseInt(p.value, 10);
      else if (p.type === 'minute') cm = parseInt(p.value, 10);
      else if (p.type === 'second') cs = parseInt(p.value, 10);
    }
    currentLocalDec = ch + cm / 60 + cs / 3600;
  } catch (e) {
    currentLocalDec = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }

  const prayers = [
    { id: 'fajr', nameEn: 'Fajr', nameAr: 'الفَجْر', timeDec: fajrDec, timeFormatted: format(fajrDec) },
    { id: 'sunrise', nameEn: 'Sunrise', nameAr: 'الشُّرُوق', timeDec: sunriseDec, timeFormatted: format(sunriseDec) },
    { id: 'dhuhr', nameEn: 'Dhuhr', nameAr: 'الظُّهْر', timeDec: noon, timeFormatted: format(noon) },
    { id: 'asr', nameEn: 'Asr', nameAr: 'العَصْر', timeDec: asrDec, timeFormatted: format(asrDec) },
    { id: 'maghrib', nameEn: 'Maghrib', nameAr: 'المَغْرِب', timeDec: sunsetDec, timeFormatted: format(sunsetDec) },
    { id: 'isha', nameEn: 'Isha', nameAr: 'العِشَاء', timeDec: ishaDec, timeFormatted: format(ishaDec) }
  ];

  let next = prayers.find(p => p.timeDec > currentLocalDec);
  let diff = 0;
  if (next) {
    diff = next.timeDec - currentLocalDec;
  } else {
    next = prayers[0];
    diff = (24 - currentLocalDec) + next.timeDec;
  }

  const totalSecs = Math.max(0, Math.floor(diff * 3600));
  const remH = Math.floor(totalSecs / 3600);
  const remM = Math.floor((totalSecs % 3600) / 60);
  const remS = totalSecs % 60;
  const remainingFormatted = `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;
  const countdownText = `Next: ${next.nameEn} at ${next.timeFormatted} — in ${remH > 0 ? remH + 'h ' : ''}${remM}m ${remS}s`;

  // String-safe & property-safe prayer objects
  const makeSafeProp = (dec) => {
    const formatted = format(dec);
    return Object.assign(formatted, {
      timeFormatted: formatted,
      timeDec: dec,
      toString: () => formatted,
      valueOf: () => formatted
    });
  };

  // Ihtiyat (Precautionary Fasting Buffers):
  // 1. Imsak (Sehri ends): 5 minutes before astronomical dawn (Fajr) to protect the fast.
  // 2. Safe Iftar: 2 minutes after astronomical sunset to ensure complete solar disk disappearance.
  const imsakDec = fajrDec - (5 / 60);
  const safeIftarDec = sunsetDec + (2 / 60);

  return {
    fajr: makeSafeProp(fajrDec),
    sunrise: makeSafeProp(sunriseDec),
    dhuhr: makeSafeProp(noon),
    asr: makeSafeProp(asrDec),
    maghrib: makeSafeProp(sunsetDec),
    isha: makeSafeProp(ishaDec),
    imsak: makeSafeProp(imsakDec),
    safeIftar: makeSafeProp(safeIftarDec),
    fajrFormatted: format(fajrDec),
    sunriseFormatted: format(sunriseDec),
    dhuhrFormatted: format(noon),
    asrFormatted: format(asrDec),
    maghribFormatted: format(sunsetDec),
    ishaFormatted: format(ishaDec),
    imsakFormatted: format(imsakDec),
    safeIftarFormatted: format(safeIftarDec),
    prayers,
    nextPrayer: Object.assign({}, next, {
      countdown: countdownText,
      remainingFormatted,
      remH,
      remM,
      remS,
      totalRemainingSeconds: totalSecs
    }),
    countdownText,
    remainingFormatted,
    calculationMethod: methodConfig.nameShort
  };
}

/**
 * Calculates current Sun Altitude and Azimuth (degrees from True North: 0=N, 90=E, 180=S, 270=W)
 * for any date and coordinates.
 * @param {Date} [date=new Date()]
 * @param {number} [lat=26.8467]
 * @param {number} [lon=80.9462]
 * @returns {{ altitudeDeg: number, azimuthDeg: number, isDaytime: boolean, compassDirection: string }}
 */
export function getSunPosition(date = new Date(), lat = 26.8467, lon = 80.9462) {
  const d = new Date(date);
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

  const utcHours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const solarTimeHours = (utcHours + (lon / 15) + (eqt / 60) + 24) % 24;
  const H = (solarTimeHours - 12) * 15 * Math.PI / 180; // Hour angle in radians

  const phi = lat * Math.PI / 180;
  const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altitudeDeg = altRad * 180 / Math.PI;

  const cosAz = (Math.sin(dec) - Math.sin(phi) * sinAlt) / (Math.cos(phi) * Math.cos(altRad));
  let azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  let azimuthDeg = azRad * 180 / Math.PI;
  if (Math.sin(H) > 0) {
    azimuthDeg = 360 - azimuthDeg;
  }

  const isDaytime = altitudeDeg > -0.833;

  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const dirIndex = Math.round(azimuthDeg / 22.5) % 16;
  const compassDirection = dirs[dirIndex];

  return {
    altitudeDeg: Math.round(altitudeDeg * 10) / 10,
    azimuthDeg: Math.round(azimuthDeg * 10) / 10,
    isDaytime,
    compassDirection
  };
}

/**
 * Calculates foolproof Qibla guidance relative to the Sun for devices without a compass sensor.
 * @param {Date} [date=new Date()]
 * @param {number} [lat=26.8467]
 * @param {number} [lon=80.9462]
 * @returns {Object}
 */
export function getSunQiblaGuidance(date = new Date(), lat = 26.8467, lon = 80.9462) {
  const sun = getSunPosition(date, lat, lon);
  const qibla = getQiblaDirection(lat, lon);
  
  let diff = (qibla.bearingDeg - sun.azimuthDeg + 360) % 360;
  
  let turnDirection = 'right';
  let turnAngle = Math.round(diff);
  let simpleInstruction = '';

  if (turnAngle <= 8 || turnAngle >= 352) {
    simpleInstruction = '☀️ Face directly towards the Sun — you are facing the Kaaba!';
  } else if (Math.abs(turnAngle - 180) <= 8) {
    simpleInstruction = '☀️ Put your back directly to the Sun — you are facing the Kaaba!';
  } else if (turnAngle < 180) {
    turnDirection = 'right';
    simpleInstruction = `☀️ Face the Sun, then turn ${turnAngle}° to your RIGHT to face the Kaaba.`;
  } else {
    turnDirection = 'left';
    turnAngle = 360 - turnAngle;
    simpleInstruction = `☀️ Face the Sun, then turn ${turnAngle}° to your LEFT to face the Kaaba.`;
  }

  return {
    sunAzimuth: sun.azimuthDeg,
    sunAltitude: sun.altitudeDeg,
    isDaytime: sun.isDaytime,
    sunCompassDir: sun.compassDirection,
    qiblaBearing: Math.round(qibla.bearingDeg * 10) / 10,
    qiblaCompassDir: qibla.compassDirection,
    turnDirection,
    turnAngle,
    simpleInstruction
  };
}

export default {
  SYNODIC_MONTH,
  LUNAR_EPOCH_JD,
  JDN_HIJRI_EPOCH_CIVIL,
  JDN_HIJRI_EPOCH_ASTRO,
  HIJRI_LEAP_YEARS_IN_CYCLE,
  HIJRI_MONTHS,
  WEEKDAYS,
  MOON_PHASES,
  ISLAMIC_EVENTS,
  PRAYER_METHODS,
  toArabicNumerals,
  sanitizeOffset,
  isGregorianLeapYear,
  isHijriLeapYear,
  getDaysInHijriMonth,
  gregorianToJDN,
  jdnToGregorian,
  jdnToHijriTabular,
  hijriToJDN,
  hijriToGregorian,
  getMoonPhase,
  detectFasting,
  getHijriDate,
  getHijriMonthGrid,
  getQiblaDirection,
  computePrayerTimes,
  getSunPosition,
  getSunQiblaGuidance
};

