/**
 * location-service.ts - Real-Time Geolocation, Worldwide City Search & Astronomical Coordinates
 * High-Accuracy GPS, Open-Meteo + Photon Worldwide Geocoding, and Indian PIN Code Resolution.
 */

import { getQiblaDirection, computePrayerTimes } from './islamic-engine.js';
import citiesData from '../data/cities.json';

export interface UserLocation {
  city: string;
  region: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  timezone: string;
  tzOffsetHours: number;
  qibla: {
    bearingDeg: number;
    compassDirection: string;
    distanceKm: number;
  };
  prayerTimes: any;
  source: 'gps' | 'browser-tz' | 'ip' | 'manual' | 'default';
  nearbyHub?: {
    city: string;
    distanceKm: number;
  };
}

export function computeDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export interface CityRecord {
  city: string;
  region?: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  timezone: string;
  tzOffsetHours?: number;
  aliases?: string[];
}

// Map programmatic SEO cities into CityRecord format with complete multilingual aliases
const PROGRAMMATIC_CITIES: CityRecord[] = (citiesData as any[]).map(c => {
  const aliasList: string[] = [];
  if (c.names) {
    Object.values(c.names).forEach((val: any) => {
      if (val && typeof val === 'string' && !aliasList.includes(val)) aliasList.push(val);
    });
  }
  if (c.countries) {
    Object.values(c.countries).forEach((val: any) => {
      if (val && typeof val === 'string' && !aliasList.includes(val)) aliasList.push(val);
    });
  }
  return {
    city: c.name,
    country: c.country,
    countryCode: c.countryCode || '',
    lat: c.lat,
    lon: c.lon,
    timezone: c.tzName || 'UTC',
    tzOffsetHours: c.tzOffset,
    aliases: aliasList
  };
});

