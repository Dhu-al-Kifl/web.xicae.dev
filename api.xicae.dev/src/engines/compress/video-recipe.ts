/**
 * compress/video-recipe.ts - Client-Side Video, Audio, Image & Document Optimization Engine
 * Deeply ported from compress.xicae.dev.
 * Provides real mathematical bitrate calculations, aspect ratio detection, in-worker lossless SVG optimization,
 * container inspection, and FFmpeg / WebCodecs client-side pipeline recipes.
 */

// ==========================================
// 1. VIDEO MATH & RATE-DISTORTION OPTIMIZATION
// ==========================================

export interface AspectRatioInfo {
  ratio: number;
  isVertical: boolean;
  isPanoramic: boolean;
  isExtreme: boolean;
  description: string;
}

export function analyzeAspectRatio(width: number, height: number): AspectRatioInfo {
  const safeW = Math.max(1, Number.isFinite(width) ? width : 1920);
  const safeH = Math.max(1, Number.isFinite(height) ? height : 1080);
  const ratio = Math.round((safeW / safeH) * 100) / 100;
  const isVertical = safeH > safeW;
  const isPanoramic = ratio >= 2.4;
  const isExtreme = ratio >= 5.0 || ratio <= 0.2;

  let description = 'Standard (4:3 / 16:9)';
  if (isPanoramic) description = 'Ultra-Wide Panorama (21:9+)';
  else if (ratio <= 0.58) description = 'Vertical Short (9:16)';
  else if (ratio >= 1.7) description = 'Widescreen (16:9)';
  else if (ratio >= 1.3) description = 'Standard (4:3)';
  else if (ratio >= 0.95 && ratio <= 1.05) description = 'Square (1:1)';

  return { ratio, isVertical, isPanoramic, isExtreme, description };
}

export interface VideoMathResult {
  videoBitrateBps: number;
  videoBitrateKbps: number;
  audioBitrateBps: number;
  audioBitrateKbps: number;
  crf: number;
  scaleFilter: string | null;
  targetWidth: number;
  targetHeight: number;
  aspectRatio: AspectRatioInfo;
  estimatedSizeBytes: number;
  estimatedReductionPct: number;
}

