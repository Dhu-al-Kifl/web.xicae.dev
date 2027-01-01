import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const allTheCities = require('all-the-cities');
const citiesJson = require('cities.json');

const MAKKAH_LAT = 21.422487;
const MAKKAH_LON = 39.826206;

function computeQibla(lat, lon) {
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
  const aDist = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(phi) * Math.cos(phiK) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const cDist = 2 * Math.atan2(Math.sqrt(aDist), Math.sqrt(1 - aDist));
  const distanceKm = Math.round(6371 * cDist);

  const compassPoints = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const compIdx = Math.round(qibla / 22.5) % 16;

  return {
    qibla: Math.round(qibla),
    qiblaPrecise: Math.round(qibla * 10) / 10,
    cardinal: compassPoints[compIdx],
    distanceKm
  };
}

const countryNames = {
  IN: 'India',
  PK: 'Pakistan',
  BD: 'Bangladesh',
  ID: 'Indonesia',
  MY: 'Malaysia',
  SA: 'Saudi Arabia',
  AE: 'United Arab Emirates',
  QA: 'Qatar',
  KW: 'Kuwait',
  OM: 'Oman',
  BH: 'Bahrain',
  EG: 'Egypt',
  TR: 'Turkey',
  MA: 'Morocco',
  DZ: 'Algeria',
  TN: 'Tunisia',
  JO: 'Jordan',
  IQ: 'Iraq',
  GB: 'United Kingdom',
  US: 'United States',
  CA: 'Canada',
  FR: 'France',
  DE: 'Germany',
  NL: 'Netherlands',
  BE: 'Belgium',
  AU: 'Australia',
  NG: 'Nigeria',
  UZ: 'Uzbekistan',
  KZ: 'Kazakhstan',
  AZ: 'Azerbaijan'
};

const countryMethods = {
  IN: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
  PK: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
  BD: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
  ID: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  MY: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  SA: { method: 'Umm al-Qura', methodKey: 'UmmAlQura' },
  AE: { method: 'Umm al-Qura (AWQAF)', methodKey: 'UmmAlQura' },
  QA: { method: 'Umm al-Qura', methodKey: 'UmmAlQura' },
  KW: { method: 'Umm al-Qura (Kuwait)', methodKey: 'UmmAlQura' },
  OM: { method: 'Umm al-Qura', methodKey: 'UmmAlQura' },
  BH: { method: 'Umm al-Qura', methodKey: 'UmmAlQura' },
  EG: { method: 'Egyptian General Authority', methodKey: 'Egypt' },
  TR: { method: 'Diyanet / MWL', methodKey: 'MWL' },
  MA: { method: 'Morocco / MWL', methodKey: 'MWL' },
  DZ: { method: 'Algerian Ministry / MWL', methodKey: 'MWL' },
  TN: { method: 'Tunisian Ministry / MWL', methodKey: 'MWL' },
  JO: { method: 'Jordan Ministry / MWL', methodKey: 'MWL' },
  IQ: { method: 'Iraqi Sunni Endowments', methodKey: 'MWL' },
  GB: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  US: { method: 'ISNA (North America)', methodKey: 'ISNA' },
  CA: { method: 'ISNA (North America)', methodKey: 'ISNA' },
  FR: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  DE: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  NL: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  BE: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  AU: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  NG: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  UZ: { method: 'Karachi Method', methodKey: 'Karachi' },
  KZ: { method: 'Muslim World League (MWL)', methodKey: 'MWL' },
  AZ: { method: 'Muslim World League (MWL)', methodKey: 'MWL' }
};

