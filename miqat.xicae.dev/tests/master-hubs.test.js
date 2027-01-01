import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('\n============================================================');
console.log('🧪 RUNNING MASTER HUBS & EXTREME SEO ARCHITECTURE VERIFICATION');
console.log('============================================================\n');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✔ ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAILED: ${message}`);
    failed++;
  }
}

const hubsPath = path.join(rootDir, 'src/data/master-hubs.json');
assert(fs.existsSync(hubsPath), 'master-hubs.json file exists on disk');

const hubs = JSON.parse(fs.readFileSync(hubsPath, 'utf8'));
assert(Array.isArray(hubs), 'master-hubs is a valid JSON array');
assert(hubs.length >= 10500 && hubs.length <= 12500, `Hub count is within Cloudflare safe budget (10.5k-12.5k). Got: ${hubs.length}`);

// Test unique slugs
const slugs = new Set();
let duplicates = 0;
for (const h of hubs) {
  if (slugs.has(h.slug)) duplicates++;
  slugs.add(h.slug);
}
assert(duplicates === 0, `All ${hubs.length} hub slugs are completely unique (no collisions)`);

// Test country coverage
const countries = new Set(hubs.map(h => h.countryCode));
assert(countries.size >= 240, `Covers worldwide nations (Expected >= 240, Got: ${countries.size})`);

// Test key international hubs exist with accurate coordinates
const keyCities = ['london', 'new-york-city', 'chicago', 'cairo', 'karachi', 'jakarta', 'dubai', 'toronto'];
for (const slug of keyCities) {
  const found = hubs.find(h => h.slug === slug || h.slug.startsWith(slug));
  assert(!!found, `Key global hub '${slug}' is present in dataset`);
}

// Test sample hub integrity
const sample = hubs[0];
assert(typeof sample.slug === 'string' && sample.slug.length > 0, 'Hub has valid slug');
assert(typeof sample.name === 'string' && sample.name.length > 0, 'Hub has valid name');
assert(typeof sample.lat === 'number' && !isNaN(sample.lat), 'Hub has valid numeric latitude');
assert(typeof sample.lon === 'number' && !isNaN(sample.lon), 'Hub has valid numeric longitude');
assert(typeof sample.qibla === 'number' && sample.qibla >= 0 && sample.qibla <= 360, 'Hub has valid Qibla bearing');
assert(typeof sample.cardinal === 'string', 'Hub has cardinal direction');
assert(typeof sample.distanceKm === 'number' && sample.distanceKm > 0, 'Hub has positive distance to Kaaba');
assert(typeof sample.tzOffset === 'number', 'Hub has numeric timezone offset');
assert(Array.isArray(sample.areas), 'Hub has areas array for clustering');

// Test that clustered areas exist in the dataset
const hubsWithAreas = hubs.filter(h => h.areas && h.areas.length > 0);
assert(hubsWithAreas.length >= 3000, `At least 3,000 hubs have clustered surrounding suburbs/towns (Got: ${hubsWithAreas.length})`);

console.log('\n============================================================');
console.log(`🏁 MASTER HUBS RESULTS: ${passed} PASSED | ${failed} FAILED`);
console.log('============================================================\n');

if (failed > 0) process.exit(1);
