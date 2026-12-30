/**
 * compress/image-recipe.ts - Image Compression & Optimization Engine
 * Calculates exact quality factors, dimension scales, and encoding pipelines
 * for WebP, AVIF, MozJPEG, OxiPNG, HEIC, and Windows ICO favicons.
 */

export interface ImagePlanRequest {
  inputFormat: string;
  outputFormat: 'webp' | 'avif' | 'jpeg' | 'png' | 'ico' | string;
  originalSizeBytes?: number;
  targetMaxSizeBytes?: number;
  sourceWidth?: number;
  sourceHeight?: number;
  targetWidth?: number;
  targetHeight?: number;
  quality?: number; // 1 - 100
  lossless?: boolean;
  stripExif?: boolean;
}

export interface ImagePlanResponse {
  inputFormat: string;
  outputFormat: string;
  recommendedQuality: number;
  targetDimensions: { width: number; height: number };
  estimatedOutputSizeBytes: number;
  estimatedReductionPct: number;
  ffmpegCliRecipe: string;
  clientInstructions: string[];
}

export function calculateImageParameters(req: ImagePlanRequest): ImagePlanResponse {
  const inFmt = (req.inputFormat || 'jpg').toLowerCase().replace(/^\./, '');
  const outFmt = (req.outputFormat || 'webp').toLowerCase().replace(/^\./, '');
  
  const srcW = req.sourceWidth || 1920;
  const srcH = req.sourceHeight || 1080;
  let targetW = req.targetWidth || srcW;
  let targetH = req.targetHeight || srcH;

  // Handle ICO favicon special sizing
  if (outFmt === 'ico') {
    targetW = Math.min(256, Math.max(16, targetW));
    targetH = targetW;
  }

  let quality = req.quality ?? 80;
  quality = Math.max(10, Math.min(100, quality));

  // If a target byte budget is given, adapt quality and dimensions
  if (req.targetMaxSizeBytes && req.targetMaxSizeBytes > 0) {
    const origBytes = req.originalSizeBytes || (srcW * srcH * 3);
    const ratio = req.targetMaxSizeBytes / origBytes;

    if (ratio < 0.2) {
      quality = Math.max(45, Math.min(65, Math.round(ratio * 120)));
      if (srcW > 1280) {
        targetW = Math.round(srcW * 0.7);
        targetH = Math.round(srcH * 0.7);
      }
    } else if (ratio < 0.5) {
      quality = Math.max(65, Math.min(78, Math.round(ratio * 110)));
    } else {
      quality = Math.max(75, Math.min(88, Math.round(ratio * 95)));
    }
  }

  // Calculate byte estimate based on codec efficiency (bits per pixel)
  let bpp = 0.8; // default
  if (outFmt === 'avif') bpp = 0.35 * (quality / 80);
  else if (outFmt === 'webp') bpp = (req.lossless ? 1.4 : 0.55) * (quality / 80);
  else if (outFmt === 'jpeg' || outFmt === 'jpg') bpp = 0.75 * (quality / 80);
  else if (outFmt === 'png') bpp = req.lossless ? 1.6 : 1.2;
  else if (outFmt === 'ico') bpp = 0.5;

  const estimatedOutputBytes = Math.round((targetW * targetH * bpp) / 8);
  const origBytes = req.originalSizeBytes || estimatedOutputBytes * 2.8;
  const reductionPct = Math.max(0, Math.min(96, Math.round(((origBytes - estimatedOutputBytes) / origBytes) * 100)));

  // Build FFmpeg command
  const vfFilters: string[] = [];
  if (targetW !== srcW || targetH !== srcH) {
    vfFilters.push(`scale=${targetW}:${targetH}:flags=lanczos`);
  }

  let codecArgs = '';
  if (outFmt === 'webp') {
    codecArgs = req.lossless ? '-c:v libwebp -lossless 1' : `-c:v libwebp -quality ${quality}`;
  } else if (outFmt === 'avif') {
    codecArgs = `-c:v libsvtav1 -crf ${Math.round(63 - (quality * 0.5))}`;
  } else if (outFmt === 'jpeg' || outFmt === 'jpg') {
    codecArgs = `-q:v ${Math.round((100 - quality) / 10 + 2)}`;
  } else if (outFmt === 'png') {
    codecArgs = '-c:v png -compression_level 9';
  } else if (outFmt === 'ico') {
    codecArgs = '';
  }

  const vfArg = vfFilters.length > 0 ? `-vf "${vfFilters.join(',')}" ` : '';
  const stripExifArg = req.stripExif ? '-map_metadata -1 ' : '';
  const ffmpegCli = `ffmpeg -i input.${inFmt} ${stripExifArg}${vfArg}${codecArgs} output.${outFmt}`.replace(/\s+/g, ' ');

  const instructions = [
    `Target: ${outFmt.toUpperCase()} at ${targetW}x${targetH} px with quality ${quality}%.`,
    req.stripExif ? 'Strip EXIF metadata chunks to ensure complete privacy.' : 'Preserve color profile chunks.',
    'Process locally via browser Canvas/WebCodecs or execute CLI in local environment.'
  ];

  return {
    inputFormat: inFmt,
    outputFormat: outFmt,
    recommendedQuality: quality,
    targetDimensions: { width: targetW, height: targetH },
    estimatedOutputSizeBytes: estimatedOutputBytes,
    estimatedReductionPct: reductionPct,
    ffmpegCliRecipe: ffmpegCli,
    clientInstructions: instructions
  };
}
