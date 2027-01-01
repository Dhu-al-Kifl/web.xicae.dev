import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const worldCities = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/world-cities.json'), 'utf-8'));

const host = 'miqat.xicae.dev';
const key = 'c4b8e9a2f71d4e3a8905b1c2d3e4f5a6';
const keyLocation = `https://${host}/${key}.txt`;

// Gather high-priority core URLs
const urlList = [
  `https://${host}`,
  `https://${host}/prayer-times`,
  `https://${host}/qibla-finder`,
  `https://${host}/qibla`,
  `https://${host}/sehri-iftar-times`,
  `https://${host}/ramadan-2027`,
  `https://${host}/hijri-calendar`,
  `https://${host}/islamic-date-today`,
  `https://${host}/islamic-date-converter`,
  `https://${host}/moon-sighting`,
  `https://${host}/day-of-ashura`,
  `https://${host}/eid-ul-adha-2027`,
  `https://${host}/eid-ul-fitr-2027`,
  `https://${host}/laylat-al-qadr`,
  `https://${host}/about`,
  `https://${host}/privacy`,
  `https://${host}/terms`
];

// Add verified city prayer times URLs
for (const c of worldCities) {
  urlList.push(`https://${host}/prayer-times/${c.slug}`);
}

console.log(`Total URLs prepared for IndexNow: ${urlList.length}`);

async function sendBatch(batch, batchNumber, retries = 3) {
  const payload = {
    host,
    key,
    keyLocation,
    urlList: batch
  };

  console.log(`Sending Batch ${batchNumber} (${batch.length} URLs) to api.indexnow.org...`);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch('https://api.indexnow.org/IndexNow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8'
        },
        body: JSON.stringify(payload)
      });

      console.log(`Batch ${batchNumber} Response Status: ${res.status} ${res.statusText}`);
      if (res.status === 200 || res.status === 202) {
        console.log(`✓ Batch ${batchNumber} accepted by IndexNow search engines (Bing, Yandex, etc.)!`);
        return true;
      } else {
        const text = await res.text();
        console.log(`Response text: ${text}`);
      }
    } catch (err) {
      console.error(`Attempt ${attempt} for batch ${batchNumber} failed:`, err.message);
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 3000));
      }
    }
  }
  return false;
}

async function main() {
  const BATCH_SIZE = 1500;
  for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
    const batch = urlList.slice(i, i + BATCH_SIZE);
    await sendBatch(batch, Math.floor(i / BATCH_SIZE) + 1);
    await new Promise(r => setTimeout(r, 1200));
  }
}

main();
