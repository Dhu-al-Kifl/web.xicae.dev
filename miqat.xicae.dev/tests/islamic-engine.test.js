/**
 * ============================================================================
 * TEST SUITE: MIQAT ISLAMIC & CELESTIAL ENGINE (PHASE 1 VERIFICATION)
 * ============================================================================
 */

import {
  SYNODIC_MONTH,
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
  HIJRI_MONTHS,
  WEEKDAYS,
  MOON_PHASES
} from '../utils/islamic-engine.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  \x1b[32m✔\x1b[0m ${message}`);
  } else {
    failed++;
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message}`);
  }
}

function assertEqual(actual, expected, message) {
  const isMatch = actual === expected;
  if (isMatch) {
    passed++;
    console.log(`  \x1b[32m✔\x1b[0m ${message} (Value: ${actual})`);
  } else {
    failed++;
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message} (Expected: ${expected}, Got: ${actual})`);
  }
}

console.log('\n============================================================');
console.log('🧪 RUNNING MIQAT CELESTIAL ENGINE VERIFICATION SUITE');
console.log('============================================================\n');

// 1. LEAP YEAR DETECTION & CALENDAR BOUNDARIES
console.log('--- TEST GROUP 1: Leap Year & Calendar Arithmetic ---');
{
  // Gregorian Leap Years
  assertEqual(isGregorianLeapYear(2024), true, '2024 is a Gregorian leap year');
  assertEqual(isGregorianLeapYear(2026), false, '2026 is not a Gregorian leap year');
  assertEqual(isGregorianLeapYear(2000), true, '2000 is a Gregorian 400-year leap year');
  assertEqual(isGregorianLeapYear(1900), false, '1900 is an end-of-century non-leap year');

  // Hijri 30-Year Intercalary Cycle Leap Years
  // Cycle years: 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29
  // 1447 % 30 = 27 (Wait: 1447 = 48*30 + 7 -> cycle year 7 -> Leap!)
  // 1448 % 30 = 8 (Not leap)
  // 1449 % 30 = 9 (Wait: 1449 = 48*30 + 9 -> not leap; 1450 = 48*30 + 10 -> Leap!)
  assertEqual(isHijriLeapYear(1447), true, '1447 AH is a Hijri leap year (cycle year 7)');
  assertEqual(isHijriLeapYear(1448), false, '1448 AH is a standard common year (cycle year 8)');
  assertEqual(isHijriLeapYear(1450), true, '1450 AH is a Hijri leap year (cycle year 10)');

  // Dhu al-Hijjah (Month 12) length in leap vs common years
  assertEqual(getDaysInHijriMonth(1447, 12), 30, 'Dhu al-Hijjah 1447 has 30 days in leap year');
  assertEqual(getDaysInHijriMonth(1448, 12), 29, 'Dhu al-Hijjah 1448 has 29 days in common year');
  assertEqual(getDaysInHijriMonth(1448, 1), 30, 'Muharram has 30 days');
  assertEqual(getDaysInHijriMonth(1448, 2), 29, 'Safar has 29 days');
  assertEqual(getDaysInHijriMonth(1448, 9), 30, 'Ramadan has 30 days');
}

// 2. DYNAMIC OFFSET & TIMEZONE NORMALIZATION
console.log('\n--- TEST GROUP 2: Dynamic Offset & Timezone Handling ---');
{
  const fixedDate = new Date('2026-09-11T12:00:00Z');

  // Baseline (offset = 0)
  const baseHijri = getHijriDate(fixedDate, { offsetDays: 0, timeZone: 'UTC' });
  assert(baseHijri.day >= 1 && baseHijri.day <= 30, 'Baseline Hijri day is within valid range');

  // Offset +1 day
  const offsetPlus1 = getHijriDate(fixedDate, { offsetDays: 1, timeZone: 'UTC' });
  assertEqual(offsetPlus1.offsetDays, 1, 'Reported offset is +1');
  assert(
    (offsetPlus1.day === baseHijri.day + 1) || (baseHijri.day >= 29 && offsetPlus1.day === 1),
    `+1 Day offset advances day correctly (${baseHijri.day} -> ${offsetPlus1.day})`
  );

  // Offset -1 day
  const offsetMinus1 = getHijriDate(fixedDate, { offsetDays: -1, timeZone: 'UTC' });
  assertEqual(offsetMinus1.offsetDays, -1, 'Reported offset is -1');
  assert(
    (offsetMinus1.day === baseHijri.day - 1) || (baseHijri.day === 1 && offsetMinus1.day >= 29),
    `-1 Day offset regresses day correctly (${baseHijri.day} -> ${offsetMinus1.day})`
  );

  // Offset Sanitization & Clamping
  assertEqual(sanitizeOffset(-5), -2, 'Clamp lower bound -5 -> -2');
  assertEqual(sanitizeOffset(10), 2, 'Clamp upper bound 10 -> 2');
  assertEqual(sanitizeOffset('invalid'), 0, 'Fallback NaN offset -> 0');

  // Timezone Awareness
  const riyadhDate = getHijriDate(new Date('2026-09-11T22:00:00Z'), { timeZone: 'Asia/Riyadh' });
  const nyDate = getHijriDate(new Date('2026-09-11T22:00:00Z'), { timeZone: 'America/New_York' });
  assert(riyadhDate.timeZone === 'Asia/Riyadh', 'Target timezone Asia/Riyadh recognized');
  assert(nyDate.timeZone === 'America/New_York', 'Target timezone America/New_York recognized');
}

