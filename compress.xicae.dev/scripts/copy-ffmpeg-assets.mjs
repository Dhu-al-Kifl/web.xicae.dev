import fs from 'node:fs';
import path from 'node:path';

const publicFfmpeg = path.resolve('public/ffmpeg');
const mtDir = path.join(publicFfmpeg, 'mt');
fs.mkdirSync(mtDir, { recursive: true });

const coreSrc = path.resolve('node_modules/@ffmpeg/core/dist/esm');
const mtSrc = path.resolve('node_modules/@ffmpeg/core-mt/dist/esm');

const CHUNK_SIZE = 16 * 1024 * 1024; // 16 MiB chunk size (< 25 MiB Cloudflare asset limit)

function syncAndChunk(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  const files = fs.readdirSync(srcDir);
  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);

    if (file.endsWith('.wasm')) {
      // Chunk large wasm files to guarantee compliance with Cloudflare's 25 MiB asset limit
      const wasmBuf = fs.readFileSync(srcPath);
      const part1 = wasmBuf.subarray(0, CHUNK_SIZE);
      const part2 = wasmBuf.subarray(CHUNK_SIZE);

      fs.writeFileSync(`${destPath}.part1`, part1);
      fs.writeFileSync(`${destPath}.part2`, part2);

      // Clean up monolithic .wasm so wrangler never sees files > 25MB
      if (fs.existsSync(destPath)) {
        fs.unlinkSync(destPath);
      }
      console.log(`[ASSETS] Chunked ${file} into 2 parts (${(part1.length / 1024 / 1024).toFixed(2)}MB + ${(part2.length / 1024 / 1024).toFixed(2)}MB) in ${destDir}`);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

syncAndChunk(coreSrc, publicFfmpeg);
syncAndChunk(mtSrc, mtDir);

// Also clean up any lingering monolithic wasm files in dist/ if dist exists
const distFfmpeg = path.resolve('dist/ffmpeg');
if (fs.existsSync(distFfmpeg)) {
  const distCoreWasm = path.join(distFfmpeg, 'ffmpeg-core.wasm');
  const distMtWasm = path.join(distFfmpeg, 'mt/ffmpeg-core.wasm');
  if (fs.existsSync(distCoreWasm)) fs.unlinkSync(distCoreWasm);
  if (fs.existsSync(distMtWasm)) fs.unlinkSync(distMtWasm);
}

console.log('[ASSETS] Synchronized local FFmpeg WASM core bundles to public/ffmpeg/ (<25MB Cloudflare compliant)');