export function calculateVideoParameters(params: {
  durationSeconds?: number;
  originalSizeBytes?: number;
  targetSizeBytes?: number;
  targetSizeMB?: number;
  resolutionPreset?: '1080p' | '720p' | '480p' | '50pct' | 'original';
  sourceWidth?: number;
  sourceHeight?: number;
  fps?: number;
  crf?: number;
  muteAudio?: boolean;
}): VideoMathResult {
  const duration = Math.max(0.5, params.durationSeconds || 10);
  const srcW = params.sourceWidth || 1920;
  const srcH = params.sourceHeight || 1080;
  const aspect = analyzeAspectRatio(srcW, srcH);
  const fps = params.fps || 30;

  // Resolve target dimensions
  let targetW = srcW;
  let targetH = srcH;
  let scaleFilter: string | null = null;

  if (params.resolutionPreset === '1080p') {
    targetW = Math.min(1920, srcW);
    targetH = Math.round(targetW / aspect.ratio);
    scaleFilter = "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease:flags=bicubic,scale=trunc(iw/2)*2:trunc(ih/2)*2";
  } else if (params.resolutionPreset === '720p') {
    targetW = Math.min(1280, srcW);
    targetH = Math.round(targetW / aspect.ratio);
    scaleFilter = "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease:flags=bicubic,scale=trunc(iw/2)*2:trunc(ih/2)*2";
  } else if (params.resolutionPreset === '480p') {
    targetW = Math.min(854, srcW);
    targetH = Math.round(targetW / aspect.ratio);
    scaleFilter = "scale='min(854,iw)':'min(480,ih)':force_original_aspect_ratio=decrease:flags=bicubic,scale=trunc(iw/2)*2:trunc(ih/2)*2";
  } else if (params.resolutionPreset === '50pct') {
    targetW = Math.round(srcW / 2);
    targetH = Math.round(srcH / 2);
    scaleFilter = 'scale=trunc(iw/4)*2:trunc(ih/4)*2';
  }

  // Audio Bitrate
  const isMute = Boolean(params.muteAudio);
  const audioBitrateBps = isMute ? 0 : 128_000;
  const audioBitrateKbps = Math.round(audioBitrateBps / 1000);

  // Target size in bytes
  let targetBytes = params.targetSizeBytes;
  if (!targetBytes && params.targetSizeMB) {
    targetBytes = params.targetSizeMB * 1024 * 1024;
  }

  let videoBitrateBps: number;
  let crf = params.crf ?? 24;
  crf = Math.max(16, Math.min(36, crf));

  if (targetBytes && targetBytes > 0) {
    // 2-pass target size math: bitrate = (targetBytes * 8) / duration - audioBitrate
    const budgetedBits = targetBytes * 8 * 0.95; // 5% safety margin for container headers
    const rawVideoBps = (budgetedBits / duration) - audioBitrateBps;
    videoBitrateBps = Math.max(120_000, Math.min(30_000_000, Math.round(rawVideoBps)));
    // Estimate corresponding CRF
    crf = Math.round(23 - (Math.log2(videoBitrateBps / (targetW * targetH * fps * 0.07)) * 6));
    crf = Math.max(18, Math.min(35, crf));
  } else {
    // CRF-based estimation: baseline CRF 23 ~ 0.07 bits/pixel
    const bitsPerPixel = 0.07 * Math.pow(2, (23 - crf) / 6);
    videoBitrateBps = Math.max(150_000, Math.min(25_000_000, Math.round(targetW * targetH * fps * bitsPerPixel)));
  }

  const videoBitrateKbps = Math.round(videoBitrateBps / 1000);
  const totalBps = videoBitrateBps + audioBitrateBps;
  const estimatedSizeBytes = Math.round((totalBps * duration) / 8);
  const origSize = params.originalSizeBytes || estimatedSizeBytes * 3.2;
  const estimatedReductionPct = Math.max(0, Math.min(98, Math.round(((origSize - estimatedSizeBytes) / origSize) * 100)));

  return {
    videoBitrateBps,
    videoBitrateKbps,
    audioBitrateBps,
    audioBitrateKbps,
    crf,
    scaleFilter,
    targetWidth: targetW,
    targetHeight: targetH,
    aspectRatio: aspect,
    estimatedSizeBytes,
    estimatedReductionPct
  };
}

// ==========================================
// 2. FFmpeg CLI & WASM RECIPE BUILDER
// ==========================================

export interface CompressionRecipeRequest {
  mediaType: 'video' | 'audio' | 'image';
  inputFormat: string;
  outputFormat: string;
  durationSeconds?: number;
  originalSizeBytes?: number;
  targetSizeBytes?: number;
  targetSizeMB?: number;
  resolutionPreset?: '1080p' | '720p' | '480p' | '50pct' | 'original';
  targetWidth?: number;
  targetHeight?: number;
  fpsPreset?: number;
  crfPreset?: number;
  muteAudio?: boolean;
  normalizeAudio?: boolean;
  useCasePreset?: 'whatsapp_video' | 'gmail_attachment' | 'web_hero_image' | 'discord_nitro_free';
}

export interface CompressionRecipeResponse {
  mediaType: 'video' | 'audio' | 'image';
  summary: string;
  executionPipeline: {
    commandType: 'ffmpeg_cli' | 'wasm_worker' | 'canvas_2d';
    cliCommand: string;
    cliArgs: string[];
    wasmModuleUrl: string;
  };
  calculatedMetrics: VideoMathResult;
  clientInstructions: string[];
}

