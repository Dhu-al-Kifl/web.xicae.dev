import worldCities from '../../data/world-cities.json';
import { calculateQibla } from './celestial';

export interface ResolvedLocation {
  name: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  timezoneName?: string;
  recommendedCalculationMethod: 'UmmAlQura' | 'MuslimWorldLeague' | 'ISNA' | 'Egyptian' | 'Karachi' | 'Tehran';
  recommendedAsrSchool: 'Shafi' | 'Hanafi';
  source: 'database_match' | 'postal_pincode' | 'live_geocoding' | 'fallback_mecca';
  fallbackOccurred?: boolean;
  unresolvedQuery?: string;
}

const cityList = worldCities as any[];
const citySlugMap = new Map<string, any>();
const cityNameMap = new Map<string, any>();

for (const c of cityList) {
  if (c.slug) citySlugMap.set(c.slug.toLowerCase(), c);
  if (c.name) cityNameMap.set(c.name.toLowerCase(), c);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function resolveLocation(query?: string): Promise<ResolvedLocation> {
  if (!query || !query.trim()) {
    return {
      name: 'Makkah',
      country: 'Saudi Arabia',
      countryCode: 'SA',
      latitude: 21.4225,
      longitude: 39.8262,
      timezoneOffsetHours: 3,
      timezoneName: 'Asia/Riyadh',
      recommendedCalculationMethod: 'UmmAlQura',
      recommendedAsrSchool: 'Shafi',
      source: 'fallback_mecca'
    };
  }

  const clean = query.trim();
  const slug = slugify(clean);
  const lower = clean.toLowerCase();

  // 1. Instant match in pre-compiled 3,500+ world cities
  const directSlug = citySlugMap.get(slug);
  if (directSlug) {
    return formatCityResult(directSlug, 'database_match');
  }

  const directName = cityNameMap.get(lower);
  if (directName) {
    return formatCityResult(directName, 'database_match');
  }

  // Handle "City, Country" or "City, State, Country" format (standard format used by AI models)
  if (clean.includes(',')) {
    const parts = clean.split(',').map(p => p.trim().toLowerCase());
    const targetCity = parts[0];
    const targetCountryOrState = parts.slice(1).join(' ');

    const compositeMatch = cityList.find(c => {
      const cName = c.name.toLowerCase();
      const cCountry = (c.country || '').toLowerCase();
      const cCode = (c.countryCode || '').toLowerCase();
      const cityMatches = cName === targetCity || cName.startsWith(targetCity) || targetCity.startsWith(cName) || c.slug.includes(targetCity);
      const countryMatches = cCountry.includes(targetCountryOrState) || targetCountryOrState.includes(cCountry) || cCode === targetCountryOrState;
      return cityMatches && countryMatches;
    });

    if (compositeMatch) {
      return formatCityResult(compositeMatch, 'database_match');
    }
  }

  // Prefix / substring match for common cities (e.g. "London" -> "London", "New York" -> "New York City")
  const subMatch = cityList.find(c =>
    c.name.toLowerCase().startsWith(lower) ||
    c.slug.toLowerCase().startsWith(slug) ||
    c.name.toLowerCase().includes(lower)
  );
  if (subMatch) {
    return formatCityResult(subMatch, 'database_match');
  }

  // 3. Worldwide Open-Meteo Geocoding for any village, town, or city
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=1&format=json`, {
      signal: AbortSignal.timeout(2500)
    });
    if (geoRes.ok) {
      const geoData: any = await geoRes.json();
      if (geoData.results && geoData.results[0]) {
        const r = geoData.results[0];
        const cc = (r.country_code || '').toUpperCase();

        let method: ResolvedLocation['recommendedCalculationMethod'] = 'MuslimWorldLeague';
        let asr: ResolvedLocation['recommendedAsrSchool'] = 'Shafi';

        if (['IN', 'PK', 'BD', 'AF'].includes(cc)) {
          method = 'Karachi';
          asr = 'Hanafi';
        } else if (['SA', 'AE', 'QA', 'KW', 'OM', 'YE', 'BH'].includes(cc)) {
          method = 'UmmAlQura';
          asr = 'Shafi';
        } else if (['EG', 'SD', 'LY', 'SY', 'LB', 'JO', 'PS'].includes(cc)) {
          method = 'Egyptian';
          asr = 'Shafi';
        } else if (['US', 'CA'].includes(cc)) {
          method = 'ISNA';
          asr = 'Shafi';
        } else if (['IR'].includes(cc)) {
          method = 'Tehran';
          asr = 'Shafi';
        }

        // Approximate timezone from longitude if not provided
        const tzEst = Math.round((r.longitude / 15) * 2) / 2;

        return {
          name: `${r.name}${r.admin1 ? ', ' + r.admin1 : ''}`,
          country: r.country || cc,
          countryCode: cc,
          latitude: Number(r.latitude.toFixed(4)),
          longitude: Number(r.longitude.toFixed(4)),
          timezoneOffsetHours: tzEst,
          timezoneName: r.timezone,
          recommendedCalculationMethod: method,
          recommendedAsrSchool: asr,
          source: 'live_geocoding'
        };
      }
    }
  } catch {
    // Fallback to Makkah
  }

  return {
    name: 'Makkah',
    country: 'Saudi Arabia',
    countryCode: 'SA',
    latitude: 21.4225,
    longitude: 39.8262,
    timezoneOffsetHours: 3,
    timezoneName: 'Asia/Riyadh',
    recommendedCalculationMethod: 'UmmAlQura',
    recommendedAsrSchool: 'Shafi',
    source: 'fallback_mecca',
    fallbackOccurred: Boolean(clean && clean.toLowerCase() !== 'makkah' && clean.toLowerCase() !== 'mecca'),
    unresolvedQuery: clean || undefined
  };
}

function formatCityResult(c: any, source: ResolvedLocation['source']): ResolvedLocation {
  let method: ResolvedLocation['recommendedCalculationMethod'] = 'MuslimWorldLeague';
  let asr: ResolvedLocation['recommendedAsrSchool'] = 'Shafi';

  const mKey = c.methodKey || '';
  if (mKey === 'UmmAlQura' || c.countryCode === 'SA') method = 'UmmAlQura';
  else if (mKey === 'Karachi' || ['IN', 'PK', 'BD', 'AF'].includes(c.countryCode)) {
    method = 'Karachi';
    asr = 'Hanafi';
  } else if (mKey === 'Egypt' || c.countryCode === 'EG') method = 'Egyptian';
  else if (mKey === 'ISNA' || ['US', 'CA'].includes(c.countryCode)) method = 'ISNA';

  return {
    name: c.name,
    country: c.country,
    countryCode: c.countryCode,
    latitude: c.lat,
    longitude: c.lon,
    timezoneOffsetHours: c.tzOffset !== undefined ? c.tzOffset : 0,
    timezoneName: c.tzName,
    recommendedCalculationMethod: method,
    recommendedAsrSchool: asr,
    source
  };
}
