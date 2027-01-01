import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Import generator definitions directly (via dynamic import or tsx if needed, or compile)
// Since we want pure node execution without external compile dependencies,
// let's create a self-contained synthesis script that runs directly in Node.js.

import { generateSizePresets } from '../src/data/preset-definitions/sizes.ts';
import { generatePlatformPresets } from '../src/data/preset-definitions/platforms.ts';
import { generateConversionPresets } from '../src/data/preset-definitions/conversions.ts';
import { generateDevicePresets } from '../src/data/preset-definitions/devices.ts';
import { TARGET_LANGUAGES, getLocalizedTemplate } from '../src/data/preset-definitions/i18n-helpers.ts';

function buildMasterPresets() {
  console.log('[PRESETS] Generating master programmatic SEO presets...');

  const sizePresets = generateSizePresets();
  const platformPresets = generatePlatformPresets();
  const conversionPresets = generateConversionPresets();
  const devicePresets = generateDevicePresets();

  const allRawPresets = [];

  // 1. Process Size Presets
  for (const p of sizePresets) {
    const titles = {};
    const descriptions = {};
    const steps = {};
    const faqs = {};

    for (const lang of TARGET_LANGUAGES) {
      const t = getLocalizedTemplate(lang.code);
      titles[lang.code] = t.compressTitle
        .replace('{format}', p.formatLabel)
        .replace('{size}', p.sizeLabel);
      descriptions[lang.code] = t.descCompress
        .replace('{format}', p.formatLabel)
        .replace('{size}', p.sizeLabel);
      steps[lang.code] = [t.stepSelect, t.stepProcess, t.stepDownload];
      faqs[lang.code] = [
        {
          q: t.faqQualityQ.replace('{size}', p.sizeLabel),
          a: t.faqQualityA
        },
        {
          q: t.faqPrivacyQ,
          a: t.faqPrivacyA
        },
        {
          q: t.faqFormatQ.replace('{format}', p.formatLabel),
          a: t.faqFormatA.replace('{format}', p.formatLabel)
        }
      ];
    }

    allRawPresets.push({
      slug: p.slug,
      category: p.category,
      mediaType: p.mediaType,
      inputFormat: p.inputFormat,
      outputFormat: p.outputFormat,
      targetSizeBytes: p.targetSizeBytes,
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: null,
      titles,
      descriptions,
      steps,
      faqs
    });
  }

  // 2. Process Platform Presets
  for (const p of platformPresets) {
    const titles = {};
    const descriptions = {};
    const steps = {};
    const faqs = {};

    for (const lang of TARGET_LANGUAGES) {
      const t = getLocalizedTemplate(lang.code);
      titles[lang.code] = t.platformTitle
        .replace('{platform}', p.platformName)
        .replace('{task}', p.taskLabel);
      descriptions[lang.code] = t.descPlatform
        .replace('{platform}', p.platformName)
        .replace('{task}', p.taskLabel);
      steps[lang.code] = [t.stepSelect, t.stepProcess, t.stepDownload];
      faqs[lang.code] = [
        {
          q: `What are the file limits for ${p.platformName}?`,
          a: p.portalDescription
        },
        {
          q: t.faqPrivacyQ,
          a: t.faqPrivacyA
        },
        {
          q: `Will this file be accepted by ${p.platformName}?`,
          a: `Yes. All dimensions, bitrates, and containers are calibrated to pass ${p.platformName} automated upload checks.`
        }
      ];
    }

    allRawPresets.push({
      slug: p.slug,
      category: p.category,
      mediaType: p.mediaType,
      inputFormat: p.inputFormat,
      outputFormat: p.outputFormat,
      targetSizeBytes: p.targetSizeBytes,
      targetWidth: p.targetWidth,
      targetHeight: p.targetHeight,
      aspectRatio: null,
      fps: null,
      audioBitrate: null,
      titles,
      descriptions,
      steps,
      faqs
    });
  }

  // 3. Process Conversion Presets
  for (const p of conversionPresets) {
    const titles = {};
    const descriptions = {};
    const steps = {};
    const faqs = {};

    for (const lang of TARGET_LANGUAGES) {
      const t = getLocalizedTemplate(lang.code);
      titles[lang.code] = t.convertTitle
        .replace('{from}', p.fromName)
        .replace('{to}', p.toName);
      descriptions[lang.code] = t.descConvert
        .replace('{from}', p.fromName)
        .replace('{to}', p.toName);
      steps[lang.code] = [t.stepSelect, t.stepProcess, t.stepDownload];
      faqs[lang.code] = [
        {
          q: `Is ${p.fromName} to ${p.toName} conversion lossless?`,
          a: p.isLossless
            ? `Yes. The output stream preserves original data integrity without lossy quantization.`
            : `Conversion uses high-profile rate-distortion optimization to maintain transparent perceived quality.`
        },
        {
          q: t.faqPrivacyQ,
          a: t.faqPrivacyA
        },
        {
          q: `What engine is used to convert ${p.fromName}?`,
          a: `This conversion runs using browser-native ${p.transcodeEngine} with standard media pipelines.`
        }
      ];
    }

    allRawPresets.push({
      slug: p.slug,
      category: p.category,
      mediaType: p.mediaType,
      inputFormat: p.inputFormat,
      outputFormat: p.outputFormat,
      targetSizeBytes: null,
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: null,
      titles,
      descriptions,
      steps,
      faqs
    });
  }

  // 4. Process Device Presets
  for (const p of devicePresets) {
    const titles = {};
    const descriptions = {};
    const steps = {};
    const faqs = {};

    for (const lang of TARGET_LANGUAGES) {
      const t = getLocalizedTemplate(lang.code);
      titles[lang.code] = `${p.workflowTitle} • Online Media Tool`;
      descriptions[lang.code] = `${p.workflowSummary} Fast, high-fidelity media processing tool.`;
      steps[lang.code] = [t.stepSelect, t.stepProcess, t.stepDownload];
      faqs[lang.code] = [
        {
          q: `Why optimize footage from ${p.deviceName}?`,
          a: p.workflowSummary
        },
        {
          q: t.faqPrivacyQ,
          a: t.faqPrivacyA
        },
        {
          q: `Does this maintain high resolution?`,
          a: `Yes, color fidelity and audio tracks are preserved while eliminating bloated uncompressed bitrates.`
        }
      ];
    }

    allRawPresets.push({
      slug: p.slug,
      category: p.category,
      mediaType: p.mediaType,
      inputFormat: p.inputFormat,
      outputFormat: p.outputFormat,
      targetSizeBytes: null,
      targetWidth: p.targetWidth,
      targetHeight: p.targetHeight,
      aspectRatio: p.aspectRatio,
      fps: p.fps,
      audioBitrate: p.audioBitrate,
      titles,
      descriptions,
      steps,
      faqs
    });
  }

  console.log(`[PRESETS] Total unique core presets: ${allRawPresets.length}`);
  console.log(`[PRESETS] Total localized pages across ${TARGET_LANGUAGES.length} languages: ${allRawPresets.length * TARGET_LANGUAGES.length}`);

  const outPath = path.join(rootDir, 'src', 'data', 'master-presets.json');
  fs.writeFileSync(outPath, JSON.stringify(allRawPresets), 'utf8');
  console.log(`[PRESETS] Written to: ${outPath} (${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)} MB)`);
}

buildMasterPresets();