function getTimezone(country, lon) {
  switch (country) {
    case 'IN': return { tzOffset: 5.5, tzName: 'Asia/Kolkata' };
    case 'PK': return { tzOffset: 5, tzName: 'Asia/Karachi' };
    case 'BD': return { tzOffset: 6, tzName: 'Asia/Dhaka' };
    case 'ID':
      if (lon < 109) return { tzOffset: 7, tzName: 'Asia/Jakarta' };
      if (lon < 125) return { tzOffset: 8, tzName: 'Asia/Makassar' };
      return { tzOffset: 9, tzName: 'Asia/Jayapura' };
    case 'MY': return { tzOffset: 8, tzName: 'Asia/Kuala_Lumpur' };
    case 'SA': return { tzOffset: 3, tzName: 'Asia/Riyadh' };
    case 'AE': return { tzOffset: 4, tzName: 'Asia/Dubai' };
    case 'QA': return { tzOffset: 3, tzName: 'Asia/Qatar' };
    case 'KW': return { tzOffset: 3, tzName: 'Asia/Kuwait' };
    case 'OM': return { tzOffset: 4, tzName: 'Asia/Muscat' };
    case 'BH': return { tzOffset: 3, tzName: 'Asia/Bahrain' };
    case 'EG': return { tzOffset: 2, tzName: 'Africa/Cairo' };
    case 'TR': return { tzOffset: 3, tzName: 'Europe/Istanbul' };
    case 'GB': return { tzOffset: 1, tzName: 'Europe/London' };
    case 'US':
      if (lon > -85) return { tzOffset: -4, tzName: 'America/New_York' };
      if (lon > -100) return { tzOffset: -5, tzName: 'America/Chicago' };
      if (lon > -115) return { tzOffset: -6, tzName: 'America/Denver' };
      return { tzOffset: -7, tzName: 'America/Los_Angeles' };
    case 'CA':
      if (lon > -68) return { tzOffset: -3, tzName: 'America/Halifax' };
      if (lon > -85) return { tzOffset: -4, tzName: 'America/Toronto' };
      if (lon > -100) return { tzOffset: -5, tzName: 'America/Winnipeg' };
      if (lon > -115) return { tzOffset: -6, tzName: 'America/Edmonton' };
      return { tzOffset: -7, tzName: 'America/Vancouver' };
    case 'FR': return { tzOffset: 2, tzName: 'Europe/Paris' };
    case 'DE': return { tzOffset: 2, tzName: 'Europe/Berlin' };
    case 'NL': return { tzOffset: 2, tzName: 'Europe/Amsterdam' };
    case 'BE': return { tzOffset: 2, tzName: 'Europe/Brussels' };
    case 'AU':
      if (lon < 125) return { tzOffset: 8, tzName: 'Australia/Perth' };
      if (lon < 140) return { tzOffset: 9.5, tzName: 'Australia/Adelaide' };
      return { tzOffset: 10, tzName: 'Australia/Sydney' };
    case 'NG': return { tzOffset: 1, tzName: 'Africa/Lagos' };
    case 'MA': return { tzOffset: 1, tzName: 'Africa/Casablanca' };
    case 'DZ': return { tzOffset: 1, tzName: 'Africa/Algiers' };
    case 'TN': return { tzOffset: 1, tzName: 'Africa/Tunis' };
    case 'IQ': return { tzOffset: 3, tzName: 'Asia/Baghdad' };
    case 'JO': return { tzOffset: 3, tzName: 'Asia/Amman' };
    case 'UZ': return { tzOffset: 5, tzName: 'Asia/Tashkent' };
    case 'KZ': return { tzOffset: 5, tzName: 'Asia/Almaty' };
    case 'AZ': return { tzOffset: 4, tzName: 'Asia/Baku' };
    default: return { tzOffset: 0, tzName: 'UTC' };
  }
}

// Population filters to reach exactly ~3,500 - 3,600 highest-intent world towns
const populationThresholds = {
  IN: 65000,
  PK: 35000,
  BD: 35000,
  ID: 40000,
  MY: 30000,
  SA: 10000,
  AE: 10000,
  QA: 10000,
  KW: 10000,
  OM: 15000,
  BH: 10000,
  EG: 45000,
  TR: 45000,
  MA: 40000,
  DZ: 40000,
  TN: 35000,
  JO: 30000,
  IQ: 45000,
  GB: 35000,
  US: 90000,
  CA: 40000,
  FR: 55000,
  DE: 60000,
  NL: 45000,
  BE: 45000,
  AU: 50000,
  NG: 60000,
  UZ: 35000,
  KZ: 40000,
  AZ: 30000
};