// 3. MOON PHASE & ILLUMINATION ALGORITHM
console.log('\n--- TEST GROUP 3: Moon Phase & Illumination Mathematics ---');
{
  const testDate = new Date('2026-09-11T12:00:00Z');
  const moon = getMoonPhase(testDate);

  assert(moon.moonAgeDays >= 0 && moon.moonAgeDays < SYNODIC_MONTH, `Moon age (${moon.moonAgeDays}d) within synodic cycle [0, 29.53)`);
  assert(moon.illumination >= 0 && moon.illumination <= 100, `Illumination percentage (${moon.illumination}%) within [0, 100]%`);
  assert(moon.phaseIndex >= 0 && moon.phaseIndex <= 7, `Phase index (${moon.phaseIndex}) within [0, 7]`);
  assert(typeof moon.phaseNameEn === 'string' && moon.phaseNameEn.length > 0, `English phase name present: "${moon.phaseNameEn}"`);
  assert(typeof moon.phaseNameAr === 'string' && moon.phaseNameAr.length > 0, `Arabic phase name present: "${moon.phaseNameAr}"`);
  assert(typeof moon.symbol === 'string', `Moon symbol present: ${moon.symbol}`);

  // Reference New Moon verification: Jan 6, 2000, 18:14 UTC
  const refNewMoon = new Date('2000-01-06T18:14:00Z');
  const newMoonData = getMoonPhase(refNewMoon);
  assert(newMoonData.moonAgeDays < 0.1 || newMoonData.moonAgeDays > 29.4, `Reference epoch age near 0 (Got: ${newMoonData.moonAgeDays}d)`);
  assertEqual(newMoonData.phaseIndex, 0, 'Reference epoch recognized as New Moon (index 0)');
  assert(newMoonData.illumination < 2, `Reference New Moon illumination near 0% (Got: ${newMoonData.illumination}%)`);
}

// 4. SUNNAH & ISLAMIC FASTING DETECTION
console.log('\n--- TEST GROUP 4: Sunnah Fasting Detection Logic ---');
{
  // Monday Fasting (weekdayIndex = 1)
  const mondayRegular = detectFasting(2, 5, 1);
  assertEqual(mondayRegular.isMonday, true, 'Detects Monday');
  assertEqual(mondayRegular.isSunnahFast, true, 'Monday is flagged as Sunnah fast');
  assert(mondayRegular.reasons.some(r => r.includes('Monday')), 'Includes Monday rationale');

  // Thursday Fasting (weekdayIndex = 4)
  const thursdayRegular = detectFasting(2, 5, 4);
  assertEqual(thursdayRegular.isThursday, true, 'Detects Thursday');
  assertEqual(thursdayRegular.isSunnahFast, true, 'Thursday is flagged as Sunnah fast');

  // Ayyam al-Beed (13, 14, 15)
  const day13 = detectFasting(2, 13, 3); // Wednesday
  const day14 = detectFasting(2, 14, 4); // Thursday (Both White Day + Thursday!)
  const day15 = detectFasting(2, 15, 5); // Friday

  assertEqual(day13.isAyyamAlBeed, true, '13th is Ayyam al-Beed');
  assertEqual(day13.isSunnahFast, true, '13th is flagged as Sunnah fast');
  assertEqual(day14.isAyyamAlBeed, true, '14th is Ayyam al-Beed');
  assert(day14.reasons.length >= 2, '14th on Thursday captures both Ayyam al-Beed and Thursday');
  assertEqual(day15.isAyyamAlBeed, true, '15th is Ayyam al-Beed');

  // Ramadan Compulsory Fast (Month 9)
  const ramadanDay = detectFasting(9, 15, 1);
  assertEqual(ramadanDay.isFardFast, true, 'Month 9 is marked as Fard Fast');
  assertEqual(ramadanDay.isSunnahFast, false, 'Ramadan is Fard, not voluntary Sunnah');

  // Prohibited Fasts: Eid al-Fitr (1 Shawwal) & Eid al-Adha (10 Dhu al-Hijjah)
  const eidFitr = detectFasting(10, 1, 1);
  assertEqual(eidFitr.isFastingProhibited, true, '1 Shawwal fasting is strictly prohibited');
  assertEqual(eidFitr.isFastDay, false, '1 Shawwal is not a fasting day');

  const eidAdha = detectFasting(12, 10, 4);
  assertEqual(eidAdha.isFastingProhibited, true, '10 Dhu al-Hijjah fasting is strictly prohibited');

  // Days of Tashreeq (11, 12, 13 Dhu al-Hijjah)
  const tashreeq11 = detectFasting(12, 11, 5);
  const tashreeq13 = detectFasting(12, 13, 0);
  assertEqual(tashreeq11.isFastingProhibited, true, '11 Dhu al-Hijjah (Tashreeq Day 1) is prohibited');
  assertEqual(tashreeq13.isFastingProhibited, true, '13 Dhu al-Hijjah is prohibited even though it is the 13th');
  assertEqual(tashreeq13.isFastDay, false, '13 Dhu al-Hijjah fastDay is false despite 13th number');

  // Day of Arafah (9 Dhu al-Hijjah)
  const arafah = detectFasting(12, 9, 3);
  assertEqual(arafah.isSunnahFast, true, 'Day of Arafah is recommended Sunnah');
}

