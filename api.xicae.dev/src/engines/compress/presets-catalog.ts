/**
 * compress/presets-catalog.ts - Master Platform & Strict Limit Presets Catalog
 * Encapsulates verified limits for Discord, WhatsApp, Gmail, TikTok, Reels,
 * government ID/visa portals, and exact KB/MB size targets.
 */

export interface PresetMetadata {
  slug: string;
  name: string;
  category: 'video' | 'audio' | 'image' | 'pdf' | 'document' | 'social';
  mediaType: 'video' | 'audio' | 'image' | 'pdf';
  limitBytes: number;
  limitFormatted: string;
  targetFormat: string;
  recommendedResolution?: string;
  description: string;
  rules: string[];
}

export const COMPRESS_PRESETS_CATALOG: Record<string, PresetMetadata> = {
  // --- Social & Platform Video Limits ---
  discord_free: {
    slug: 'discord-video-compressor-25mb',
    name: 'Discord Free Attachment',
    category: 'social',
    mediaType: 'video',
    limitBytes: 25 * 1024 * 1024,
    limitFormatted: '25 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Compress video clips to fit Discord 25MB attachment limit for non-Nitro users.',
    rules: ['Target size capped at 24.5MB to prevent Discord upload rejection.', 'Enforces H.264 profile with AAC audio.']
  },
  discord_nitro_500mb: {
    slug: 'discord-nitro-video-compressor-500mb',
    name: 'Discord Nitro High-Capacity',
    category: 'social',
    mediaType: 'video',
    limitBytes: 500 * 1024 * 1024,
    limitFormatted: '500 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1920x1080',
    description: 'Optimize high-bitrate screen recordings and gaming clips for Discord Nitro 500MB tier.',
    rules: ['Preserves 1080p 60fps high visual fidelity with CRF 20.', 'Applies faststart atom for immediate streaming.']
  },
  discord_emoji_256kb: {
    slug: 'discord-emoji-compressor-256kb',
    name: 'Discord Custom Emoji',
    category: 'social',
    mediaType: 'image',
    limitBytes: 256 * 1024,
    limitFormatted: '256 KB',
    targetFormat: 'png',
    recommendedResolution: '128x128',
    description: 'Shrink custom server emojis and stickers below Discord 256KB cap while preserving transparency.',
    rules: ['Downscales to 128x128 px.', 'OxiPNG optimization removes ancillary color chunks.']
  },
  whatsapp_video: {
    slug: 'whatsapp-video-compressor-16mb',
    name: 'WhatsApp Video Send',
    category: 'social',
    mediaType: 'video',
    limitBytes: 16 * 1024 * 1024,
    limitFormatted: '16 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Downscale and compress videos to fit WhatsApp 16MB direct media sharing limit.',
    rules: ['Bitrate calculated to keep file under 15.5MB.', 'Uses Baseline H.264 for universal mobile playback.']
  },
  whatsapp_status: {
    slug: 'whatsapp-status-video',
    name: 'WhatsApp Status Clip',
    category: 'social',
    mediaType: 'video',
    limitBytes: 15 * 1024 * 1024,
    limitFormatted: '15 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1080x1920',
    description: 'Compress vertical mobile clips to fit WhatsApp 30-second status stories without compression artifacts.',
    rules: ['Duration capped at 30 seconds.', 'Optimizes vertical 9:16 aspect ratio.']
  },
  whatsapp_document_2gb: {
    slug: 'whatsapp-document-compressor-2gb',
    name: 'WhatsApp Document Sharing',
    category: 'social',
    mediaType: 'video',
    limitBytes: 2 * 1024 * 1024 * 1024,
    limitFormatted: '2 GB',
    targetFormat: 'mp4',
    recommendedResolution: '1920x1080',
    description: 'Optimize feature-length movies and heavy archives to fit WhatsApp 2GB document sharing ceiling.',
    rules: ['Calculates 2-pass bitrate across long durations.', 'Preserves multi-channel audio tracks.']
  },
  whatsapp_sticker_webp: {
    slug: 'whatsapp-sticker-converter-webp',
    name: 'WhatsApp Custom Sticker',
    category: 'social',
    mediaType: 'image',
    limitBytes: 100 * 1024,
    limitFormatted: '100 KB',
    targetFormat: 'webp',
    recommendedResolution: '512x512',
    description: 'Convert and scale graphics to exact WhatsApp sticker standard (512x512 WebP under 100KB).',
    rules: ['Exact 512x512 canvas.', 'Target size under 100KB with transparent alpha channel.']
  },
  instagram_reels_video: {
    slug: 'instagram-reels-video-compressor',
    name: 'Instagram Reels Video',
    category: 'social',
    mediaType: 'video',
    limitBytes: 100 * 1024 * 1024,
    limitFormatted: '100 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1080x1920',
    description: 'Optimize vertical 9:16 video for Instagram Reels feed playback without blocky compression.',
    rules: ['Vertical 9:16 aspect ratio at 1080x1920.', 'H.264 profile Main, 30fps, AAC audio at 128kbps.']
  },
  tiktok_video_287mb: {
    slug: 'tiktok-video-compressor-287mb',
    name: 'TikTok Video Upload',
    category: 'social',
    mediaType: 'video',
    limitBytes: 287 * 1024 * 1024,
    limitFormatted: '287 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1080x1920',
    description: 'Fit high-resolution vertical video under TikTok 287MB iOS / 72MB Android upload limits.',
    rules: ['Enforces 9:16 aspect ratio.', 'Applies MOOV faststart header for zero-lag mobile feed delivery.']
  },
  youtube_shorts_video: {
    slug: 'youtube-shorts-video-compressor',
    name: 'YouTube Shorts Clip',
    category: 'social',
    mediaType: 'video',
    limitBytes: 150 * 1024 * 1024,
    limitFormatted: '150 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1080x1920',
    description: 'Compress and encode vertical 9:16 clips for YouTube Shorts under 60-second limit.',
    rules: ['Max 60-second duration.', 'High quality CRF 21 with standard color primaries.']
  },
  youtube_thumbnail_2mb: {
    slug: 'youtube-thumbnail-compressor-2mb',
    name: 'YouTube Thumbnail Image',
    category: 'social',
    mediaType: 'image',
    limitBytes: 2 * 1024 * 1024,
    limitFormatted: '2 MB',
    targetFormat: 'jpeg',
    recommendedResolution: '1280x720',
    description: 'Shrink YouTube video cover art under YouTube strict 2MB thumbnail upload limit.',
    rules: ['1280x720 16:9 dimensions.', 'MozJPEG compression with quality 85 preserves crisp typography.']
  },
  twitter_x: {
    slug: 'twitter-video-compressor-512mb',
    name: 'Twitter / X Video Upload',
    category: 'social',
    mediaType: 'video',
    limitBytes: 512 * 1024 * 1024,
    limitFormatted: '512 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1920x1080',
    description: 'Optimize videos for Twitter/X feeds with fast-start headers for instant feed autoplay.',
    rules: ['Enforces MOOV fast-start atom.', 'H.264 High profile, YUV420p color space.']
  },
  gmail_attachment: {
    slug: 'gmail-attachment-compressor-25mb',
    name: 'Gmail Attachment Limit',
    category: 'document',
    mediaType: 'video',
    limitBytes: 25 * 1024 * 1024,
    limitFormatted: '25 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Compress video and files under Gmail 25MB attachment ceiling to prevent bouncing.',
    rules: ['Budgets 24MB maximum to account for email base64 encoding overhead.', 'Compatible with web and mobile mail.']
  },
  outlook_email_20mb: {
    slug: 'outlook-email-attachment-compressor-20mb',
    name: 'Outlook Exchange Attachment',
    category: 'document',
    mediaType: 'video',
    limitBytes: 20 * 1024 * 1024,
    limitFormatted: '20 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Fit files under Microsoft Outlook and Exchange strict 20MB attachment threshold.',
    rules: ['Target size capped at 19MB.', 'Standard MP4 format opens on Windows, Mac, and iOS.']
  },
  linkedin_document_100mb: {
    slug: 'linkedin-document-pdf-compressor-100mb',
    name: 'LinkedIn Document & Slides',
    category: 'document',
    mediaType: 'pdf',
    limitBytes: 100 * 1024 * 1024,
    limitFormatted: '100 MB',
    targetFormat: 'pdf',
    description: 'Compress slide decks and reports under LinkedIn 100MB document post limit.',
    rules: ['Downsamples raster slides to 150 DPI.', 'Strips embedded video streams.']
  },
  slack_emoji_128kb: {
    slug: 'slack-emoji-compressor-128kb',
    name: 'Slack Custom Emoji',
    category: 'social',
    mediaType: 'image',
    limitBytes: 128 * 1024,
    limitFormatted: '128 KB',
    targetFormat: 'png',
    recommendedResolution: '128x128',
    description: 'Scale and compress custom workspace emojis below Slack 128KB hard file limit.',
    rules: ['Square 128x128 px.', 'Preserves full alpha transparency.']
  },
  canvas_lms_500mb: {
    slug: 'canvas-lms-video-compressor-500mb',
    name: 'Canvas LMS Assignment Video',
    category: 'document',
    mediaType: 'video',
    limitBytes: 500 * 1024 * 1024,
    limitFormatted: '500 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Compress student presentations and lecture recordings under Canvas LMS 500MB upload cap.',
    rules: ['Downscales 4K/1080p to 720p 30fps.', 'Preserves clean speech audio at 96kbps.']
  },

  // --- Official & Government Portals ---
  government_id_photo_50kb: {
    slug: 'government-id-photo-compressor',
    name: 'Standard Government ID & Visa Photo (20KB-50KB)',
    category: 'document',
    mediaType: 'image',
    limitBytes: 50 * 1024,
    limitFormatted: '20 KB - 50 KB',
    targetFormat: 'jpeg',
    recommendedResolution: '200x230',
    description: 'Compress passport and visa portrait scans to strict 20KB-50KB portal upload limits.',
    rules: ['File size strictly between 20KB and 50KB.', 'Dimensions 200x230 px (or 35x45mm).', 'JPEG format only.']
  },
  digital_signature_20kb: {
    slug: 'digital-signature-compressor',
    name: 'Digital Signature Scan (10KB-20KB)',
    category: 'document',
    mediaType: 'image',
    limitBytes: 20 * 1024,
    limitFormatted: '10 KB - 20 KB',
    targetFormat: 'jpeg',
    recommendedResolution: '140x60',
    description: 'Compress handwritten signature scans to strict 10KB-20KB online form upload limits.',
    rules: ['File size strictly between 10KB and 20KB.', 'Dimensions 140x60 px.', 'Monochrome high contrast.']
  },
  passport_photo_50kb: {
    slug: 'passport-photo-compressor-50kb',
    name: 'Standard Passport Photo (50KB)',
    category: 'document',
    mediaType: 'image',
    limitBytes: 50 * 1024,
    limitFormatted: '50 KB',
    targetFormat: 'jpeg',
    recommendedResolution: '600x600',
    description: 'Compress visa and passport photo under 50KB with white background and 1:1 aspect ratio.',
    rules: ['Square 600x600 px.', 'JPEG quality 78%.']
  },
  job_portal_resume_pdf: {
    slug: 'job-application-resume-pdf-2mb',
    name: 'Job Portal Resume PDF (2MB)',
    category: 'document',
    mediaType: 'pdf',
    limitBytes: 2 * 1024 * 1024,
    limitFormatted: '2 MB',
    targetFormat: 'pdf',
    description: 'Compress bloated CVs and resumes under 2MB for Greenhouse, Lever, and Workday portals.',
    rules: ['Downsamples portfolio images to 150 DPI.', 'Strips unreferenced font subsetting.']
  },
  email_pdf_5mb: {
    slug: 'email-attachment-pdf-5mb',
    name: 'Email Document PDF (5MB)',
    category: 'document',
    mediaType: 'pdf',
    limitBytes: 5 * 1024 * 1024,
    limitFormatted: '5 MB',
    targetFormat: 'pdf',
    description: 'Compress multi-page documents and scan packets under 5MB for clean email attachment.',
    rules: ['E-book profile at 150 DPI.', 'Optional grayscale conversion.']
  },

  // --- Strict Target Sizes ---
  pdf_target_100kb: {
    slug: 'compress-pdf-to-100kb',
    name: 'PDF to 100KB',
    category: 'pdf',
    mediaType: 'pdf',
    limitBytes: 100 * 1024,
    limitFormatted: '100 KB',
    targetFormat: 'pdf',
    description: 'Compress PDF documents down to 100KB for government and municipal portal uploads.',
    rules: ['Screen 72 DPI downsampling.', 'Flattens transparency and strips thumbnail streams.']
  },
  pdf_target_200kb: {
    slug: 'compress-pdf-to-200kb',
    name: 'PDF to 200KB',
    category: 'pdf',
    mediaType: 'pdf',
    limitBytes: 200 * 1024,
    limitFormatted: '200 KB',
    targetFormat: 'pdf',
    description: 'Compress PDF documents down to 200KB for exam application and identity verifications.',
    rules: ['100-150 DPI downsampling.', 'Grayscale image stream recompression.']
  },
  pdf_target_500kb: {
    slug: 'compress-pdf-to-500kb',
    name: 'PDF to 500KB',
    category: 'pdf',
    mediaType: 'pdf',
    limitBytes: 500 * 1024,
    limitFormatted: '500 KB',
    targetFormat: 'pdf',
    description: 'Shrink multi-page contracts and legal PDFs below 500KB with crisp text fidelity.',
    rules: ['150 DPI standard.', 'Compresses embedded JPEGs at quality 65.']
  },
  image_target_20kb: {
    slug: 'compress-image-to-20kb',
    name: 'Image to 20KB',
    category: 'image',
    mediaType: 'image',
    limitBytes: 20 * 1024,
    limitFormatted: '20 KB',
    targetFormat: 'jpeg',
    description: 'Compress portrait or signature scan to strictly under 20KB for government forms.',
    rules: ['Downscales dimensions.', 'MozJPEG compression with quality 65-70.']
  },
  image_target_50kb: {
    slug: 'compress-image-to-50kb',
    name: 'Image to 50KB',
    category: 'image',
    mediaType: 'image',
    limitBytes: 50 * 1024,
    limitFormatted: '50 KB',
    targetFormat: 'jpeg',
    description: 'Compress photo to under 50KB while retaining clear facial recognizability.',
    rules: ['Standard portrait dimensions.', 'Quality 75-80 with stripped EXIF.']
  },
  image_target_100kb: {
    slug: 'compress-image-to-100kb',
    name: 'Image to 100KB',
    category: 'image',
    mediaType: 'image',
    limitBytes: 100 * 1024,
    limitFormatted: '100 KB',
    targetFormat: 'webp',
    description: 'Compress web and social images to 100KB using Google WebP format.',
    rules: ['WebP lossy quality 78.', 'Full alpha transparency support.']
  },
  video_target_10mb: {
    slug: 'compress-video-to-10mb',
    name: 'Video to 10MB',
    category: 'video',
    mediaType: 'video',
    limitBytes: 10 * 1024 * 1024,
    limitFormatted: '10 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Compress video to strictly under 10MB for email and chat applications.',
    rules: ['2-pass bitrate targeting.', '720p 30fps downscaling.']
  },
  video_target_25mb: {
    slug: 'compress-video-to-25mb',
    name: 'Video to 25MB',
    category: 'video',
    mediaType: 'video',
    limitBytes: 25 * 1024 * 1024,
    limitFormatted: '25 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1280x720',
    description: 'Compress video under 25MB for universal messaging attachment.',
    rules: ['2-pass bitrate targeting based on duration.', 'Compatible H.264 MP4.']
  },
  video_target_50mb: {
    slug: 'compress-video-to-50mb',
    name: 'Video to 50MB',
    category: 'video',
    mediaType: 'video',
    limitBytes: 50 * 1024 * 1024,
    limitFormatted: '50 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1920x1080',
    description: 'Compress video clips strictly under 50MB for Discord Nitro Basic and Twitter.',
    rules: ['2-pass bitrate targeting.', '1080p 30/60fps profile.']
  },
  video_target_100mb: {
    slug: 'compress-video-to-100mb',
    name: 'Video to 100MB',
    category: 'video',
    mediaType: 'video',
    limitBytes: 100 * 1024 * 1024,
    limitFormatted: '100 MB',
    targetFormat: 'mp4',
    recommendedResolution: '1920x1080',
    description: 'Compress lengthy 1080p presentations and gameplay videos under 100MB.',
    rules: ['2-pass rate control.', 'AAC 192k audio preservation.']
  },
  pdf_target_1mb: {
    slug: 'compress-pdf-to-1mb',
    name: 'PDF to 1MB',
    category: 'pdf',
    mediaType: 'pdf',
    limitBytes: 1024 * 1024,
    limitFormatted: '1 MB',
    targetFormat: 'pdf',
    description: 'Compress multi-page PDF documents to under 1MB for portal uploads.',
    rules: ['150 DPI raster downsampling.', 'FlateDecode stream compression.']
  }
};

export function getPresetMetadata(key: string): PresetMetadata | null {
  return COMPRESS_PRESETS_CATALOG[key] || null;
}
