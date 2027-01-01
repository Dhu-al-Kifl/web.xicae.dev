import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const host = 'compress.xicae.dev';
const key = 'compress-xicae-indexnow-2026';
const keyLocation = `https://${host}/${key}.txt`;

const masterPresetsPath = path.join(rootDir, 'src', 'data', 'master-presets.json');
let masterPresets = [];
if (fs.existsSync(masterPresetsPath)) {
  masterPresets = JSON.parse(fs.readFileSync(masterPresetsPath, 'utf8'));
}

const urlList = [
  `https://${host}/`,
  `https://${host}/compress/pdf`,
  `https://${host}/compress/webp`,
  `https://${host}/studio/audio`
];

for (const p of masterPresets.slice(0, 500)) {
  urlList.push(`https://${host}/tool/${p.slug}`);
}

console.log(`[INDEXNOW] Prepared ${urlList.length} canonical URLs for search engine submission...`);

async function sendBatch(batch, batchNumber, retries = 3) {
  const payload = {
    host,
    key,
    keyLocation,
    urlList: batch
  };

  console.log(`[INDEXNOW] Submitting Batch ${batchNumber} (${batch.length} URLs) to api.indexnow.org...`);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch('https://api.indexnow.org/IndexNow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });

      console.log(`[INDEXNOW] Batch ${batchNumber} Status: ${res.status} ${res.statusText}`);
      if (res.status === 200 || res.status === 202) {
        console.log(`✓ Batch ${batchNumber} accepted by Bing, Yandex, and IndexNow partners.`);
        return true;
      }
    } catch (err) {
      console.warn(`[INDEXNOW] Attempt ${attempt} failed: ${err.message}`);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }
  return false;
}

async function main() {
  const BATCH_SIZE = 1000;
  for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
    const batch = urlList.slice(i, i + BATCH_SIZE);
    await sendBatch(batch, Math.floor(i / BATCH_SIZE) + 1);
    await new Promise((r) => setTimeout(r, 1000));
  }
}

main().catch((err) => console.error('[INDEXNOW] Submission error:', err));