// 5. BI-DIRECTIONAL CONVERSION & JDN MATHEMATICS
console.log('\n--- TEST GROUP 5: Bi-directional Conversion & Math Fallback ---');
{
  // Gregorian to JDN and back
  const jd2026 = gregorianToJDN(2026, 9, 11, 12, 0, 0);
  const backGreg = jdnToGregorian(jd2026);
  assertEqual(backGreg.year, 2026, 'Roundtrip Gregorian year 2026');
  assertEqual(backGreg.month, 9, 'Roundtrip Gregorian month 9');
  assertEqual(backGreg.day, 11, 'Roundtrip Gregorian day 11');

  // Tabular Hijri conversion
  const hijriTabular = jdnToHijriTabular(jd2026);
  assert(hijriTabular.year >= 1447 && hijriTabular.year <= 1449, `Tabular Hijri year is accurate (${hijriTabular.year})`);
  assert(hijriTabular.month >= 1 && hijriTabular.month <= 12, `Tabular Hijri month in range (${hijriTabular.month})`);
  assert(hijriTabular.day >= 1 && hijriTabular.day <= 30, `Tabular Hijri day in range (${hijriTabular.day})`);

  // Reverse: Hijri to Gregorian
  const testGDate = hijriToGregorian(1448, 3, 28);
  assert(testGDate instanceof Date, 'hijriToGregorian returns valid Date object');
  assertEqual(testGDate.getUTCFullYear(), 2026, 'Converted Gregorian year matches 2026');

  // Exact Astronomical Convergence tests
  const rabiThaniDay1 = hijriToGregorian(1448, 4, 1);
  assertEqual(rabiThaniDay1.toISOString().slice(0, 10), '2026-09-12', '1 Rabi al-Thani 1448 matches 2026-09-12');

  const rabiThaniDay10 = hijriToGregorian(1448, 4, 10);
  assertEqual(rabiThaniDay10.toISOString().slice(0, 10), '2026-09-21', '10 Rabi al-Thani 1448 matches 2026-09-21');

  const hRoundtrip = getHijriDate(rabiThaniDay10, { timeZone: 'UTC' });
  assertEqual(hRoundtrip.month, 4, 'Roundtrip Hijri month matches 4');
  assertEqual(hRoundtrip.day, 10, 'Roundtrip Hijri day matches 10');
}

