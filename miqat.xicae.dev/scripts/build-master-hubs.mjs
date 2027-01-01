import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const allTheCities = require('all-the-cities');
const rootDir = path.resolve(__dirname, '..');
const worldCities = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/world-cities.json'), 'utf8'));

const MAKKAH_LAT = 21.422487;
const MAKKAH_LON = 39.826206;
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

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

  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const compIdx = Math.round(qibla / 22.5) % 16;

  return {
    qibla: Math.round(qibla),
    qiblaPrecise: Math.round(qibla * 10) / 10,
    cardinal: points[compIdx],
    distanceKm
  };
}

function getMethod(countryCode) {
  const map = {
    IN: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
    PK: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
    BD: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
    AF: { method: 'Karachi (Hanafi)', methodKey: 'Karachi' },
    SA: { method: 'Umm al-Qura', methodKey: 'UmmAlQura' },
    AE: { method: 'General Authority (UAE)', methodKey: 'UmmAlQura' },
    QA: { method: 'Qatar Ministry', methodKey: 'UmmAlQura' },
    KW: { method: 'Kuwait Standard', methodKey: 'UmmAlQura' },
    OM: { method: 'Oman Standard', methodKey: 'UmmAlQura' },
    BH: { method: 'Bahrain Standard', methodKey: 'UmmAlQura' },
    EG: { method: 'Egyptian General Authority', methodKey: 'Egypt' },
    SD: { method: 'Egyptian General Authority', methodKey: 'Egypt' },
    US: { method: 'ISNA (North America)', methodKey: 'ISNA' },
    CA: { method: 'ISNA (North America)', methodKey: 'ISNA' },
    TR: { method: 'Diyanet / MWL', methodKey: 'MWL' },
    MA: { method: 'Morocco / MWL', methodKey: 'MWL' },
    DZ: { method: 'Algerian Ministry / MWL', methodKey: 'MWL' },
    TN: { method: 'Tunisian Ministry / MWL', methodKey: 'MWL' },
    IQ: { method: 'Iraqi Sunni Endowments', methodKey: 'MWL' },
    UZ: { method: 'Karachi Method', methodKey: 'Karachi' },
  };
  return map[countryCode] || { method: 'Muslim World League (MWL)', methodKey: 'MWL' };
}

function getTimezone(countryCode, lon) {
  switch (countryCode) {
    case 'IN': return { tzOffset: 5.5, tzName: 'Asia/Kolkata' };
    case 'PK': return { tzOffset: 5, tzName: 'Asia/Karachi' };
    case 'BD': return { tzOffset: 6, tzName: 'Asia/Dhaka' };
    case 'AF': return { tzOffset: 4.5, tzName: 'Asia/Kabul' };
    case 'ID':
      if (lon < 109) return { tzOffset: 7, tzName: 'Asia/Jakarta' };
      if (lon < 125) return { tzOffset: 8, tzName: 'Asia/Makassar' };
      return { tzOffset: 9, tzName: 'Asia/Jayapura' };
    case 'MY': return { tzOffset: 8, tzName: 'Asia/Kuala_Lumpur' };
    case 'SA': case 'QA': case 'KW': case 'BH': case 'IQ': return { tzOffset: 3, tzName: 'Asia/Riyadh' };
    case 'AE': case 'OM': return { tzOffset: 4, tzName: 'Asia/Dubai' };
    case 'EG': return { tzOffset: 2, tzName: 'Africa/Cairo' };
    case 'TR': return { tzOffset: 3, tzName: 'Europe/Istanbul' };
    case 'GB': return { tzOffset: 0, tzName: 'Europe/London' };
    case 'FR': case 'DE': case 'NL': case 'BE': case 'ES': case 'IT': case 'SE': case 'NO': case 'DK': case 'PL':
      return { tzOffset: 1, tzName: 'Europe/Paris' };
    case 'US':
      if (lon > -85) return { tzOffset: -5, tzName: 'America/New_York' };
      if (lon > -100) return { tzOffset: -6, tzName: 'America/Chicago' };
      if (lon > -115) return { tzOffset: -7, tzName: 'America/Denver' };
      return { tzOffset: -8, tzName: 'America/Los_Angeles' };
    case 'CA':
      if (lon > -68) return { tzOffset: -4, tzName: 'America/Halifax' };
      if (lon > -85) return { tzOffset: -5, tzName: 'America/Toronto' };
      if (lon > -100) return { tzOffset: -6, tzName: 'America/Winnipeg' };
      if (lon > -115) return { tzOffset: -7, tzName: 'America/Edmonton' };
      return { tzOffset: -8, tzName: 'America/Vancouver' };
    case 'AU':
      if (lon < 125) return { tzOffset: 8, tzName: 'Australia/Perth' };
      if (lon < 140) return { tzOffset: 9.5, tzName: 'Australia/Adelaide' };
      return { tzOffset: 10, tzName: 'Australia/Sydney' };
    case 'NG': return { tzOffset: 1, tzName: 'Africa/Lagos' };
    case 'MA': return { tzOffset: 1, tzName: 'Africa/Casablanca' };
    case 'DZ': return { tzOffset: 1, tzName: 'Africa/Algiers' };
    case 'TN': return { tzOffset: 1, tzName: 'Africa/Tunis' };
    case 'RU':
      if (lon < 45) return { tzOffset: 3, tzName: 'Europe/Moscow' };
      if (lon < 65) return { tzOffset: 5, tzName: 'Asia/Yekaterinburg' };
      return { tzOffset: 7, tzName: 'Asia/Novosibirsk' };
    default: {
      const approx = Math.round(lon / 15);
      return { tzOffset: approx, tzName: 'UTC' };
    }
  }
}

function cleanSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

console.log('Building Master Regional Hubs dataset...');
const masterHubs = [];
const usedSlugs = new Set();
const byCountryHubs = new Map();

// 1. Add all 3,539 core world cities
for (const wc of worldCities) {
  const hub = {
    slug: wc.slug,
    name: wc.name,
    country: wc.country,
    countryCode: wc.countryCode,
    lat: Math.round(wc.lat * 10000) / 10000,
    lon: Math.round(wc.lon * 10000) / 10000,
    tzOffset: wc.tzOffset,
    tzName: wc.tzName,
    qibla: wc.qibla,
    qiblaPrecise: wc.qiblaPrecise || wc.qibla,
    cardinal: wc.cardinal,
    distanceKm: wc.distanceKm,
    method: wc.method,
    methodKey: wc.methodKey,
    population: wc.population || 50000,
    areas: []
  };
  masterHubs.push(hub);
  usedSlugs.add(hub.slug);
  if (!byCountryHubs.has(hub.countryCode)) byCountryHubs.set(hub.countryCode, []);
  byCountryHubs.get(hub.countryCode).push(hub);
}

// 2. Sort all-the-cities by population descending
const sortedAtc = [...allTheCities].sort((a, b) => b.population - a.population);

// 3. Ensure top 3 cities for every country
const atcByCountry = new Map();
for (const c of sortedAtc) {
  if (!atcByCountry.has(c.country)) atcByCountry.set(c.country, []);
  atcByCountry.get(c.country).push(c);
}

function addAtcCity(c) {
  const baseSlug = cleanSlug(c.name);
  let slug = baseSlug;
  if (usedSlugs.has(slug)) slug = cleanSlug(`${c.name}-${c.country}`);
  if (usedSlugs.has(slug)) slug = cleanSlug(`${c.name}-${c.country}-${c.adminCode || ''}`);
  if (usedSlugs.has(slug)) slug = `${slug}-${Math.floor(Math.random() * 1000)}`;

  let countryName = c.country;
  try { countryName = regionNames.of(c.country) || c.country; } catch (_) {}

  const [lon, lat] = c.loc.coordinates;
  const qiblaData = computeQibla(lat, lon);
  const methodData = getMethod(c.country);
  const tzData = getTimezone(c.country, lon);

  const hub = {
    slug,
    name: c.name,
    country: countryName,
    countryCode: c.country,
    lat: Math.round(lat * 10000) / 10000,
    lon: Math.round(lon * 10000) / 10000,
    tzOffset: tzData.tzOffset,
    tzName: tzData.tzName,
    qibla: qiblaData.qibla,
    qiblaPrecise: qiblaData.qiblaPrecise,
    cardinal: qiblaData.cardinal,
    distanceKm: qiblaData.distanceKm,
    method: methodData.method,
    methodKey: methodData.methodKey,
    population: c.population,
    areas: []
  };

  masterHubs.push(hub);
  usedSlugs.add(hub.slug);
  if (!byCountryHubs.has(hub.countryCode)) byCountryHubs.set(hub.countryCode, []);
  byCountryHubs.get(hub.countryCode).push(hub);
  return hub;
}

for (const [code, list] of atcByCountry) {
  const existingInCountry = byCountryHubs.get(code)?.length || 0;
  if (existingInCountry < 3) {
    for (const c of list.slice(0, 3 - existingInCountry)) {
      addAtcCity(c);
    }
  }
}

// 4. Fill up to exactly 11,500 hubs
for (const c of sortedAtc) {
  if (masterHubs.length >= 11500) break;
  const baseSlug = cleanSlug(c.name);
  if (!usedSlugs.has(baseSlug) && !usedSlugs.has(cleanSlug(`${c.name}-${c.country}`))) {
    addAtcCity(c);
  }
}

console.log(`Generated ${masterHubs.length} Master Hubs across ${byCountryHubs.size} countries.`);

// 5. Cluster all remaining cities into their nearest master hub (spatial radius ~60km)
let clusteredCount = 0;
const hubSet = new Set(masterHubs.map(h => `${h.name}|${h.countryCode}`));

for (const c of sortedAtc) {
  if (hubSet.has(`${c.name}|${c.country}`)) continue;
  const cHubs = byCountryHubs.get(c.country);
  if (!cHubs || cHubs.length === 0) continue;

  const [lon, lat] = c.loc.coordinates;
  let nearestHub = null;
  let minD = 0.36; // ~(60km)^2 in degrees approx

  for (const h of cHubs) {
    const d = (h.lat - lat) ** 2 + (h.lon - lon) ** 2;
    if (d < minD) {
      minD = d;
      nearestHub = h;
    }
  }

  if (nearestHub && nearestHub.areas.length < 20) {
    if (!nearestHub.areas.includes(c.name)) {
      nearestHub.areas.push(c.name);
      clusteredCount++;
    }
  }
}

console.log(`Successfully clustered ${clusteredCount} surrounding towns/suburbs into hubs.`);

// Save master-hubs.json
const outputPath = path.join(rootDir, 'src/data/master-hubs.json');
fs.writeFileSync(outputPath, JSON.stringify(masterHubs, null, 2), 'utf8');
console.log(`Wrote ${masterHubs.length} hubs to ${outputPath}. File size: ${(fs.statSync(outputPath).size / 1024 / 1024).toFixed(2)} MB`);
