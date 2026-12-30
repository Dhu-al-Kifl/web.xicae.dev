/**
 * compress/conversion-recipe.ts - Universal Media Transcoding & Format Pair Engine
 * Generates optimal codec pipelines, container remuxing recipes, and stream mappings.
 */

export interface ConversionPlanRequest {
  fromFormat: string;
  toFormat: string;
  preserveAudioTracks?: boolean;
  applyFastStart?: boolean;
}

export interface ConversionPlanResponse {
  fromFormat: string;
  toFormat: string;
  category: 'video' | 'audio' | 'image';
  isLosslessRemuxPossible: boolean;
  ffmpegCliRecipe: string;
  recommendedCodecs: {
    videoCodec?: string;
    audioCodec?: string;
  };
  compatibilityNotes: string[];
}

export function generateConversionPlan(req: ConversionPlanRequest): ConversionPlanResponse {
  const from = (req.fromFormat || '').toLowerCase().replace(/^\./, '');
  const to = (req.toFormat || '').toLowerCase().replace(/^\./, '');

  const videoExts = ['mp4', 'mov', 'mkv', 'webm', 'avi', 'wmv', 'flv', 'm4v', 'ts'];
  const audioExts = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'opus', 'aiff'];
  const imageExts = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'bmp', 'ico'];

  let category: 'video' | 'audio' | 'image' = 'video';
  if (audioExts.includes(from) || audioExts.includes(to)) category = 'audio';
  else if (imageExts.includes(from) || imageExts.includes(to)) category = 'image';

  // Video extraction to audio
  if (videoExts.includes(from) && audioExts.includes(to)) {
    category = 'audio';
  }

  let remux = false;
  let cli = '';
  const notes: string[] = [];
  const codecs: { videoCodec?: string; audioCodec?: string } = {};

  if (category === 'video') {
    if (from === 'mkv' && to === 'mp4') {
      remux = true;
      cli = 'ffmpeg -i input.mkv -c:v copy -c:a aac -movflags +faststart output.mp4';
      notes.push('Stream copy avoids quality loss if video stream is already H.264/HEVC.');
      codecs.videoCodec = 'copy (pass-through)';
      codecs.audioCodec = 'aac';
    } else if (from === 'mov' && to === 'mp4') {
      cli = 'ffmpeg -i input.mov -c:v libx264 -crf 22 -preset fast -c:a aac -b:a 128k -movflags +faststart output.mp4';
      notes.push('Applies MOOV fast-start atom for web and mobile streaming compatibility.');
      codecs.videoCodec = 'libx264';
      codecs.audioCodec = 'aac';
    } else if (to === 'webm') {
      cli = 'ffmpeg -i input.' + from + ' -c:v libvpx-vp9 -crf 30 -b:v 0 -c:a libopus -b:a 128k output.webm';
      notes.push('VP9/Opus WebM format offers modern, royalty-free open streaming.');
      codecs.videoCodec = 'libvpx-vp9';
      codecs.audioCodec = 'libopus';
    } else if (to === 'gif') {
      cli = 'ffmpeg -i input.' + from + ' -vf "fps=15,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 output.gif';
      notes.push('Uses 2-pass palettegen filter to produce smooth, non-banding GIF animation.');
      codecs.videoCodec = 'gif';
    } else {
      cli = `ffmpeg -i input.${from} -c:v libx264 -crf 23 -c:a aac -movflags +faststart output.${to}`;
      codecs.videoCodec = 'libx264';
      codecs.audioCodec = 'aac';
    }
  } else if (category === 'audio') {
    if (videoExts.includes(from) && to === 'mp3') {
      cli = `ffmpeg -i input.${from} -vn -c:a libmp3lame -q:a 2 output.mp3`;
      notes.push('Extracts audio track without decoding video frames.');
      codecs.audioCodec = 'libmp3lame';
    } else if (from === 'wav' && to === 'mp3') {
      cli = 'ffmpeg -i input.wav -c:a libmp3lame -b:a 320k output.mp3';
      codecs.audioCodec = 'libmp3lame (320kbps)';
    } else if (from === 'flac' && to === 'mp3') {
      cli = 'ffmpeg -i input.flac -c:a libmp3lame -b:a 320k output.mp3';
      codecs.audioCodec = 'libmp3lame (320kbps)';
    } else if (to === 'wav') {
      cli = `ffmpeg -i input.${from} -c:a pcm_s16le -ar 44100 output.wav`;
      codecs.audioCodec = 'pcm_s16le (uncompressed)';
    } else {
      cli = `ffmpeg -i input.${from} -c:a aac -b:a 192k output.${to}`;
      codecs.audioCodec = 'aac';
    }
  } else {
    // Image
    if (from === 'heic' && (to === 'jpg' || to === 'jpeg')) {
      cli = 'ffmpeg -i input.heic -map_metadata -1 -q:v 3 output.jpg';
      notes.push('Decodes Apple HEIF and strips GPS EXIF metadata.');
    } else if (to === 'webp') {
      cli = `ffmpeg -i input.${from} -c:v libwebp -quality 80 output.webp`;
      notes.push('Generates modern WebP image with alpha channel support.');
    } else {
      cli = `ffmpeg -i input.${from} output.${to}`;
    }
  }

  return {
    fromFormat: from,
    toFormat: to,
    category,
    isLosslessRemuxPossible: remux,
    ffmpegCliRecipe: cli,
    recommendedCodecs: codecs,
    compatibilityNotes: notes
  };
}
