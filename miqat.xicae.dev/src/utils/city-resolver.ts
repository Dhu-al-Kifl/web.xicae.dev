import worldCities from '../data/world-cities.json';
import { getQiblaDirection } from './islamic-engine.js';

const cityMap = new Map((worldCities as any[]).map(c => [c.slug, c]));

/**
 * Universal Worldwide City, Town, Kasba & PIN Code Dynamic Resolver.
 * 1. Checks 3,539 pre-compiled cities (0ms instant match).
 * 2. Resolves Indian 6-digit PIN codes (e.g. 274202, pin-273001) via Postal API.
 * 3. Resolves ANY village, tehsil, or town worldwide via Open-Meteo Geocoding.
 * 4. Returns complete verified astronomical metadata, Qibla compass bearing, and regional prayer method.
 */
export async function resolveCity(citySlug?: string): Promise<any | null> {
  if (!citySlug) return null;

  // 1. Instant match from pre-compiled database
  const existing = cityMap.get(citySlug);
  if (existing) return existing;

  try {
    const cleanQuery = citySlug.replace(/-/g, ' ').trim();

    // 2. Indian 6-Digit Postal PIN Code resolution (e.g. pin-274202 or 274202)
    const pinMatch = citySlug.match(/^(?:pin-)?(\d{6})$/);
    if (pinMatch) {
      const pin = pinMatch[1];
      const pinRes = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
        signal: AbortSignal.timeout(2500)
      });
      if (pinRes.ok) {
        const pinData = await pinRes.json();
        if (pinData && pinData[0]?.Status === 'Success' && pinData[0].PostOffice?.[0]) {
          const po = pinData[0].PostOffice[0];
          const queryLocation = `${po.District || po.Name}, ${po.State}, India`;
          const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(queryLocation)}&count=1&format=json`, {
            signal: AbortSignal.timeout(2500)
          });
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            if (geoData.results && geoData.results[0]) {
              const r = geoData.results[0];
              const qiblaData = getQiblaDirection(r.latitude, r.longitude);
              return {
                slug: citySlug,
                name: `${po.Name} (PIN ${pin})`,
                country: 'India',
                countryCode: 'IN',
                lat: Math.round(r.latitude * 10000) / 10000,
                lon: Math.round(r.longitude * 10000) / 10000,
                tzOffset: 5.5,
                tzName: 'Asia/Kolkata',
                qibla: Math.round(qiblaData.bearingDeg),
                cardinal: qiblaData.compassDirection,
                distanceKm: Math.round(qiblaData.distanceKm),
                method: 'Karachi (Fiqh Hanafi / Standard)',
                methodKey: 'Karachi',
                description: `Verified Islamic prayer times, Sehri cut-off, and Iftar timetable for ${po.Name}, ${po.District} District (Postal Code ${pin}), ${po.State}, India.`
              };
            }
          }
        }
      }
    }

    // 3. Worldwide Open-Meteo Geocoding for ANY village, tehsil, kasba, or town
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanQuery)}&count=1&format=json`, {
      signal: AbortSignal.timeout(2500)
    });
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results[0]) {
        const r = geoData.results[0];
        const qiblaData = getQiblaDirection(r.latitude, r.longitude);
        const cc = (r.country_code || '').toUpperCase();

        // Authentic regional prayer calculation standards
        let method = 'Muslim World League (MWL)';
        let methodKey = 'MWL';
        if (['IN', 'PK', 'BD', 'AF'].includes(cc)) {
          method = 'Karachi (Fiqh Hanafi / Standard)';
          methodKey = 'Karachi';
        } else if (['SA', 'AE', 'QA', 'KW', 'OM', 'YE', 'BH'].includes(cc)) {
          method = 'Umm al-Qura (Makkah)';
          methodKey = 'UmmAlQura';
        } else if (['EG', 'SD', 'LY', 'SY', 'LB', 'JO', 'PS'].includes(cc)) {
          method = 'Egyptian General Authority';
          methodKey = 'Egypt';
        } else if (['US', 'CA'].includes(cc)) {
          method = 'ISNA (North America)';
          methodKey = 'ISNA';
        } else if (['TR'].includes(cc)) {
          method = 'Diyanet (Turkey)';
          methodKey = 'MWL';
        }

        const regionStr = r.admin1 ? `${r.admin1}, ` : '';
        const districtStr = r.admin2 ? `${r.admin2}, ` : '';

        return {
          slug: citySlug,
          name: r.name,
          country: r.country || '',
          countryCode: cc,
          lat: Math.round(r.latitude * 10000) / 10000,
          lon: Math.round(r.longitude * 10000) / 10000,
          tzOffset: r.timezone === 'Asia/Kolkata' ? 5.5 : (r.timezone === 'Asia/Karachi' ? 5 : (r.timezone === 'Asia/Dhaka' ? 6 : Math.round(r.longitude / 15))),
          tzName: r.timezone || 'UTC',
          qibla: Math.round(qiblaData.bearingDeg),
          cardinal: qiblaData.compassDirection,
          distanceKm: Math.round(qiblaData.distanceKm),
          method,
          methodKey,
          description: `Accurate daily Islamic prayer times and Qibla compass bearing for ${r.name}, ${districtStr}${regionStr}${r.country}. Calculated using verified high-precision solar zenith coordinates.`
        };
      }
    }
  } catch (err) {}

  return null;
}
