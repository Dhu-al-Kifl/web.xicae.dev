/**
 * Format-to-Format Media Conversion Presets
 * High-performance browser-native transcoders for Video, Audio, Images, and Documents.
 */

export interface ConversionPresetDef {
  slug: string;
  category: 'conversion';
  mediaType: 'video' | 'image' | 'audio' | 'pdf';
  inputFormat: string;
  outputFormat: string;
  fromName: string;
  toName: string;
  isLossless: boolean;
  transcodeEngine: 'webcodecs' | 'ffmpeg-wasm' | 'canvas-native' | 'pdf-wasm';
}

export function generateConversionPresets(): ConversionPresetDef[] {
  const presets: ConversionPresetDef[] = [];

  // 1. Video-to-Video Conversions
  const videoFormats = [
    { fmt: 'mp4', name: 'MP4' },
    { fmt: 'webm', name: 'WebM' },
    { fmt: 'mov', name: 'MOV' },
    { fmt: 'mkv', name: 'MKV' },
    { fmt: 'avi', name: 'AVI' },
    { fmt: 'flv', name: 'FLV' },
    { fmt: 'wmv', name: 'WMV' },
    { fmt: 'm4v', name: 'M4V' },
    { fmt: 'ts', name: 'TS' }
  ];
  for (const from of videoFormats) {
    for (const to of videoFormats) {
      if (from.fmt === to.fmt) continue;
      presets.push({
        slug: `${from.fmt}-to-${to.fmt}`,
        category: 'conversion',
        mediaType: 'video',
        inputFormat: from.fmt,
        outputFormat: to.fmt,
        fromName: from.name,
        toName: to.name,
        isLossless: false,
        transcodeEngine: to.fmt === 'mp4' || to.fmt === 'webm' ? 'webcodecs' : 'ffmpeg-wasm'
      });
    }
  }

  // 2. Video-to-Audio Extractions
  const audioExtractTargets = [
    { fmt: 'mp3', name: 'MP3' },
    { fmt: 'wav', name: 'WAV' },
    { fmt: 'aac', name: 'AAC' },
    { fmt: 'm4a', name: 'M4A' },
    { fmt: 'flac', name: 'FLAC' },
    { fmt: 'ogg', name: 'OGG' },
    { fmt: 'opus', name: 'OPUS' }
  ];
  for (const from of videoFormats) {
    for (const to of audioExtractTargets) {
      presets.push({
        slug: `${from.fmt}-to-${to.fmt}`,
        category: 'conversion',
        mediaType: 'audio',
        inputFormat: from.fmt,
        outputFormat: to.fmt,
        fromName: from.name,
        toName: to.name,
        isLossless: to.fmt === 'wav' || to.fmt === 'flac',
        transcodeEngine: 'ffmpeg-wasm'
      });
    }
  }

  // 3. Video-to-GIF
  for (const from of videoFormats) {
    presets.push({
      slug: `${from.fmt}-to-gif`,
      category: 'conversion',
      mediaType: 'image',
      inputFormat: from.fmt,
      outputFormat: 'gif',
      fromName: from.name,
      toName: 'Animated GIF',
      isLossless: false,
      transcodeEngine: 'ffmpeg-wasm'
    });
  }

  // 4. Image-to-Image Conversions
  const imageFormats = [
    { fmt: 'jpg', name: 'JPG' },
    { fmt: 'png', name: 'PNG' },
    { fmt: 'webp', name: 'WebP' },
    { fmt: 'avif', name: 'AVIF' },
    { fmt: 'heic', name: 'HEIC' },
    { fmt: 'gif', name: 'GIF' },
    { fmt: 'bmp', name: 'BMP' },
    { fmt: 'ico', name: 'ICO' },
    { fmt: 'tiff', name: 'TIFF' }
  ];
  for (const from of imageFormats) {
    for (const to of imageFormats) {
      if (from.fmt === to.fmt) continue;
      presets.push({
        slug: `${from.fmt}-to-${to.fmt}`,
        category: 'conversion',
        mediaType: 'image',
        inputFormat: from.fmt,
        outputFormat: to.fmt,
        fromName: from.name,
        toName: to.name,
        isLossless: to.fmt === 'png' || to.fmt === 'bmp',
        transcodeEngine: 'canvas-native'
      });
    }
  }

  // 5. Audio-to-Audio Conversions
  for (const from of audioExtractTargets) {
    for (const to of audioExtractTargets) {
      if (from.fmt === to.fmt) continue;
      presets.push({
        slug: `${from.fmt}-to-${to.fmt}`,
        category: 'conversion',
        mediaType: 'audio',
        inputFormat: from.fmt,
        outputFormat: to.fmt,
        fromName: from.name,
        toName: to.name,
        isLossless: to.fmt === 'wav' || to.fmt === 'flac',
        transcodeEngine: 'ffmpeg-wasm'
      });
    }
  }

  // 6. PDF and Document Cross-Conversions
  const pdfImageTargets = [
    { fmt: 'jpg', name: 'JPG' },
    { fmt: 'png', name: 'PNG' },
    { fmt: 'webp', name: 'WebP' }
  ];
  for (const to of pdfImageTargets) {
    presets.push({
      slug: `pdf-to-${to.fmt}`,
      category: 'conversion',
      mediaType: 'image',
      inputFormat: 'pdf',
      outputFormat: to.fmt,
      fromName: 'PDF',
      toName: to.name,
      isLossless: to.fmt === 'png',
      transcodeEngine: 'pdf-wasm'
    });
  }
  for (const from of imageFormats) {
    presets.push({
      slug: `${from.fmt}-to-pdf`,
      category: 'conversion',
      mediaType: 'pdf',
      inputFormat: from.fmt,
      outputFormat: 'pdf',
      fromName: from.name,
      toName: 'PDF Document',
      isLossless: true,
      transcodeEngine: 'pdf-wasm'
    });
  }

  return presets;
}
