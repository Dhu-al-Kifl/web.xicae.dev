import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  generateMediaOptimizationRecipe,
  inspectMediaContainer,
  optimizeSvgString,
  generatePdfPlan,
  calculateAudioParameters,
  calculateImageParameters,
  COMPRESS_PRESETS_CATALOG,
  generateConversionPlan
} from '../../engines/compress';

export const COMPRESS_PRESET_KEYS = [
  'discord_free',
  'discord_nitro_500mb',
  'discord_emoji_256kb',
  'whatsapp_video',
  'whatsapp_status',
  'whatsapp_document_2gb',
  'whatsapp_sticker_webp',
  'instagram_story',
  'instagram_reels_video',
  'tiktok_video_287mb',
  'youtube_shorts_video',
  'youtube_thumbnail_2mb',
  'twitter_x',
  'gmail_attachment',
  'outlook_email_20mb',
  'linkedin_document_100mb',
  'slack_emoji_128kb',
  'canvas_lms_500mb',
  'government_id_photo_50kb',
  'digital_signature_20kb',
  'passport_photo_50kb',
  'job_portal_resume_pdf',
  'email_pdf_5mb',
  'web_hero_background',
  'pdf_target_100kb',
  'pdf_target_200kb',
  'pdf_target_500kb',
  'image_target_20kb',
  'image_target_50kb',
  'image_target_100kb',
  'video_target_10mb',
  'video_target_25mb',
  'custom'
] as const;