// 6. ARABIC FORMATTING & FULL CALENDAR ENGINE
console.log('\n--- TEST GROUP 6: Formatting & Arabic Numerals ---');
{
  assertEqual(toArabicNumerals(1448), '١٤٤٨', 'Arabic numeral conversion for 1448');
  assertEqual(toArabicNumerals('28 Safar'), '٢٨ Safar', 'Arabic numeral conversion mixed string');

  const todayData = getHijriDate(new Date('2026-09-11T12:00:00Z'), { timeZone: 'UTC' });
  assert(todayData.hijriFormattedEn.includes('1448 AH') || todayData.hijriFormattedEn.includes('1447 AH'), 'Formatted English Hijri string valid');
  assert(!todayData.hijriFormattedEn.includes('BC'), 'Hijri date never contains BC string');
  assertEqual(todayData.era, 'AH', 'Era is strictly AH for positive Hijri years');
  assert(todayData.hijriFormattedAr.includes('هـ'), 'Formatted Arabic Hijri string contains هـ');

  // Monthly Calendar Grid Generator
  const grid = getHijriMonthGrid(1448, 3);
  assertEqual(grid.days.length, 30, 'Rabi al-Awwal has 30 days in grid');
  assertEqual(grid.days[0].day, 1, 'First day is 1');
  assertEqual(grid.days[29].day, 30, 'Last day is 30');
  assert(grid.days[12].fasting.isAyyamAlBeed, 'Day 13 in grid has isAyyamAlBeed=true');
  assert(grid.firstDayWeekday >= 0 && grid.firstDayWeekday <= 6, 'First day weekday is valid index [0-6]');

  // Offset Grid Testing (+1 and -1)
  const gridOffsetPlus = getHijriMonthGrid(1448, 3, { offsetDays: 1 });
  assertEqual(gridOffsetPlus.offsetDays, 1, 'Offset +1 correctly recorded');
  const day1Normal = grid.days[0].gregorianDate.getTime();
  const day1OffsetPlus = gridOffsetPlus.days[0].gregorianDate.getTime();
  assertEqual(day1Normal - day1OffsetPlus, 86400000, '+1 offset shifts Gregorian companion date backward by 1 day');

  const gridOffsetMinus = getHijriMonthGrid(1448, 3, { offsetDays: -1 });
  assertEqual(gridOffsetMinus.offsetDays, -1, 'Offset -1 correctly recorded');
  const day1OffsetMinus = gridOffsetMinus.days[0].gregorianDate.getTime();
  assertEqual(day1OffsetMinus - day1Normal, 86400000, '-1 offset shifts Gregorian companion date forward by 1 day');

  // Leap Year Month 12 Grid Testing (1447 vs 1448)
  const grid1447M12 = getHijriMonthGrid(1447, 12);
  assertEqual(grid1447M12.days.length, 30, 'Dhu al-Hijjah 1447 (leap year) has 30 days');
  const grid1448M12 = getHijriMonthGrid(1448, 12);
  assertEqual(grid1448M12.days.length, 29, 'Dhu al-Hijjah 1448 (common year) has 29 days');
}

// 7. QIBLA DIRECTION & GEODESIC KAABA MATHEMATICS
console.log('\n--- TEST GROUP 7: Qibla Direction & Geodesic Mathematics ---');
{
  // Makkah itself
  const makkahQibla = getQiblaDirection(21.4225, 39.8262);
  assert(makkahQibla.distanceKm <= 5, 'Makkah distance to itself is near 0 km');

  // Kanpur, India (lat 26.4499, lon 80.3319)
  const kanpurQibla = getQiblaDirection(26.4499, 80.3319);
  assertEqual(kanpurQibla.compassDirection, 'W', 'Kanpur Qibla compass quadrant is W');
  assert(kanpurQibla.bearingDeg >= 270 && kanpurQibla.bearingDeg <= 273, `Kanpur Qibla bearing within [270°, 273°] (Got: ${kanpurQibla.bearingDeg}°)`);
  assert(kanpurQibla.distanceKm >= 4100 && kanpurQibla.distanceKm <= 4300, `Kanpur distance to Kaaba in range [4100, 4300] km (Got: ${kanpurQibla.distanceKm} km)`);

  // London, UK (lat 51.5074, lon -0.1278)
  const londonQibla = getQiblaDirection(51.5074, -0.1278);
  assertEqual(londonQibla.compassDirection, 'ESE', 'London Qibla compass quadrant is ESE');
  assert(londonQibla.bearingDeg >= 118 && londonQibla.bearingDeg <= 121, `London Qibla bearing within [118°, 121°] (Got: ${londonQibla.bearingDeg}°)`);

  // New York, USA (lat 40.7128, lon -74.0060)
  const nyQibla = getQiblaDirection(40.7128, -74.0060);
  assertEqual(nyQibla.compassDirection, 'ENE', 'New York Qibla compass quadrant is ENE');
  assert(nyQibla.bearingDeg >= 56 && nyQibla.bearingDeg <= 60, `New York Qibla bearing within [56°, 60°] (Got: ${nyQibla.bearingDeg}°)`);
}

console.log('\n============================================================');
console.log(`🏁 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
console.log('============================================================\n');

if (failed > 0) {
  process.exit(1);
}
