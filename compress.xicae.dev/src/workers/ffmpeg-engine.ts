import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import type { VideoCompressConfig, VideoProgressMessage } from '../types/worker-messages';
import { formatTimeRemaining } from './video-math';
import { buildFFmpegArgs } from './ffmpeg-command-builder';

export interface FFmpegResult {
  data: Uint8Array;
  duration: number;
}

let ffmpegInstance: FFmpeg | null = null;
let ffmpegInitPromise: Promise<FFmpeg> | null = null;

async function loadFfmpegWasmBlob(basePath: string, isMt: boolean): Promise<string> {
  // 1. Try local chunked parts (.part1 and .part2) to bypass Cloudflare 25 MiB asset limits
  try {
    const part1Url = `${basePath}/ffmpeg-core.wasm.part1`;
    const part2Url = `${basePath}/ffmpeg-core.wasm.part2`;
    const [res1, res2] = await Promise.all([fetch(part1Url), fetch(part2Url)]);
    if (res1.ok && res2.ok) {
      const [buf1, buf2] = await Promise.all([res1.arrayBuffer(), res2.arrayBuffer()]);
      const combinedBlob = new Blob([buf1, buf2], { type: 'application/wasm' });
      return URL.createObjectURL(combinedBlob);
    }
  } catch (chunkErr) {
    console.warn(`Could not load local WASM chunks from ${basePath}:`, chunkErr);
  }

  // 2. Try monolithic file if available (e.g. local dev server or customBaseUrl)
  try {
    const monoUrl = `${basePath}/ffmpeg-core.wasm`;
    const res = await fetch(monoUrl);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      const blob = new Blob([buf], { type: 'application/wasm' });
      return URL.createObjectURL(blob);
    }
  } catch {}

  // 3. Universal CDN fallback (unpkg)
  const cdnPkg = isMt ? '@ffmpeg/core-mt@0.12.10' : '@ffmpeg/core@0.12.10';
  const cdnUrl = `https://unpkg.com/${cdnPkg}/dist/esm/ffmpeg-core.wasm`;
  return await toBlobURL(cdnUrl, 'application/wasm');
}

async function resolveScriptUrl(url: string, cdnFallbackUrl: string): Promise<string> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (res.ok) {
      return url;
    }
  } catch {}
  return cdnFallbackUrl;
}