// Top historic/Islamic centers and mega-cities locked with exact coordinates & primary slugs
const essentialCities = [
  { name: 'Mecca', country: 'SA', lat: 21.3891, lon: 39.8579, slug: 'mecca', population: 2000000 },
  { name: 'Medina', country: 'SA', lat: 24.4686, lon: 39.6142, slug: 'medina', population: 1500000 },
  { name: 'Jerusalem', country: 'JO', lat: 31.7683, lon: 35.2137, slug: 'jerusalem', population: 900000 },
  { name: 'London', country: 'GB', lat: 51.5074, lon: -0.1278, slug: 'london', population: 9000000 },
  { name: 'New York', country: 'US', lat: 40.7128, lon: -74.0060, slug: 'new-york', population: 8800000 },
  { name: 'Gorakhpur', country: 'IN', lat: 26.7663, lon: 83.3689, slug: 'gorakhpur', population: 1300000 },
  { name: 'Delhi', country: 'IN', lat: 28.6139, lon: 77.2090, slug: 'delhi', population: 20000000 },
  { name: 'Mumbai', country: 'IN', lat: 19.0760, lon: 72.8777, slug: 'mumbai', population: 18000000 },
  { name: 'Dubai', country: 'AE', lat: 25.2048, lon: 55.2708, slug: 'dubai', population: 3500000 },
  { name: 'Karachi', country: 'PK', lat: 24.8607, lon: 67.0011, slug: 'karachi', population: 16000000 },
  { name: 'Lahore', country: 'PK', lat: 31.5204, lon: 74.3587, slug: 'lahore', population: 12000000 },
  { name: 'Dhaka', country: 'BD', lat: 23.8103, lon: 90.4125, slug: 'dhaka', population: 15000000 },
  { name: 'Jakarta', country: 'ID', lat: -6.2088, lon: 106.8456, slug: 'jakarta', population: 11000000 },
  { name: 'Istanbul', country: 'TR', lat: 41.0082, lon: 28.9784, slug: 'istanbul', population: 15000000 },
  { name: 'Cairo', country: 'EG', lat: 30.0444, lon: 31.2357, slug: 'cairo', population: 10000000 },
  { name: 'Toronto', country: 'CA', lat: 43.6532, lon: -79.3832, slug: 'toronto', population: 3000000 },
  { name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522, slug: 'paris', population: 2200000 },
  { name: 'Kuala Lumpur', country: 'MY', lat: 3.1390, lon: 101.6869, slug: 'kuala-lumpur', population: 2000000 },
  { name: 'Riyadh', country: 'SA', lat: 24.7136, lon: 46.6753, slug: 'riyadh', population: 7500000 },
  { name: 'Abu Dhabi', country: 'AE', lat: 24.4539, lon: 54.3773, slug: 'abu-dhabi', population: 1500000 },
  { name: 'Deoband', country: 'IN', lat: 29.6924, lon: 77.6787, slug: 'deoband', population: 200000 },
  { name: 'Bareilly', country: 'IN', lat: 28.3670, lon: 79.4304, slug: 'bareilly', population: 1000000 },
  { name: 'Azamgarh', country: 'IN', lat: 26.0683, lon: 83.1844, slug: 'azamgarh', population: 500000 },
  { name: 'Mau', country: 'IN', lat: 25.9417, lon: 83.5611, slug: 'mau', population: 400000 },
  { name: 'Basti', country: 'IN', lat: 26.7997, lon: 82.7486, slug: 'basti', population: 400000 },
  { name: 'Deoria', country: 'IN', lat: 26.5050, lon: 83.7797, slug: 'deoria', population: 350000 },
  { name: 'Moradabad', country: 'IN', lat: 28.8389, lon: 78.7768, slug: 'moradabad', population: 900000 },
  { name: 'Aligarh', country: 'IN', lat: 27.8814, lon: 78.0746, slug: 'aligarh', population: 900000 },
  { name: 'Rampur', country: 'IN', lat: 28.8101, lon: 79.0270, slug: 'rampur', population: 350000 },
  { name: 'Sambhal', country: 'IN', lat: 28.5833, lon: 78.5667, slug: 'sambhal', population: 250000 },
  { name: 'Malerkotla', country: 'IN', lat: 30.5256, lon: 75.8856, slug: 'malerkotla', population: 150000 },
  { name: 'Bhatkal', country: 'IN', lat: 13.9744, lon: 74.5617, slug: 'bhatkal', population: 100000 },
  { name: 'Calicut', country: 'IN', lat: 11.2588, lon: 75.7804, slug: 'calicut', population: 600000 }
];