// Comprehensive Local Database of Major Indian and Regional Cities with Hindi & English aliases
const INDIAN_METROS_AND_TOWNS: CityRecord[] = [
  { city: 'New Delhi', region: 'Delhi', country: 'India', countryCode: 'IN', lat: 28.6139, lon: 77.2090, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['दिल्ली', 'नई दिल्ली', 'Delhi', 'NCR'] },
  { city: 'Kanpur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.4499, lon: 80.3319, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['कानपुर', 'कनपुर', 'Cawnpore'] },
  { city: 'Lucknow', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.8467, lon: 80.9462, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['लखनऊ', 'लखनौ'] },
  { city: 'Mumbai', region: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 19.0760, lon: 72.8777, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मुंबई', 'बॉम्बे', 'Bombay'] },
  { city: 'Bengaluru', region: 'Karnataka', country: 'India', countryCode: 'IN', lat: 12.9716, lon: 77.5946, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['बेंगलुरु', 'बैंगलोर', 'Bangalore'] },
  { city: 'Hyderabad', region: 'Telangana', country: 'India', countryCode: 'IN', lat: 17.3850, lon: 78.4867, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['हैदराबाद'] },
  { city: 'Ahmedabad', region: 'Gujarat', country: 'India', countryCode: 'IN', lat: 23.0225, lon: 72.5714, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['अहमदाबाद'] },
  { city: 'Chennai', region: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 13.0827, lon: 80.2707, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['चेन्नई', 'मद्रास', 'Madras'] },
  { city: 'Kolkata', region: 'West Bengal', country: 'India', countryCode: 'IN', lat: 22.5726, lon: 88.3639, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['कोलकाता', 'कलकत्ता', 'Calcutta'] },
  { city: 'Pune', region: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 18.5204, lon: 73.8567, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['पुणे', 'पूना'] },
  { city: 'Jaipur', region: 'Rajasthan', country: 'India', countryCode: 'IN', lat: 26.9124, lon: 75.7873, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['जयपुर'] },
  { city: 'Surat', region: 'Gujarat', country: 'India', countryCode: 'IN', lat: 21.1702, lon: 72.8311, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['सूरत'] },
  { city: 'Patna', region: 'Bihar', country: 'India', countryCode: 'IN', lat: 25.5941, lon: 85.1376, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['पटना'] },
  { city: 'Bhopal', region: 'Madhya Pradesh', country: 'India', countryCode: 'IN', lat: 23.2599, lon: 77.4126, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['भोपाल'] },
  { city: 'Indore', region: 'Madhya Pradesh', country: 'India', countryCode: 'IN', lat: 22.7196, lon: 75.8577, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['इंदौर'] },
  { city: 'Nagpur', region: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 21.1458, lon: 79.0882, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['नागपुर'] },
  { city: 'Varanasi', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 25.3176, lon: 82.9739, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['वाराणसी', 'बनारस', 'काशी', 'Benares'] },
  { city: 'Prayagraj', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 25.4358, lon: 81.8463, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['प्रयागराज', 'इलाहाबाद', 'Allahabad'] },
  { city: 'Agra', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.1767, lon: 78.0081, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['आगरा'] },
  { city: 'Meerut', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.9845, lon: 77.7064, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मेरठ'] },
  { city: 'Ghaziabad', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.6692, lon: 77.4538, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['गाजियाबाद'] },
  { city: 'Noida', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.5355, lon: 77.3910, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['नोएडा'] },
  { city: 'Aligarh', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.8974, lon: 78.0880, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['अलीगढ़', 'अलीगढ'] },
  { city: 'Bareilly', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.3670, lon: 79.4304, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['बरेली'] },
  { city: 'Moradabad', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.8386, lon: 78.7733, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मुरादाबाद'] },
  { city: 'Gorakhpur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.7606, lon: 83.3732, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['गोरखपुर'] },
  { city: 'Saharanpur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 29.9671, lon: 77.5460, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['सहारनपुर'] },
  { city: 'Jhansi', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 25.4484, lon: 78.5685, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['झांसी'] },
  { city: 'Firozabad', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.1593, lon: 78.3957, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['फिरोजाबाद'] },
  { city: 'Muzaffarnagar', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 29.4727, lon: 77.7085, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मुजफ्फरनगर'] },
  { city: 'Ayodhya', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.7922, lon: 82.1998, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['अयोध्या', 'फैजाबाद', 'Faizabad'] },
  { city: 'Mathura', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.4924, lon: 77.6737, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मथुरा'] },
  { city: 'Rampur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.8154, lon: 79.0257, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['रामपुर'] },
  { city: 'Unnao', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.5458, lon: 80.4878, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['उन्नाव'] },
  { city: 'Hardoi', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.3989, lon: 80.1311, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['हरदोई'] },
  { city: 'Sitapur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.5694, lon: 80.6789, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['सीतापुर'] },
  { city: 'Bijnor', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 29.3732, lon: 78.1358, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['बिजनौर'] },
  { city: 'Budaun', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.0345, lon: 79.1256, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['बदायूँ', 'Badaun'] },
  { city: 'Shahjahanpur', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.8825, lon: 79.9125, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['शाहजहांपुर'] },
  { city: 'Farrukhabad', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 27.3912, lon: 79.5806, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['फर्रुखाबाद', 'Fatehgarh'] },
  { city: 'Etawah', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.7769, lon: 79.0239, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['इटावा'] },
  { city: 'Srinagar', region: 'Jammu & Kashmir', country: 'India', countryCode: 'IN', lat: 34.0837, lon: 74.7973, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['श्रीनगर', 'سرینگر'] },
  { city: 'Jammu', region: 'Jammu & Kashmir', country: 'India', countryCode: 'IN', lat: 32.7266, lon: 74.8570, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['जम्मू'] },
  { city: 'Chandigarh', region: 'Punjab / Haryana', country: 'India', countryCode: 'IN', lat: 30.7333, lon: 76.7794, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['चंडीगढ़'] },
  { city: 'Ludhiana', region: 'Punjab', country: 'India', countryCode: 'IN', lat: 30.9010, lon: 75.8573, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['लुधियाना'] },
  { city: 'Amritsar', region: 'Punjab', country: 'India', countryCode: 'IN', lat: 31.6340, lon: 74.8723, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['अमृतसर'] },
  { city: 'Dehradun', region: 'Uttarakhand', country: 'India', countryCode: 'IN', lat: 30.3165, lon: 78.0322, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['देहरादून'] },
  { city: 'Ranchi', region: 'Jharkhand', country: 'India', countryCode: 'IN', lat: 23.3441, lon: 85.3096, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['रांची'] },
  { city: 'Jamshedpur', region: 'Jharkhand', country: 'India', countryCode: 'IN', lat: 22.8046, lon: 86.2029, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['जमशेदपुर'] },
  { city: 'Dhanbad', region: 'Jharkhand', country: 'India', countryCode: 'IN', lat: 23.7957, lon: 86.4304, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['धनबाद'] },
  { city: 'Bhubaneswar', region: 'Odisha', country: 'India', countryCode: 'IN', lat: 20.2961, lon: 85.8245, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['भुवनेश्वर'] },
  { city: 'Cuttack', region: 'Odisha', country: 'India', countryCode: 'IN', lat: 20.4625, lon: 85.8830, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['कटक'] },
  { city: 'Raipur', region: 'Chhattisgarh', country: 'India', countryCode: 'IN', lat: 21.2514, lon: 81.6296, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['रायपुर'] },
  { city: 'Guwahati', region: 'Assam', country: 'India', countryCode: 'IN', lat: 26.1445, lon: 91.7362, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['गुवाहाटी'] },
  { city: 'Kochi', region: 'Kerala', country: 'India', countryCode: 'IN', lat: 9.9312, lon: 76.2673, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['कोच्चि', 'Cochin'] },
  { city: 'Thiruvananthapuram', region: 'Kerala', country: 'India', countryCode: 'IN', lat: 8.5241, lon: 76.9366, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['Trivandrum'] },
  { city: 'Kozhikode', region: 'Kerala', country: 'India', countryCode: 'IN', lat: 11.2588, lon: 75.7804, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['Calicut'] },
  { city: 'Madurai', region: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 9.9252, lon: 78.1198, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['मदुरै'] },
  { city: 'Coimbatore', region: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 11.0168, lon: 76.9558, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5, aliases: ['कोयंबटूर'] },

  // --- PAKISTAN & SOUTH ASIA ---
  { city: 'Karachi', region: 'Sindh', country: 'Pakistan', countryCode: 'PK', lat: 24.8607, lon: 67.0011, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['کراچی', 'Karachi City'] },
  { city: 'Lahore', region: 'Punjab', country: 'Pakistan', countryCode: 'PK', lat: 31.5204, lon: 74.3587, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['لاہور'] },
  { city: 'Islamabad', region: 'Islamabad Capital Territory', country: 'Pakistan', countryCode: 'PK', lat: 33.6844, lon: 73.0479, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['اسلام آباد'] },
  { city: 'Rawalpindi', region: 'Punjab', country: 'Pakistan', countryCode: 'PK', lat: 33.5651, lon: 73.0169, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['راولپنڈی'] },
  { city: 'Peshawar', region: 'Khyber Pakhtunkhwa', country: 'Pakistan', countryCode: 'PK', lat: 34.0151, lon: 71.5249, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['پشاور'] },
  { city: 'Faisalabad', region: 'Punjab', country: 'Pakistan', countryCode: 'PK', lat: 31.4504, lon: 73.1350, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['فیصل آباد'] },
  { city: 'Multan', region: 'Punjab', country: 'Pakistan', countryCode: 'PK', lat: 30.1575, lon: 71.5249, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['ملتان'] },
  { city: 'Quetta', region: 'Balochistan', country: 'Pakistan', countryCode: 'PK', lat: 30.1798, lon: 66.9750, timezone: 'Asia/Karachi', tzOffsetHours: 5, aliases: ['کوئٹہ'] },
  { city: 'Dhaka', region: 'Dhaka', country: 'Bangladesh', countryCode: 'BD', lat: 23.8103, lon: 90.4125, timezone: 'Asia/Dhaka', tzOffsetHours: 6, aliases: ['ঢাকা'] },
  { city: 'Chittagong', region: 'Chittagong', country: 'Bangladesh', countryCode: 'BD', lat: 22.3569, lon: 91.7832, timezone: 'Asia/Dhaka', tzOffsetHours: 6, aliases: ['চট্টগ্রাম', 'Chattogram'] }
];

// Combine unique cities (Programmatic + Indian Metros & Towns)
const cityMap = new Map<string, CityRecord>();
[...INDIAN_METROS_AND_TOWNS, ...PROGRAMMATIC_CITIES].forEach(c => {
  const key = `${c.city.toLowerCase()}|${c.country.toLowerCase()}`;
  if (!cityMap.has(key)) {
    cityMap.set(key, c);
  }
});

export const POPULAR_CITIES: CityRecord[] = Array.from(cityMap.values());

export function createLocationRecord(cityData: {
  city: string; region?: string; country?: string; countryCode?: string;
  lat: number; lon: number; timezone?: string; tzOffsetHours?: number;
}, source: 'gps' | 'browser-tz' | 'ip' | 'manual' | 'default' = 'manual'): UserLocation {
  let tz = cityData.timezone || (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'Asia/Kolkata');
  
  // Safe Fallback: Only protect against incorrect automated IP guesses for Indian devices
  const isIndianDevice = tz.includes('Kolkata') || tz.includes('Calcutta') || (typeof new Date().getTimezoneOffset === 'function' && new Date().getTimezoneOffset() === -330);
  if (cityData.city === 'Karachi' && (source === 'ip' || source === 'default') && isIndianDevice) {
    cityData.city = 'Kanpur';
    cityData.region = 'Uttar Pradesh';
    cityData.country = 'India';
    cityData.countryCode = 'IN';
    cityData.lat = 26.4499;
    cityData.lon = 80.3319;
    tz = 'Asia/Kolkata';
    cityData.tzOffsetHours = 5.5;
  }

  let offsetHours = cityData.tzOffsetHours;
  if (offsetHours === undefined) {
    try {
      const now = new Date();
      const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
      const tzDate = new Date(now.toLocaleString('en-US', { timeZone: tz }));
      offsetHours = (tzDate.getTime() - utcDate.getTime()) / 3600000;
    } catch (e) {
      offsetHours = 5.5; // Default to IST
    }
  }

  const qibla = getQiblaDirection(cityData.lat, cityData.lon);
  const prayerTimes = computePrayerTimes(new Date(), cityData.lat, cityData.lon, offsetHours, 'standard', tz);

  return {
    city: cityData.city,
    region: cityData.region || '',
    country: cityData.country || '',
    countryCode: cityData.countryCode || '',
    lat: Math.round(cityData.lat * 10000) / 10000,
    lon: Math.round(cityData.lon * 10000) / 10000,
    timezone: tz,
    tzOffsetHours: offsetHours,
    qibla,
    prayerTimes,
    source
  };
}

/**
 * Searches worldwide cities, towns, villages, and PIN codes:
 * 1. Resolves 6-digit Indian PIN codes via official Postal API.
 * 2. Resolves 5-digit US/International ZIP codes via Zippopotam.
 * 3. Instant 0ms matching across local database with 10-language and Devanagari Hindi aliases.
 * 4. Free Open-Meteo Geocoding API for global cities and towns.
 * 5. Free Photon OpenStreetMap Geocoding API for rural villages, hamlets, and non-Latin queries.
 */
export async function searchCities(query: string): Promise<CityRecord[]> {
  const rawQ = query.trim();
  if (!rawQ) return POPULAR_CITIES;

  const q = rawQ.toLowerCase();

  // 1. PIN Code Resolution (Indian 6-Digit PIN Codes e.g. 208001, 110001, 226001)
  if (/^\d{6}$/.test(rawQ)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const pinRes = await fetch(`https://api.postalpincode.in/pincode/${rawQ}`, { signal: controller.signal });
      clearTimeout(timer);
      if (pinRes.ok) {
        const pinData = await pinRes.json();
        if (pinData && pinData[0]?.Status === 'Success' && Array.isArray(pinData[0].PostOffice)) {
          const offices = pinData[0].PostOffice;
          const district = offices[0]?.District || '';
          const state = offices[0]?.State || '';
          
          // Match district coordinates
          let lat = 26.8467;
          let lon = 80.9462;
          const matchedDistrict = POPULAR_CITIES.find(c => 
            district && (c.city.toLowerCase().includes(district.toLowerCase()) || (c.region && c.region.toLowerCase().includes(district.toLowerCase())))
          );
          if (matchedDistrict) {
            lat = matchedDistrict.lat;
            lon = matchedDistrict.lon;
          } else {
            try {
              const pRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(district + ', ' + state + ', India')}&limit=1`);
              if (pRes.ok) {
                const pData = await pRes.json();
                const coords = pData.features?.[0]?.geometry?.coordinates;
                if (coords && coords.length >= 2) {
                  lon = coords[0];
                  lat = coords[1];
                }
              }
            } catch (_) {}
          }

          const seen = new Set<string>();
          const pinMatches: CityRecord[] = [];
          for (const po of offices) {
            const name = po.Name;
            if (!seen.has(name)) {
              seen.add(name);
              pinMatches.push({
                city: `${name} (${rawQ})`,
                region: `${district}, ${state}`,
                country: 'India',
                countryCode: 'IN',
                lat,
                lon,
                timezone: 'Asia/Kolkata',
                tzOffsetHours: 5.5
              });
            }
            if (pinMatches.length >= 8) break;
          }
          if (pinMatches.length > 0) return pinMatches;
        }
      }
    } catch (_) {}
  }

  // 2. US / Global 5-Digit ZIP Code Resolution (e.g. 90210, 10001)
  if (/^\d{5}$/.test(rawQ)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const zipRes = await fetch(`https://api.zippopotam.us/us/${rawQ}`, { signal: controller.signal });
      clearTimeout(timer);
      if (zipRes.ok) {
        const zipData = await zipRes.json();
        if (zipData.places && zipData.places[0]) {
          const place = zipData.places[0];
          return [{
            city: `${place['place name']} (${rawQ})`,
            region: place.state,
            country: 'United States',
            countryCode: 'US',
            lat: parseFloat(place.latitude),
            lon: parseFloat(place.longitude),
            timezone: 'America/New_York'
          }];
        }
      }
    } catch (_) {}
  }

  // 3. Instant Local Matching across 120+ Cities & Multi-lingual Aliases
  const localMatches = POPULAR_CITIES.filter(c => {
    if (c.city.toLowerCase().includes(q)) return true;
    if (c.country.toLowerCase().includes(q)) return true;
    if (c.region && c.region.toLowerCase().includes(q)) return true;
    if (c.aliases && c.aliases.some(a => a.toLowerCase().includes(q))) return true;
    return false;
  });

  // 4. Online Worldwide Geocoding (Open-Meteo & Photon OpenStreetMap)
  if (q.length >= 2) {
    let apiMatches: CityRecord[] = [];

    // Attempt Open-Meteo Geocoding
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(rawQ)}&count=10&language=en&format=json`, {
        signal: controller.signal
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data.results && Array.isArray(data.results)) {
          apiMatches = data.results.map((r: any) => ({
            city: r.name,
            region: r.admin1 || '',
            country: r.country || '',
            countryCode: r.country_code || '',
            lat: r.latitude,
            lon: r.longitude,
            timezone: r.timezone || 'UTC'
          }));
        }
      }
    } catch (_) {}

    // Fallback: Photon API (OpenStreetMap) for tiny villages, hamlets, and non-Latin queries
    if (apiMatches.length === 0 || /[^\u0000-\u007F]/.test(rawQ)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        const pRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(rawQ)}&limit=8`, {
          signal: controller.signal
        });
        clearTimeout(timer);
        if (pRes.ok) {
          const pData = await pRes.json();
          if (pData.features && Array.isArray(pData.features)) {
            const photonMatches: CityRecord[] = pData.features.map((f: any) => {
              const props = f.properties || {};
              const coords = f.geometry?.coordinates || [0, 0];
              const isIndia = props.country === 'India' || props.countrycode === 'IN';
              return {
                city: props.name || rawQ,
                region: props.state || props.county || props.district || '',
                country: props.country || '',
                countryCode: (props.countrycode || '').toUpperCase(),
                lat: coords[1],
                lon: coords[0],
                timezone: isIndia ? 'Asia/Kolkata' : 'UTC',
                tzOffsetHours: isIndia ? 5.5 : undefined
              };
            });
            apiMatches = [...apiMatches, ...photonMatches];
          }
        }
      } catch (_) {}
    }

    if (apiMatches.length > 0) {
      const merged = [...localMatches];
      for (const item of apiMatches) {
        if (!merged.some(m => m.city.toLowerCase() === item.city.toLowerCase() && m.country.toLowerCase() === item.country.toLowerCase())) {
          merged.push(item);
        }
      }
      return merged;
    }
  }

  return localMatches;
}

/**
 * Acquires HIGH-ACCURACY GPS coordinates from device browser.
 */
export async function acquireGpsLocation(): Promise<UserLocation> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let city = 'GPS Position';
        let region = '';
        let country = '';
        let countryCode = '';

        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3000);
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`, {
            signal: controller.signal
          });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            city = data.city || data.locality || data.principalSubdivision || 'GPS Position';
            region = data.principalSubdivision || '';
            country = data.countryName || '';
            countryCode = data.countryCode || '';
          }
        } catch (e) {
          // Fallback if reverse geocoding request fails
        }

        // Cross-check GPS coordinates with nearest known district / metro hub
        let nearestHub = POPULAR_CITIES[0];
        let minKm = Infinity;
        for (const c of POPULAR_CITIES) {
          const km = computeDistanceKm(lat, lon, c.lat, c.lon);
          if (km < minKm) {
            minKm = km;
            nearestHub = c;
          }
        }

        // Build reassuring verified display name: "Rudrapur (near Gorakhpur)"
        let displayName = city && city !== 'GPS Position' ? city : `${nearestHub.city} Area`;
        if (city && nearestHub && city.toLowerCase() !== nearestHub.city.toLowerCase() && minKm <= 120) {
          displayName = `${city} (near ${nearestHub.city})`;
        }

        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
        const tzOffset = -new Date().getTimezoneOffset() / 60;

        const loc = createLocationRecord({
          city: displayName,
          region: region || nearestHub.region || '',
          country: country || nearestHub.country,
          countryCode: countryCode || nearestHub.countryCode,
          lat,
          lon,
          timezone: tz,
          tzOffsetHours: tzOffset
        }, 'gps');

        if (minKm <= 160 && nearestHub) {
          loc.nearbyHub = {
            city: nearestHub.city,
            distanceKm: minKm
          };
        }

        saveAndDispatch(loc);
        resolve(loc);
      },
      (err) => {
        reject(err);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  });
}

/**
 * Detects user location on page load:
 * 1. Checks LocalStorage. If the user previously selected a manual city or GPS, RESPECT IT!
 * 2. If no manual choice exists, attempts GPS or fast IP with clear source tags.
 */
export async function detectUserLocation(): Promise<UserLocation> {
  const browserTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'Asia/Kolkata';
  const isIndiaDevice = browserTz.includes('Kolkata') || browserTz.includes('Calcutta') || (typeof new Date().getTimezoneOffset === 'function' && new Date().getTimezoneOffset() === -330);

  // 1. Check LocalStorage Cache
  try {
    const cached = localStorage.getItem('miqat-user-location');
    if (cached) {
      const parsed = JSON.parse(cached);
      // Clean up stale guesses
      if ((parsed.city === 'Karachi' || parsed.city === 'Los Angeles') && (parsed.source === 'ip' || parsed.source === 'default') && isIndiaDevice) {
        localStorage.removeItem('miqat-user-location');
      } else if (parsed.city && parsed.lat) {
        const loc = createLocationRecord(parsed, parsed.source || 'manual');
        dispatchLocationUpdate(loc);
        return loc;
      }
    }
  } catch (e) {}

  // 2. Device GPS if permission was already granted
  try {
    if (typeof navigator !== 'undefined' && (navigator as any).permissions) {
      const perm = await (navigator as any).permissions.query({ name: 'geolocation' });
      if (perm.state === 'granted') {
        return await acquireGpsLocation();
      }
    }
  } catch (e) {}

  // 3. Fallback: IP Geolocation with 2.5s Strict Timeout (Primary: ipwho.is)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('https://ipwho.is/', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.latitude && data.longitude) {
        const isIndia = data.country_code === 'IN' || data.country === 'India';
        const tz = isIndia ? 'Asia/Kolkata' : (data.timezone?.id || browserTz);
        const tzOffset = isIndia ? 5.5 : ((data.timezone?.offset !== undefined) ? (data.timezone.offset / 3600) : (-new Date().getTimezoneOffset() / 60));

        try {
          if (data.city) localStorage.setItem('miqat-detected-ip-city', data.city);
        } catch (e) {}

        const loc = createLocationRecord({
          city: data.city || data.region || 'Local City',
          region: data.region || '',
          country: data.country || '',
          countryCode: data.country_code || '',
          lat: data.latitude,
          lon: data.longitude,
          timezone: tz,
          tzOffsetHours: tzOffset
        }, 'ip');

        saveAndDispatch(loc);
        return loc;
      }
    }
  } catch (err) {}

  // Secondary IP Fallback: freeipapi.com with 2.5s Strict Timeout
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('https://freeipapi.com/api/json', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.cityName && data.latitude && data.longitude) {
        const isIndia = data.countryCode === 'IN' || data.countryName === 'India';
        const tz = isIndia ? 'Asia/Kolkata' : (data.timeZone || browserTz);
        const tzOffset = isIndia ? 5.5 : (-new Date().getTimezoneOffset() / 60);

        try {
          if (data.cityName) localStorage.setItem('miqat-detected-ip-city', data.cityName);
        } catch (e) {}

        const loc = createLocationRecord({
          city: data.cityName || 'Local City',
          region: data.regionName || '',
          country: data.countryName || '',
          countryCode: data.countryCode || '',
          lat: data.latitude,
          lon: data.longitude,
          timezone: tz,
          tzOffsetHours: tzOffset
        }, 'ip');

        saveAndDispatch(loc);
        return loc;
      }
    }
  } catch (err) {}

  // 4. Instant Default Fallback City (Kanpur / Uttar Pradesh, India - UTC+5:30)
  const defaultCity = isIndiaDevice ? POPULAR_CITIES[1] : (POPULAR_CITIES.find(c => c.timezone === browserTz && c.city !== 'Los Angeles') || POPULAR_CITIES[1]);
  const loc = createLocationRecord(defaultCity, 'default');
  saveAndDispatch(loc);
  return loc;
}

export function setUserLocation(cityData: any) {
  const loc = createLocationRecord(cityData, 'manual');
  try {
    localStorage.setItem('miqat-saved-manual-location', JSON.stringify(loc));
    const currentIpCity = localStorage.getItem('miqat-detected-ip-city') || '';
    if (currentIpCity) {
      localStorage.setItem('miqat-ip-at-manual-choice', currentIpCity);
    }
  } catch (e) {}
  saveAndDispatch(loc);
}

function saveAndDispatch(loc: UserLocation) {
  try {
    localStorage.setItem('miqat-user-location', JSON.stringify(loc));
  } catch (e) {}
  dispatchLocationUpdate(loc);
}

function dispatchLocationUpdate(loc: UserLocation) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('miqat:location-updated', {
        detail: loc,
        bubbles: true
      })
    );
  }
}
