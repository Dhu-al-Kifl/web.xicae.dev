/**
 * scripts/obfuscate-dist.mjs
 * Anti-Reverse-Engineering & Code Protection for compress.xicae.dev
 *
 * Mangles and encrypts all proprietary client-side JavaScript (workers, engines,
 * audio DSP, video math, controllers, OPFS vault) while safeguarding dynamic imports
 * and external WebAssembly loaders.
 */

import fs from 'node:fs';
import path from 'node:path';
import JavaScriptObfuscator from 'javascript-obfuscator';

const DIST_DIR = path.resolve('dist');
const ASTRO_DIR = path.resolve('dist/_astro');

// Whitelist of proprietary module name patterns to obfuscate
const TARGET_PATTERNS = [
  /^audio-/i,
  /^AudioStudioView/i,
  /^batch-/i,
  /^BatchQueueDrawer/i,
  /^bmp-encoder/i,
  /^cli-generator/i,
  /^conversion-/i,
  /^dropzone-/i,
  /^exif-stripper/i,
  /^ffmpeg-/i,
  /^format-/i,
  /^gif-palette/i,
  /^Header/i,
  /^heic-decoder/i,
  /^HistoryVaultDrawer/i,
  /^ico-encoder/i,
  /^image-worker/i,
  /^ImageStudio/i,
  /^media-detection/i,
  /^opfs-vault/i,
  /^optimise-/i,
  /^pdf-/i,
  /^PdfControls/i,
  /^ResultSection/i,
  /^session-/i,
  /^svg-optimizer/i,
  /^timecode/i,
  /^UniversalDropzone/i,
  /^video-/i,
  /^Video/i,
  /^wav-encoder/i,
  /^worker-bridge/i,
  /^worker-[a-zA-Z0-9]/i,
  /^zip-streamer/i,
  /^sw\.js$/i
];

// Blacklist of vendor / third-party / wasm glue code to never touch
const EXCLUDED_PATTERNS = [
  /libheif/i,
  /^pdf\./i,
  /avif_enc/i,
  /webp_enc/i,
  /squoosh/i,
  /ThreeBackground/i,
  /rolldown-runtime/i,
  /preload-helper/i,
  /workerHelpers\.worker/i,
  /^es\./i,
  /^esm-/i
];

function shouldObfuscate(filename) {
  for (const ex of EXCLUDED_PATTERNS) {
    if (ex.test(filename)) return false;
  }
  for (const target of TARGET_PATTERNS) {
    if (target.test(filename)) return true;
  }
  return false;
}

const OBFUSCATOR_OPTIONS = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.75,
  numbersToExpressions: true,
  simplify: true,
  stringArray: true,
  stringArrayThreshold: 1.0,
  stringArrayEncoding: ['base64'],
  stringArrayCallsTransform: true,
  stringArrayCallsTransformThreshold: 0.75,
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  splitStrings: true,
  splitStringsChunkLength: 8,
  transformObjectKeys: true,
  identifierNamesGenerator: 'hexadecimal',
  renameGlobals: false,
  selfDefending: false,
  reservedStrings: [
    '\\./.*\\.js',
    '.*\\.wasm',
    '.*\\.worker\\.js',
    'application/.*',
    'video/.*',
    'image/.*',
    'audio/.*',
    'none',
    'auto',
    'use-credentials',
    'anonymous',
    'module',
    'worker'
  ]
};

async function run() {
  if (!fs.existsSync(DIST_DIR)) {
    console.log('[OBFUSCATE] dist/ does not exist. Skipping.');
    return;
  }

  const filesToProcess = [];

  if (fs.existsSync(ASTRO_DIR)) {
    const astroFiles = fs.readdirSync(ASTRO_DIR);
    for (const f of astroFiles) {
      if (f.endsWith('.js') && shouldObfuscate(f)) {
        filesToProcess.push(path.join(ASTRO_DIR, f));
      }
    }
  }

  const swPath = path.join(DIST_DIR, 'sw.js');
  if (fs.existsSync(swPath) && shouldObfuscate('sw.js')) {
    filesToProcess.push(swPath);
  }

  console.log(`[OBFUSCATE] Starting anti-scraping obfuscation on ${filesToProcess.length} proprietary modules...`);

  let count = 0;
  for (const filePath of filesToProcess) {
    const filename = path.basename(filePath);
    const originalCode = fs.readFileSync(filePath, 'utf8');

    try {
      const result = JavaScriptObfuscator.obfuscate(originalCode, OBFUSCATOR_OPTIONS);
      fs.writeFileSync(filePath, result.getObfuscatedCode(), 'utf8');
      count++;
    } catch (err) {
      console.warn(`[OBFUSCATE] Warning: failed to obfuscate ${filename}:`, err?.message || err);
    }
  }

  console.log(`[OBFUSCATE] Successfully protected ${count} proprietary client modules with string encryption & control flow flattening.`);
}

run().catch((err) => {
  console.error('[OBFUSCATE] Fatal error:', err);
  process.exit(1);
});