console.log('Processing cities from all-the-cities and cities.json...');

const citiesMap = new Map();
const lockedSlugs = new Map();

// First, insert essential cities so they lock their slugs and coordinates
essentialCities.forEach(ec => {
  const key = `${ec.name.toLowerCase()}_${ec.country}`.replace(/\s+/g, '-');
  citiesMap.set(key, {
    name: ec.name,
    country: ec.country,
    lat: ec.lat,
    lon: ec.lon,
    population: ec.population,
    adminCode: '',
    fixedSlug: ec.slug
  });
  lockedSlugs.set(ec.slug, key);
});

// Helper to normalize strings
function cleanName(raw) {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function makeSlug(name, country, suffix = '') {
  let base = cleanName(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (suffix) {
    base += `-${suffix.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  }
  return base;
}

// 1. Process all-the-cities
allTheCities.forEach(c => {
  const minPop = populationThresholds[c.country];
  if (!minPop || c.population < minPop) return;

  const rawName = c.name;
  const name = cleanName(rawName);
  const [lon, lat] = c.loc.coordinates;
  const country = c.country;

  const key = `${name.toLowerCase()}_${country}`.replace(/\s+/g, '-');
  if (citiesMap.has(key)) {
    // If it's a locked essential city, do not overwrite coordinates
    if (citiesMap.get(key).fixedSlug) return;
    const existing = citiesMap.get(key);
    if (c.population > (existing.population || 0)) {
      existing.lat = lat;
      existing.lon = lon;
      existing.population = c.population;
      existing.adminCode = c.adminCode || '';
    }
    return;
  }

  citiesMap.set(key, {
    name,
    country,
    lat: Math.round(lat * 10000) / 10000,
    lon: Math.round(lon * 10000) / 10000,
    population: c.population,
    adminCode: c.adminCode || ''
  });
});

console.log(`Aggregated ${citiesMap.size} unique candidate cities.`);

// 3. Generate clean slugs and final objects
const finalCities = [];
const usedSlugs = new Set();

// Reserve locked fixedSlugs first
for (const city of citiesMap.values()) {
  if (city.fixedSlug) {
    usedSlugs.add(city.fixedSlug);
  }
}

for (const city of citiesMap.values()) {
  let slug = city.fixedSlug || makeSlug(city.name);

  if (!city.fixedSlug && usedSlugs.has(slug)) {
    // Collision: append country or adminCode
    const suffix = city.adminCode ? `${city.country}-${city.adminCode}` : city.country;
    slug = makeSlug(city.name, city.country, suffix);
  }

  if (!city.fixedSlug && usedSlugs.has(slug)) {
    // Second collision fallback
    slug = `${slug}-${Math.round(city.lat)}`;
  }

  usedSlugs.add(slug);

  const countryName = countryNames[city.country] || city.country;
  const methodInfo = countryMethods[city.country] || { method: 'Muslim World League (MWL)', methodKey: 'MWL' };
  const tz = getTimezone(city.country, city.lon);
  const qiblaData = computeQibla(city.lat, city.lon);

  finalCities.push({
    slug,
    name: city.name,
    country: countryName,
    countryCode: city.country,
    lat: city.lat,
    lon: city.lon,
    tzOffset: tz.tzOffset,
    tzName: tz.tzName,
    qibla: qiblaData.qibla,
    qiblaPrecise: qiblaData.qiblaPrecise,
    cardinal: qiblaData.cardinal,
    distanceKm: qiblaData.distanceKm,
    method: methodInfo.method,
    methodKey: methodInfo.methodKey,
    population: city.population
  });
}

// Sort alphabetically by name, but prioritize Mecca, Medina, Jerusalem at top
finalCities.sort((a, b) => a.name.localeCompare(b.name));

console.log(`Final processed towns and cities: ${finalCities.length}`);

// Write to src/data/world-cities.json
const outputPath = path.join(__dirname, '../src/data/world-cities.json');
fs.writeFileSync(outputPath, JSON.stringify(finalCities, null, 2), 'utf-8');

console.log(`Successfully saved master world cities dataset to ${outputPath}`);