export function generateMediaOptimizationRecipe(req: CompressionRecipeRequest): CompressionRecipeResponse {
  const inExt = (req.inputFormat || 'mp4').toLowerCase().replace(/^\./, '');
  const outExt = (req.outputFormat || 'mp4').toLowerCase().replace(/^\./, '');

  // Apply use case presets if supplied
  let targetMB = req.targetSizeMB;
  let resPreset = req.resolutionPreset;
  let crf = req.crfPreset;

  if (req.useCasePreset === 'whatsapp_video') {
    targetMB = targetMB || 15.5; // WhatsApp 16MB limit
    resPreset = resPreset || '720p';
  } else if (req.useCasePreset === 'gmail_attachment') {
    targetMB = targetMB || 24.0; // Gmail 25MB limit
  } else if (req.useCasePreset === 'discord_nitro_free') {
    targetMB = targetMB || 9.5; // Discord 10MB limit
    resPreset = resPreset || '720p';
  } else if (req.useCasePreset === 'web_hero_image') {
    targetMB = targetMB || 0.45; // 450 KB
  }

  const metrics = calculateVideoParameters({
    durationSeconds: req.durationSeconds,
    originalSizeBytes: req.originalSizeBytes,
    targetSizeBytes: req.targetSizeBytes,
    targetSizeMB: targetMB,
    resolutionPreset: resPreset,
    sourceWidth: req.targetWidth,
    sourceHeight: req.targetHeight,
    fps: req.fpsPreset,
    crf,
    muteAudio: req.muteAudio
  });

  // Build FFmpeg command
  const args: string[] = ['-i', `input.${inExt}`, '-threads', '4'];
  if (metrics.scaleFilter) {
    args.push('-vf', `"${metrics.scaleFilter}"`);
  }
  if (req.fpsPreset && req.fpsPreset > 0) {
    args.push('-r', req.fpsPreset.toString());
  }

  if (req.muteAudio) {
    args.push('-an');
  } else {
    if (req.normalizeAudio) {
      args.push('-af', 'loudnorm=I=-16:TP=-0.17:LRA=11');
    }
    if (['mp4', 'mov', 'm4v'].includes(outExt)) {
      args.push('-c:a', 'aac', '-b:a', `${metrics.audioBitrateKbps}k`);
    } else if (['webm', 'mkv'].includes(outExt)) {
      args.push('-c:a', 'libopus', '-b:a', `${metrics.audioBitrateKbps}k`);
    }
  }

  if (outExt === 'webm') {
    args.push('-c:v', 'libvpx-vp9', '-crf', metrics.crf.toString(), '-b:v', `${metrics.videoBitrateKbps}k`);
  } else if (outExt === 'mp4' || outExt === 'mov') {
    args.push('-c:v', 'libx264', '-preset', 'fast', '-crf', metrics.crf.toString(), '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
  } else {
    args.push('-c:v', 'libx264', '-crf', metrics.crf.toString());
  }

  args.push(`output.${outExt}`);
  const cliString = `ffmpeg ${args.join(' ')}`;

  return {
    mediaType: req.mediaType || 'video',
    summary: `Target ${outExt.toUpperCase()} pipeline (${metrics.aspectRatio.description}) yielding ~${metrics.estimatedReductionPct}% reduction.`,
    executionPipeline: {
      commandType: 'ffmpeg_cli',
      cliCommand: cliString,
      cliArgs: args,
      wasmModuleUrl: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm'
    },
    calculatedMetrics: metrics,
    clientInstructions: [
      'Execute the generated CLI command in your terminal or local container.',
      'Alternatively, load @ffmpeg/ffmpeg in your browser worker using the provided wasmModuleUrl.',
      'All heavy compression compute executes client-side; zero media data is uploaded to any server.'
    ]
  };
}

// ==========================================
// 3. IN-WORKER LOSSLESS SVG OPTIMIZER
// ==========================================

export interface SvgOptimizeResult {
  minifiedSvg: string;
  originalSizeBytes: number;
  minifiedSizeBytes: number;
  savedPercent: number;
  sanitized: boolean;
}

export function optimizeSvgString(rawSvg: string): SvgOptimizeResult {
  const originalBytes = new TextEncoder().encode(rawSvg).byteLength;
  if (!rawSvg.trim().startsWith('<') || !rawSvg.includes('<svg')) {
    throw new Error('Invalid SVG: Input does not contain a valid <svg> element.');
  }

  let svg = rawSvg;

  // 1. Strip XML declarations & DOCTYPEs
  svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '');
  svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, '');

  // 2. Strip XML comments
  svg = svg.replace(/<!--[\s\S]*?-->/g, '');

  // 3. Strip editor metadata tags (<metadata>, <sodipodi:*>, <inkscape:*>)
  svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
  svg = svg.replace(/<(inkscape|sodipodi):[\s\S]*?\/>/gi, '');
  svg = svg.replace(/<(inkscape|sodipodi):[\s\S]*?<\/(inkscape|sodipodi):[\w\d]+>/gi, '');

  // 4. Security sanitization: Strip script tags and event handlers
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, '');
  svg = svg.replace(/\s+on\w+="[^"]*"/gi, '');
  svg = svg.replace(/\s+on\w+='[^']*'/gi, '');
  svg = svg.replace(/href="javascript:[^"]*"/gi, 'href="#"');
  svg = svg.replace(/href='javascript:[^']*'/gi, "href='#'");

  // 5. Strip editor namespaces & bloat attributes
  svg = svg.replace(/\s+(xmlns:inkscape|xmlns:sodipodi|xmlns:sketch|xmlns:illustrator)="[^"]*"/gi, '');
  svg = svg.replace(/\s+(inkscape|sodipodi|sketch|i):[\w-]+="[^"]*"/gi, '');
  svg = svg.replace(/\s+(data-name|version)="[^"]*"/gi, '');

  // 6. Trim redundant coordinate zeroes (e.g. 12.0000 -> 12)
  svg = svg.replace(/(\d+)\.0+([,\s\)"])/g, '$1$2');
  svg = svg.replace(/(\d+\.\d*?[1-9])0+([,\s\)"])/g, '$1$2');

  // 7. Collapse whitespace
  svg = svg.replace(/>\s+</g, '><');
  svg = svg.replace(/\s{2,}/g, ' ');
  svg = svg.trim();

  const minifiedBytes = new TextEncoder().encode(svg).byteLength;
  const savedPercent = Math.max(0, Math.round(((originalBytes - minifiedBytes) / originalBytes) * 100));

  return {
    minifiedSvg: svg,
    originalSizeBytes: originalBytes,
    minifiedSizeBytes: minifiedBytes,
    savedPercent,
    sanitized: true
  };
}

// ==========================================
// 4. MEDIA CONTAINER INSPECTOR
// ==========================================

export interface MediaInspectRequest {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
}

export interface MediaInspectResponse {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  detectedContainer: string;
  isMedia: boolean;
  browserSupport: {
    chrome: boolean;
    safari: boolean;
    firefox: boolean;
    ios: boolean;
    android: boolean;
  };
  recommendedActions: string[];
  optimalTranscodeTarget: string;
}

export function inspectMediaContainer(req: MediaInspectRequest): MediaInspectResponse {
  const mime = (req.mimeType || '').toLowerCase();
  const name = req.fileName || 'file';
  const ext = name.split('.').pop()?.toLowerCase() || '';

  const isVideo = mime.startsWith('video/') || ['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(ext);
  const isImage = mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg', 'heic'].includes(ext);
  const isAudio = mime.startsWith('audio/') || ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'].includes(ext);

  let container = ext.toUpperCase() || 'UNKNOWN';
  let target = 'mp4';
  const actions: string[] = [];

  const support = {
    chrome: true,
    safari: true,
    firefox: true,
    ios: true,
    android: true
  };

  if (ext === 'heic' || mime.includes('heic')) {
    container = 'HEIC (Apple High Efficiency)';
    support.chrome = false;
    support.firefox = false;
    support.android = false;
    target = 'jpeg';
    actions.push('Transcode HEIC to WebP or JPEG for cross-platform browser support.');
    actions.push('Strip GPS EXIF coordinates before sharing publicly.');
  } else if (ext === 'webm') {
    container = 'WebM (VP9 / Opus)';
    target = 'mp4';
    actions.push('Consider converting to MP4/H.264 for legacy iOS Safari compatibility.');
  } else if (ext === 'svg') {
    container = 'Scalable Vector Graphics (XML)';
    target = 'svg';
    actions.push('Losslessly strip XML comments, doctypes, and editor metadata to reduce size by up to 60%.');
  } else if (isVideo) {
    if (req.fileSizeBytes > 16 * 1024 * 1024) {
      actions.push('Video exceeds WhatsApp 16MB sharing limit; recommend 720p CRF 26 transcode.');
    }
    if (req.fileSizeBytes > 25 * 1024 * 1024) {
      actions.push('Video exceeds Gmail 25MB attachment limit; recommend 2-pass compression.');
    }
  }

  return {
    fileName: name,
    mimeType: mime,
    fileSizeBytes: req.fileSizeBytes,
    detectedContainer: container,
    isMedia: isVideo || isImage || isAudio,
    browserSupport: support,
    recommendedActions: actions,
    optimalTranscodeTarget: target
  };
}

// ==========================================
// 5. PDF COMPRESSION RECIPE
// ==========================================

export interface PdfPlanRequest {
  currentSizeBytes: number;
  targetMaxSizeBytes?: number;
  profile?: 'screen_72dpi' | 'ebook_150dpi' | 'printer_300dpi';
  convertToGrayscale?: boolean;
}

export interface PdfPlanResponse {
  profile: string;
  targetDpi: number;
  jpegQualityFactor: number;
  grayscale: boolean;
  estimatedReductionPct: number;
  estimatedOutputSizeBytes: number;
  ghostscriptCli: string;
  pdfLibWasmInstructions: string[];
}

export function generatePdfPlan(req: PdfPlanRequest): PdfPlanResponse {
  const profile = req.profile || 'ebook_150dpi';
  let dpi = 150;
  let quality = 75;
  let estReduction = 55;

  if (profile === 'screen_72dpi') {
    dpi = 72;
    quality = 50;
    estReduction = 75;
  } else if (profile === 'printer_300dpi') {
    dpi = 300;
    quality = 85;
    estReduction = 25;
  }

  if (req.convertToGrayscale) {
    estReduction = Math.min(92, estReduction + 20);
  }

  const estBytes = Math.round(req.currentSizeBytes * (1 - estReduction / 100));

  const gsColor = req.convertToGrayscale ? '-sColorConversionStrategy=Gray -dProcessColorModel=/DeviceGray' : '';
  const gsCli = `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/${profile === 'screen_72dpi' ? 'screen' : 'ebook'} ${gsColor} -dNOPAUSE -dQUIET -dBATCH -sOutputFile=compressed.pdf input.pdf`.replace(/\s+/g, ' ');

  return {
    profile,
    targetDpi: dpi,
    jpegQualityFactor: quality,
    grayscale: Boolean(req.convertToGrayscale),
    estimatedReductionPct: estReduction,
    estimatedOutputSizeBytes: estBytes,
    ghostscriptCli: gsCli,
    pdfLibWasmInstructions: [
      'In client browser, load pdf-lib together with canvas downsampling.',
      `Extract each embedded image, downscale canvas to ${dpi} DPI at ${quality}% JPEG quality, and re-embed.`,
      'All PDF bytes stay entirely within local browser memory.'
    ]
  };
}

// ==========================================
// 6. AUDIO COMPRESSION & LOUDNESS OPTIMIZATION
// ==========================================

export interface AudioOptimizationRequest {
  durationSeconds: number;
  originalSizeBytes?: number;
  targetMaxSizeBytes?: number;
  contentType?: 'speech' | 'music' | 'podcast' | 'ambient';
  targetCodec?: 'opus' | 'aac' | 'mp3';
  channelMode?: 'stereo' | 'mono' | 'keep';
  loudnessStandard?: 'youtube_spotify' | 'apple_podcasts' | 'broadcast_ebu_r128';
}

export interface AudioOptimizationResponse {
  targetCodec: string;
  recommendedBitrateKbps: number;
  sampleRateHz: number;
  channels: number;
  targetLufs: number;
  estimatedSizeBytes: number;
  estimatedReductionPct: number;
  ffmpegCliRecipe: string;
  instructions: string[];
}

export function calculateAudioParameters(req: AudioOptimizationRequest): AudioOptimizationResponse {
  const duration = Math.max(1, req.durationSeconds || 30);
  const type = req.contentType || 'speech';
  const codec = req.targetCodec || (type === 'speech' ? 'opus' : 'aac');
  const channelMode = req.channelMode || (type === 'speech' ? 'mono' : 'stereo');
  const channels = channelMode === 'mono' ? 1 : 2;

  // Determine optimal bitrate based on content type and codec
  let bitrateKbps = 128;
  let sampleRate = 48000;

  if (codec === 'opus') {
    if (type === 'speech') { bitrateKbps = channels === 1 ? 24 : 32; sampleRate = 48000; }
    else if (type === 'podcast') { bitrateKbps = channels === 1 ? 48 : 64; sampleRate = 48000; }
    else { bitrateKbps = 96; sampleRate = 48000; }
  } else if (codec === 'aac') {
    if (type === 'speech') { bitrateKbps = channels === 1 ? 48 : 64; sampleRate = 44100; }
    else if (type === 'podcast') { bitrateKbps = 96; sampleRate = 44100; }
    else { bitrateKbps = 160; sampleRate = 48000; }
  } else {
    // MP3
    if (type === 'speech') { bitrateKbps = 64; sampleRate = 44100; }
    else { bitrateKbps = 192; sampleRate = 44100; }
  }

  // Constrain if targetMaxSizeBytes is provided
  if (req.targetMaxSizeBytes && req.targetMaxSizeBytes > 0) {
    const maxBitrateKbps = Math.floor((req.targetMaxSizeBytes * 8) / (duration * 1000));
    bitrateKbps = Math.min(bitrateKbps, Math.max(16, maxBitrateKbps));
  }

  // Loudness standards per ITU-R BS.1770
  let lufs = -14;
  if (req.loudnessStandard === 'apple_podcasts') lufs = -16;
  else if (req.loudnessStandard === 'broadcast_ebu_r128') lufs = -23;

  const estBytes = Math.round((bitrateKbps * 1000 * duration) / 8);
  const origBytes = req.originalSizeBytes || (estBytes * 3);
  const reductionPct = Math.max(0, Math.round(((origBytes - estBytes) / origBytes) * 100));

  const ffmpegCodec = codec === 'opus' ? 'libopus' : codec === 'aac' ? 'aac' : 'libmp3lame';
  const ffmpegCli = `ffmpeg -i input.wav -c:a ${ffmpegCodec} -b:a ${bitrateKbps}k -ac ${channels} -ar ${sampleRate} -af "loudnorm=I=${lufs}:TP=-1.5:LRA=11" output.${codec === 'opus' ? 'opus' : codec === 'aac' ? 'm4a' : 'mp3'}`;

  return {
    targetCodec: codec,
    recommendedBitrateKbps: bitrateKbps,
    sampleRateHz: sampleRate,
    channels,
    targetLufs: lufs,
    estimatedSizeBytes: estBytes,
    estimatedReductionPct: reductionPct,
    ffmpegCliRecipe: ffmpegCli,
    instructions: [
      `Resample audio to ${sampleRate} Hz and ${channels === 1 ? 'mono' : 'stereo'} channel matrix.`,
      `Apply ITU-R BS.1770 loudness normalization targeted at ${lufs} LUFS.`,
      `Encode with ${codec.toUpperCase()} at ${bitrateKbps} kbps for optimal perceptual fidelity.`
    ]
  };
}
