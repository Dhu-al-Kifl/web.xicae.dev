/**
 * fix-ssr-placeholders.mjs
 * 
 * Fixes all --:-- placeholder pages by injecting SSR computePrayerTimes into frontmatter
 * and replacing placeholder elements with actual SSR values.
 * 
 * Run: node scripts/fix-ssr-placeholders.mjs
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pagesDir = join(__dirname, '..', 'src', 'pages');

// Files already fixed manually - skip them
const ALREADY_FIXED = new Set([
  'prayer-times/[city].astro',
  '[lang]/prayer-times/[city].astro',
]);

// Recursively find all .astro files with --:-- 
function findFiles(dir, base = '') {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const rel = base ? `${base}/${entry}` : entry;
    if (statSync(full).isDirectory()) {
      results.push(...findFiles(full, rel));
    } else if (entry.endsWith('.astro')) {
      const content = readFileSync(full, 'utf8');
      if (content.includes('--:--') && !ALREADY_FIXED.has(rel)) {
        results.push({ full, rel, content });
      }
    }
  }
  return results;
}

// Detect what kind of page this is and what import path to use
function getImportPath(rel) {
  const depth = rel.split('/').length - 1;
  return '../'.repeat(depth) + 'utils/islamic-engine.js';
}

// Check if the page has computePrayerTimes client-side (in <script> tag)
function hasClientSideCompute(content) {
  return content.includes('computePrayerTimes') && content.includes('<script>');
}

// Check if it already imports computePrayerTimes in frontmatter
function hasSSRImport(content) {
  // Look for import in frontmatter (between --- and ---)
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatterMatch) return false;
  return frontmatterMatch[1].includes('computePrayerTimes');
}

// The SSR computation block to inject
function getSSRBlock() {
  return `
// ---- SSR Prayer Times (Google crawls these actual values) ----
const ssrNow = new Date();
const ssrPrayer = computePrayerTimes(ssrNow, city.lat, city.lon, city.tzOffset, 'standard', city.tzName, city.methodKey);
const ssrFajr    = ssrPrayer?.fajrFormatted    || ssrPrayer?.fajr?.timeFormatted    || '--:--';
const ssrSunrise = ssrPrayer?.sunriseFormatted || ssrPrayer?.sunrise?.timeFormatted || '--:--';
const ssrDhuhr   = ssrPrayer?.dhuhrFormatted   || ssrPrayer?.dhuhr?.timeFormatted   || '--:--';
const ssrAsr     = ssrPrayer?.asrFormatted     || ssrPrayer?.asr?.timeFormatted     || '--:--';
const ssrMaghrib = ssrPrayer?.maghribFormatted || ssrPrayer?.maghrib?.timeFormatted || '--:--';
const ssrIsha    = ssrPrayer?.ishaFormatted    || ssrPrayer?.isha?.timeFormatted    || '--:--';
const ssrSehri   = ssrFajr;   // Sehri ends at Fajr
const ssrIftar   = ssrMaghrib; // Iftar starts at Maghrib`;
}

// Map of element IDs to their SSR variable
const ID_TO_VAR = {
  'city-pt-fajr': '{ssrFajr}',
  'city-pt-sunrise': '{ssrSunrise}',
  'city-pt-dhuhr': '{ssrDhuhr}',
  'city-pt-asr': '{ssrAsr}',
  'city-pt-maghrib': '{ssrMaghrib}',
  'city-pt-isha': '{ssrIsha}',
  'city-fasting-sehri': '{ssrSehri}',
  'city-fasting-iftar': '{ssrIftar}',
  'city-fajr-time': '{ssrFajr}',
  'city-isha-time': '{ssrIsha}',
  'city-dhuhr-time': '{ssrDhuhr}',
  'city-asr-time': '{ssrAsr}',
  'city-maghrib-time': '{ssrMaghrib}',
  'city-tahajjud-time': '{ssrIsha}',  // Tahajjud = after Isha
  'city-jummah-time': '{ssrDhuhr}',   // Jummah = Dhuhr on Friday
};

let fixedCount = 0;
let skippedCount = 0;

const files = findFiles(pagesDir);
console.log(`Found ${files.length} files with --:-- placeholders to fix\n`);

for (const { full, rel, content } of files) {
  console.log(`Processing: ${rel}`);
  
  if (!hasClientSideCompute(content)) {
    console.log(`  ⚠️  Skip: no computePrayerTimes client-side script found\n`);
    skippedCount++;
    continue;
  }

  if (hasSSRImport(content)) {
    console.log(`  ✓ Already has SSR import, just replacing placeholders\n`);
  }

  let modified = content;

  // Step 1: Add import to frontmatter if not already there
  if (!hasSSRImport(content)) {
    const importPath = getImportPath(rel);
    // Find the last import line in frontmatter and add after it
    modified = modified.replace(
      /^(---\n[\s\S]*?)(import worldCities from ['"]\S+['"];)/m,
      (match, before, worldCitiesImport) => {
        return `${before}${worldCitiesImport}\nimport { computePrayerTimes } from '${importPath}';`;
      }
    );
    
    // If above didn't match, try to add after any existing import
    if (modified === content) {
      modified = modified.replace(
        /^(---\n)(import .*\n)/m,
        (match, dashes, firstImport) => `${dashes}${firstImport}import { computePrayerTimes } from '${getImportPath(rel)}';\n`
      );
    }
  }

  // Step 2: Inject SSR computation block before closing ---
  if (!modified.includes('ssrFajr')) {
    // Find the closing --- of frontmatter
    modified = modified.replace(
      /^(---\n[\s\S]*?)(^---)$/m,
      (match, frontmatter, closingDashes) => {
        return `${frontmatter}${getSSRBlock()}\n${closingDashes}`;
      }
    );
  }

  // Step 3: Replace --:-- placeholders for known IDs
  for (const [id, ssrVar] of Object.entries(ID_TO_VAR)) {
    // Pattern: id="city-pt-fajr" class="..." >--:--</p>
    modified = modified.replace(
      new RegExp(`(id="${id}"[^>]*>)--:--(<\\/p>)`, 'g'),
      `$1${ssrVar}$2`
    );
  }

  // Step 4: Also handle generic --:-- in spans/divs near prayer time context
  // For pages with single prayer focus (fajr-time, isha-time etc.)
  // Replace standalone --:-- that appear as the main time display
  modified = modified.replace(
    /<(p|span|div)([^>]*class="[^"]*(?:font-mono-tech|time-display|prayer-time)[^"]*"[^>]*)>--:--<\/\1>/g,
    (match, tag, attrs) => {
      // Try to infer which prayer from context
      if (rel.includes('fajr')) return `<${tag}${attrs}>{ssrFajr}</${tag}>`;
      if (rel.includes('isha')) return `<${tag}${attrs}>{ssrIsha}</${tag}>`;
      if (rel.includes('dhuhr')) return `<${tag}${attrs}>{ssrDhuhr}</${tag}>`;
      if (rel.includes('asr')) return `<${tag}${attrs}>{ssrAsr}</${tag}>`;
      if (rel.includes('maghrib')) return `<${tag}${attrs}>{ssrMaghrib}</${tag}>`;
      if (rel.includes('tahajjud')) return `<${tag}${attrs}>{ssrIsha}</${tag}>`;
      if (rel.includes('jummah')) return `<${tag}${attrs}>{ssrDhuhr}</${tag}>`;
      if (rel.includes('sehri')) return `<${tag}${attrs}>{ssrFajr}</${tag}>`;
      return match; // unchanged
    }
  );

  if (modified !== content) {
    writeFileSync(full, modified, 'utf8');
    console.log(`  ✅ Fixed!\n`);
    fixedCount++;
  } else {
    console.log(`  ⚠️  No changes made (pattern might differ)\n`);
    skippedCount++;
  }
}

console.log(`\n📊 Summary:`);
console.log(`  Fixed: ${fixedCount} files`);
console.log(`  Skipped: ${skippedCount} files`);
console.log(`\nRun 'npm run build' to verify all changes compile correctly.`);