async function getOrInitFFmpeg(customBaseUrl?: string): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegInstance.loaded) {
    return ffmpegInstance;
  }
  if (ffmpegInitPromise) {
    return ffmpegInitPromise;
  }

  ffmpegInitPromise = (async () => {
    const ffmpeg = new FFmpeg();
    const isWorker = typeof importScripts === 'function' || (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope);
    const isMobile = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const supportsMt = !isMobile && isWorker && typeof SharedArrayBuffer !== 'undefined' && Boolean(self.crossOriginIsolated);

    const origin = typeof self !== 'undefined' && self.location?.origin ? self.location.origin : '';
    const defaultMtBase = origin ? `${origin}/ffmpeg/mt` : '/ffmpeg/mt';
    const defaultStBase = origin ? `${origin}/ffmpeg` : '/ffmpeg';

    if (!customBaseUrl && supportsMt) {
      let mtWasmUrl: string | null = null;
      try {
        const mtBase = defaultMtBase;
        const cdnMt = 'https://unpkg.com/@ffmpeg/core-mt@0.12.10/dist/esm';
        const coreURL = await resolveScriptUrl(`${mtBase}/ffmpeg-core.js`, `${cdnMt}/ffmpeg-core.js`);
        mtWasmUrl = await loadFfmpegWasmBlob(mtBase, true);
        const workerURL = await resolveScriptUrl(`${mtBase}/ffmpeg-core.worker.js`, `${cdnMt}/ffmpeg-core.worker.js`);

        await ffmpeg.load({
          coreURL,
          wasmURL: mtWasmUrl,
          workerURL
        });
        ffmpegInstance = ffmpeg;
        return ffmpeg;
      } catch {
        if (mtWasmUrl?.startsWith('blob:')) {
          try { URL.revokeObjectURL(mtWasmUrl); } catch {}
        }
      }
    }

    const stBase = customBaseUrl || defaultStBase;
    const cdnSt = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm';
    const coreURL = await resolveScriptUrl(`${stBase}/ffmpeg-core.js`, `${cdnSt}/ffmpeg-core.js`);
    const wasmURL = await loadFfmpegWasmBlob(stBase, false);

    await ffmpeg.load({
      coreURL,
      wasmURL
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
  })().catch((err) => {
    ffmpegInitPromise = null;
    throw err;
  });

  return ffmpegInitPromise;
}


export async function transcodeWithFFmpeg(
  uint8Array: Uint8Array,
  fileName: string,
  config: VideoCompressConfig,
  onProgress: (p: VideoProgressMessage) => void
): Promise<FFmpegResult> {
  if (!uint8Array || uint8Array.byteLength === 0) {
    throw new Error('Cannot transcode empty file: input is 0 bytes.');
  }

  const ffmpeg = await getOrInitFFmpeg(config.ffmpegCoreBaseUrl);

  const ext = fileName.includes('.') ? fileName.split('.').pop() || 'mp4' : 'mp4';
  const outExt = (config.codec === 'vp9' ? 'webm' : (config.format || 'mp4')).toLowerCase();
  const inputName = `input_${Date.now()}.${ext}`;
  const outputName = `output_${Date.now()}.${outExt}`;

  let estimatedDuration = config.durationSeconds || 10;
  if (config.trimStart !== undefined && config.trimEnd !== undefined && config.trimEnd > config.trimStart) {
    estimatedDuration = config.trimEnd - config.trimStart;
  }
  const startTime = performance.now();
  let currentFps = 0;

  // Track ffmpeg progress & log events
  const onProgressHandler = ({ progress, time }: { progress: number; time: number }) => {
    const elapsedSec = Math.max(0.001, (performance.now() - startTime) / 1000);
    const percent = Math.min(99, Math.max(1, Math.round(progress * 100)));
    
    if (time > 0) {
      estimatedDuration = Math.max(estimatedDuration, time / 1000000);
    }

    const currentMediaSec = (percent / 100) * estimatedDuration;
    const speed = currentMediaSec / elapsedSec;
    currentFps = Math.round(speed * (config.fps || 30) * 10) / 10;

    const remainingSec = progress > 0 ? (elapsedSec / progress) * (1 - progress) : 0;
    const timeRemaining = formatTimeRemaining(remainingSec);

    onProgress({
      type: 'progress',
      percent,
      fps: currentFps,
      timeRemaining,
      stage: 'Compressing...'
    });
  };

  const onLogHandler = ({ message }: { message: string }) => {
    console.log('[FFMPEG]', message);
  };

  ffmpeg.on('progress', onProgressHandler);
  ffmpeg.on('log', onLogHandler);

  try {
    // Write input file to in-memory filesystem
    await ffmpeg.writeFile(inputName, uint8Array);

    // Trim arguments: -ss and -to
    const trimArgs: string[] = [];
    if (config.trimStart !== undefined && config.trimStart !== null && config.trimStart > 0) {
      trimArgs.push('-ss', config.trimStart.toString());
    }
    if (config.trimEnd !== undefined && config.trimEnd !== null && config.trimEnd > (config.trimStart || 0)) {
      trimArgs.push('-to', config.trimEnd.toString());
    }

    // Dynamic thread pool scaling based on hardwareConcurrency
    let concurrency = config.concurrency || 4;
    try {
      if (!config.concurrency) {
        if (typeof navigator !== 'undefined' && navigator && navigator.hardwareConcurrency) {
          concurrency = Math.min(8, Math.max(1, navigator.hardwareConcurrency));
        } else if (typeof self !== 'undefined' && self.navigator && self.navigator.hardwareConcurrency) {
          concurrency = Math.min(8, Math.max(1, self.navigator.hardwareConcurrency));
        }
      }
    } catch {
      concurrency = 4;
    }

    const isMute = Boolean(config.muteAudio || config.audioBitrate === 0 || config.customCliFlags?.includes('-an') || ext === 'gif');

    // Build FFmpeg command arguments
    let args: string[];

    if (outExt === 'gif') {
      const paletteName = `palette_${Date.now()}.png`;
      const gifWidth = config.resolution === '480p' ? 480 : (config.resolution === '720p' ? 640 : (config.resolution === '1080p' ? 640 : 480));
      const gifFps = config.fps || 15;

      try {
        const pass1Args = [
          ...trimArgs,
          '-i', inputName,
          '-threads', concurrency.toString(),
          '-vf', `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos,palettegen=stats_mode=diff`,
          '-y', paletteName
        ];
        await ffmpeg.exec(pass1Args);

        args = [
          ...trimArgs,
          '-i', inputName,
          '-threads', concurrency.toString(),
          '-i', paletteName,
          '-lavfi', `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5`,
          '-y', outputName
        ];
      } finally {
        try {
          await ffmpeg.deleteFile(paletteName);
        } catch {}
      }
    } else {
      args = buildFFmpegArgs({
        inputName,
        outputName,
        outExt,
        ext,
        concurrency,
        trimArgs,
        estimatedDuration,
        config
      });
    }

    // Execute transcode with missing audio stream fallback
    try {
      console.log('[FFMPEG ARGS]', args.join(' '));
      await ffmpeg.exec(args);
    } catch (execErr: any) {
      if (!isMute && (outExt === 'mp4' || outExt === 'webm')) {
        // Fallback: video may lack audio track; retry with -an
        const fallbackArgs = args.filter((a, idx) => {
          if (a === '-c:a' || args[idx - 1] === '-c:a') return false;
          if (a === '-b:a' || args[idx - 1] === '-b:a') return false;
          return true;
        });
        const outIdx = fallbackArgs.indexOf(outputName);
        if (outIdx !== -1) {
          fallbackArgs.splice(outIdx, 0, '-an');
          await ffmpeg.exec(fallbackArgs);
        } else {
          throw execErr;
        }
      } else {
        throw execErr;
      }
    }

    // Read result
    const outputData = await ffmpeg.readFile(outputName);
    const dataUint8 = outputData instanceof Uint8Array ? outputData : new Uint8Array(outputData as any);

    return {
      data: dataUint8,
      duration: estimatedDuration
    };
  } finally {
    // Clean up virtual filesystem to prevent WASM memory leaks
    ffmpeg.off('progress', onProgressHandler);
    ffmpeg.off('log', onLogHandler);
    try {
      await ffmpeg.deleteFile(inputName);
    } catch {}
    try {
      await ffmpeg.deleteFile(outputName);
    } catch {}
  }
}

export function terminateFFmpeg(): void {
  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {}
    ffmpegInstance = null;
  }
}