export function registerCompressTools(server: McpServer) {
  // 1. Calculate Media Optimization Target with Pre-Baked Platform & Limit Presets
  server.tool(
    'compress_calculate_optimization_target',
    'Calculate mathematical compression parameters (CRF, bitrate, scale factor, FFmpeg CLI string) to shrink media files to strict platform limits (Discord, WhatsApp, TikTok, Reels, Gmail, Government ID portals) with zero guesswork.',
    {
      preset: z.enum(COMPRESS_PRESET_KEYS).describe('Pre-baked platform target preset (auto-configures limits, resolutions, and codecs)'),
      current_size_mb: z.number().optional().describe('Current asset size in megabytes (optional, defaults to preset baseline)'),
      target_max_size_mb: z.number().optional().describe('Maximum allowable file size in megabytes (auto-filled by preset if omitted)'),
      source_resolution: z.string().optional().describe('Source resolution (e.g. "1920x1080", "3840x2160", "1080x1920")'),
      duration_seconds: z.number().optional().describe('Duration in seconds for video/audio (default: 15s to 30s)')
    },
    async ({ preset, current_size_mb, target_max_size_mb, source_resolution, duration_seconds }) => {
      const meta = COMPRESS_PRESETS_CATALOG[preset];

      // Handle PDF presets
      if (meta && meta.mediaType === 'pdf') {
        const curMB = current_size_mb || (meta.limitBytes / (1024 * 1024)) * 3;
        const isGrayscale = preset.includes('resume') || preset.includes('100kb') || preset.includes('200kb');
        const plan = generatePdfPlan({
          currentSizeBytes: curMB * 1024 * 1024,
          profile: preset.includes('100kb') ? 'screen_72dpi' : 'ebook_150dpi',
          convertToGrayscale: isGrayscale
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                preset,
                name: meta.name,
                category: meta.category,
                limitFormatted: meta.limitFormatted,
                limitBytes: meta.limitBytes,
                rules: meta.rules,
                plan,
                ghostscriptCli: plan.ghostscriptCli,
                clientInstructions: plan.pdfLibWasmInstructions
              }, null, 2)
            }
          ]
        };
      }

      // Handle Image presets
      if (meta && meta.mediaType === 'image') {
        let targetW = 1920;
        let targetH = 1080;
        if (meta.recommendedResolution && meta.recommendedResolution.includes('x')) {
          const parts = meta.recommendedResolution.split('x').map(Number);
          targetW = parts[0];
          targetH = parts[1];
        }

        const plan = calculateImageParameters({
          inputFormat: 'jpg',
          outputFormat: meta.targetFormat,
          originalSizeBytes: current_size_mb ? current_size_mb * 1024 * 1024 : meta.limitBytes * 2.5,
          targetMaxSizeBytes: meta.limitBytes,
          sourceWidth: targetW * 1.5,
          sourceHeight: targetH * 1.5,
          targetWidth: targetW,
          targetHeight: targetH,
          stripExif: true
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                preset,
                name: meta.name,
                category: meta.category,
                limitFormatted: meta.limitFormatted,
                limitBytes: meta.limitBytes,
                rules: meta.rules,
                plan,
                ffmpegCommand: plan.ffmpegCliRecipe,
                clientInstructions: plan.clientInstructions
              }, null, 2)
            }
          ]
        };
      }

      // Video presets
      let targetMB = target_max_size_mb;
      let duration = duration_seconds || 15;
      let curMB = current_size_mb || 45;
      let resPreset: '1080p' | '720p' | '480p' | '50pct' | 'original' = '720p';
      let mute = false;
      let srcW = 1920;
      let srcH = 1080;

      if (meta) {
        targetMB = targetMB || (meta.limitBytes / (1024 * 1024)) * 0.96;
        if (meta.recommendedResolution === '1080x1920') {
          srcW = 1080;
          srcH = 1920;
          resPreset = 'original';
        } else if (meta.recommendedResolution === '1280x720') {
          resPreset = '720p';
        }
      }

      if (source_resolution && source_resolution.includes('x')) {
        const parts = source_resolution.split('x').map(Number);
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          srcW = parts[0];
          srcH = parts[1];
        }
      }

      if (preset === 'web_hero_background') {
        targetMB = targetMB || 2.8;
        mute = true;
      }

      const recipe = generateMediaOptimizationRecipe({
        mediaType: 'video',
        inputFormat: 'mp4',
        outputFormat: 'mp4',
        originalSizeBytes: curMB * 1024 * 1024,
        targetSizeMB: targetMB,
        durationSeconds: duration,
        targetWidth: srcW,
        targetHeight: srcH,
        resolutionPreset: resPreset,
        muteAudio: mute,
        normalizeAudio: !mute
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              preset,
              metadata: meta || null,
              ...recipe,
              ffmpegCommand: recipe.executionPipeline?.cliCommand,
              ffmpeg_cli: recipe.executionPipeline?.cliCommand,
              recommendedRecipe: {
                targetSizeCapMB: targetMB,
                resolutionPreset: resPreset,
                crfPreset: recipe.calculatedMetrics?.crf
              }
            }, null, 2)
          }
        ]
      };
    }
  );

  // 2. Image Optimization Planner (WebP, AVIF, MozJPEG, OxiPNG, ICO Favicons)
  server.tool(
    'compress_calculate_image_target',
    'Calculate exact compression quality, dimensions, format choice (WebP, AVIF, JPEG, PNG, ICO), and FFmpeg CLI recipe to shrink images to strict byte budgets with zero visual degradation.',
    {
      input_format: z.string().describe('Source image format extension (e.g. "png", "heic", "jpg", "bmp")'),
      output_format: z.enum(['webp', 'avif', 'jpeg', 'png', 'ico']).describe('Target image codec'),
      target_max_size_kb: z.number().optional().describe('Strict target file size limit in kilobytes (e.g. 20, 50, 100, 200)'),
      quality: z.number().min(10).max(100).optional().describe('Visual quality factor from 10 to 100 (default: 80)'),
      width: z.number().optional().describe('Desired output width in pixels'),
      height: z.number().optional().describe('Desired output height in pixels'),
      lossless: z.boolean().optional().describe('Enforce bit-exact lossless compression (WebP / PNG)'),
      strip_exif: z.boolean().optional().describe('Strip private GPS and camera metadata (default: true)')
    },
    async ({ input_format, output_format, target_max_size_kb, quality, width, height, lossless, strip_exif }) => {
      const plan = calculateImageParameters({
        inputFormat: input_format,
        outputFormat: output_format,
        targetMaxSizeBytes: target_max_size_kb ? target_max_size_kb * 1024 : undefined,
        quality,
        targetWidth: width,
        targetHeight: height,
        lossless: Boolean(lossless),
        stripExif: strip_exif !== undefined ? strip_exif : true
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }]
      };
    }
  );

  // 3. Audio Optimization & Loudness Normalization
  server.tool(
    'compress_calculate_audio_target',
    'Calculate optimal audio encoding bitrates, sample rates (Hz), channels, and ITU-R BS.1770 LUFS loudness normalization for speech, podcasts, music, and Whisper AI transcription.',
    {
      preset: z.enum([
        'voice_speech_podcast',
        'music_high_fidelity',
        'whisper_ai_transcription',
        'whatsapp_voice_note',
        'telephony_ivr'
      ]).describe('Audio content profile preset'),
      duration_seconds: z.number().optional().describe('Audio track duration in seconds (default: 60s)'),
      target_format: z.enum(['opus', 'aac', 'mp3']).optional().describe('Target audio codec (default: auto-selected by preset)'),
      original_size_mb: z.number().optional().describe('Original audio file size in megabytes')
    },
    async ({ preset, duration_seconds, target_format, original_size_mb }) => {
      const dur = duration_seconds || 60;
      let contentType: 'speech' | 'music' | 'podcast' | 'ambient' = 'speech';
      let channelMode: 'stereo' | 'mono' = 'mono';
      let codec: 'opus' | 'aac' | 'mp3' = target_format || 'opus';
      let lufs: 'youtube_spotify' | 'apple_podcasts' | 'broadcast_ebu_r128' = 'youtube_spotify';

      if (preset === 'voice_speech_podcast') {
        contentType = 'podcast';
        channelMode = 'mono';
        codec = target_format || 'aac';
        lufs = 'apple_podcasts';
      } else if (preset === 'music_high_fidelity') {
        contentType = 'music';
        channelMode = 'stereo';
        codec = target_format || 'aac';
        lufs = 'youtube_spotify';
      } else if (preset === 'whisper_ai_transcription') {
        contentType = 'speech';
        channelMode = 'mono';
        codec = 'opus';
        lufs = 'youtube_spotify';
      } else if (preset === 'whatsapp_voice_note') {
        contentType = 'speech';
        channelMode = 'mono';
        codec = 'opus';
      } else if (preset === 'telephony_ivr') {
        contentType = 'speech';
        channelMode = 'mono';
        codec = 'mp3';
        lufs = 'broadcast_ebu_r128';
      }

      const origBytes = original_size_mb ? original_size_mb * 1024 * 1024 : undefined;
      const audioResult = calculateAudioParameters({
        durationSeconds: dur,
        contentType,
        targetCodec: codec,
        channelMode,
        loudnessStandard: lufs,
        originalSizeBytes: origBytes
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              preset,
              ...audioResult,
              targetBitrate: audioResult.recommendedBitrateKbps,
              ffmpegCommand: audioResult.ffmpegCliRecipe,
              ffmpeg_cli: audioResult.ffmpegCliRecipe
            }, null, 2)
          }
        ]
      };
    }
  );

  // 4. PDF Downsample & Compaction Plan
  server.tool(
    'compress_pdf_downsample_plan',
    'Calculate image downsampling, color space reduction, and font stripping plans to compress bloated PDF documents to strictly enforced thresholds (e.g. 100KB, 200KB, 2MB job resumes, 5MB emails).',
    {
      preset: z.enum([
        'job_application_resume_2mb',
        'email_attachment_5mb',
        'legal_archival_300dpi',
        'ultra_compact_screen_72dpi'
      ]).describe('PDF compaction preset'),
      current_size_mb: z.number().optional().describe('Current PDF size in megabytes (default: 8MB)'),
      convert_to_grayscale: z.boolean().optional().describe('Whether to convert color illustrations to monochrome grayscale to save up to 90%')
    },
    async ({ preset, current_size_mb, convert_to_grayscale }) => {
      const curMB = current_size_mb || 8;
      let profile: 'screen_72dpi' | 'ebook_150dpi' | 'printer_300dpi' = 'ebook_150dpi';
      let isGray = Boolean(convert_to_grayscale);

      if (preset === 'ultra_compact_screen_72dpi') {
        profile = 'screen_72dpi';
      } else if (preset === 'legal_archival_300dpi') {
        profile = 'printer_300dpi';
      } else if (preset === 'job_application_resume_2mb') {
        profile = 'ebook_150dpi';
        isGray = convert_to_grayscale !== undefined ? convert_to_grayscale : true;
      }

      const plan = generatePdfPlan({
        currentSizeBytes: curMB * 1024 * 1024,
        profile,
        convertToGrayscale: isGray
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              preset,
              ...plan,
              targetDPI: plan.targetDpi,
              clientExecutionPlan: plan.pdfLibWasmInstructions
            }, null, 2)
          }
        ]
      };
    }
  );

  // 5. Format Conversion Plan (Universal Codec Remuxing & Transcoding)
  server.tool(
    'compress_get_conversion_plan',
    'Generate an optimal transcoding or stream-copy pass-through plan between any two media formats (e.g. MOV to MP4, MKV to MP4, HEIC to JPG, WAV to MP3, MP4 to WebM).',
    {
      from_format: z.string().describe('Source container extension (e.g. "mov", "mkv", "heic", "wav", "webm")'),
      to_format: z.string().describe('Target container extension (e.g. "mp4", "jpg", "mp3", "webp", "gif")')
    },
    async ({ from_format, to_format }) => {
      const plan = generateConversionPlan({ fromFormat: from_format, toFormat: to_format });
      return {
        content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }]
      };
    }
  );

  // 6. List All Presets Catalog
  server.tool(
    'compress_list_presets',
    'List all verified platform limits and size targets (Discord 25MB, WhatsApp 16MB, TikTok 287MB, Gmail 25MB, ID Photo 20-50KB, PDF 100KB-2MB) with exact numerical byte limits.',
    {},
    async () => {
      return {
        content: [{ type: 'text', text: JSON.stringify(COMPRESS_PRESETS_CATALOG, null, 2) }]
      };
    }
  );

  // 7. In-Worker Lossless SVG Optimizer
  server.tool(
    'compress_optimize_svg',
    'Losslessly minify and sanitize raw SVG vector text on the edge worker, stripping XML bloat, doctypes, and editor metadata.',
    {
      svg_content: z.string().describe('Raw SVG XML string to optimize')
    },
    async ({ svg_content }) => {
      try {
        const result = optimizeSvgString(svg_content);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                ...result,
                optimizedSvg: result.minifiedSvg,
                bytesSaved: Math.max(0, result.originalSizeBytes - result.minifiedSizeBytes)
              }, null, 2)
            }
          ]
        };
      } catch (err: any) {
        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify({ error: err.message }) }]
        };
      }
    }
  );

  // 8. Inspect Media Container
  server.tool(
    'compress_inspect_media_container',
    'Inspect audio, video, or image container metadata to detect codecs, stream bitrates, sample rates, and browser/platform compatibility.',
    {
      file_name: z.string().describe('Name of the media file (e.g. "video.mp4", "photo.heic")'),
      mime_type: z.string().describe('MIME type of the asset (e.g. "video/mp4", "image/heic", "image/svg+xml")'),
      file_size_bytes: z.number().describe('Total byte length of the file')
    },
    async ({ file_name, mime_type, file_size_bytes }) => {
      const result = inspectMediaContainer({
        fileName: file_name,
        mimeType: mime_type,
        fileSizeBytes: file_size_bytes
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 9. Generate WASM / Client Pipeline
  server.tool(
    'compress_generate_wasm_pipeline',
    'Generate client-executable WebCodecs / FFmpeg.wasm pipeline instructions for zero-server in-browser or local agent processing.',
    {
      input_codec: z.string().describe('Input container codec (e.g. "h264", "hevc", "vp9", "raw-pcm")'),
      target_codec: z.enum(['av1', 'h264', 'webp', 'avif', 'opus', 'mp3']).describe('Desired target codec'),
      strip_exif_metadata: z.boolean().optional().describe('Whether to strip GPS and camera hardware tags')
    },
    async ({ input_codec, target_codec, strip_exif_metadata }) => {
      const pipeline = {
        inputCodec: input_codec,
        targetCodec: target_codec,
        stripExif: Boolean(strip_exif_metadata),
        wasmModuleUrl: 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm',
        runtimeEnvironment: 'WebWorker / WebCodecs API',
        instructions: [
          `Instantiate client worker with target codec: ${target_codec}.`,
          strip_exif_metadata ? 'Strip APP1 Exif markers from header bytes prior to re-encoding.' : 'Preserve metadata headers.',
          'Execute transcode without transmitting any audio/video bytes across the network.'
        ]
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(pipeline, null, 2) }]
      };
    }
  );

  // 10. Backward Compatibility Alias: compress_get_optimization_recipe
  server.tool(
    'compress_get_optimization_recipe',
    'Generate an optimal client-side FFmpeg or WebAssembly compression recipe, calculating exact CRF, video bitrates, and container-safe flags.',
    {
      media_type: z.enum(['video', 'audio', 'image']).describe('Input media type'),
      input_format: z.string().describe('Source file format extension'),
      output_format: z.string().describe('Target file format extension'),
      duration_seconds: z.number().optional().describe('Media duration in seconds'),
      target_size_mb: z.number().optional().describe('Target output file size in megabytes'),
      resolution_preset: z.enum(['1080p', '720p', '480p', '50pct', 'original']).optional().describe('Resolution scale preset'),
      crf_preset: z.number().min(16).max(36).optional().describe('Constant Rate Factor'),
      mute_audio: z.boolean().optional().describe('Whether to discard the audio stream entirely'),
      normalize_audio: z.boolean().optional().describe('Whether to apply loudness normalization')
    },
    async (params) => {
      const result = generateMediaOptimizationRecipe({
        mediaType: params.media_type,
        inputFormat: params.input_format,
        outputFormat: params.output_format,
        durationSeconds: params.duration_seconds,
        targetSizeMB: params.target_size_mb,
        resolutionPreset: params.resolution_preset,
        crfPreset: params.crf_preset,
        muteAudio: params.mute_audio,
        normalizeAudio: params.normalize_audio
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );
}
