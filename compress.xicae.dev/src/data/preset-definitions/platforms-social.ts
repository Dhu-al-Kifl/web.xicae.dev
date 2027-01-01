/**
 * Social, Chat, Email, and Cloud Platform Presets
 */

import type { PlatformPresetDef } from './platforms.ts';

export function getSocialPlatformPresets(): PlatformPresetDef[] {
  return [
    {
      slug: 'discord-video-compressor-25mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 25 * 1024 * 1024,
      targetWidth: null,
      targetHeight: null,
      platformName: 'Discord',
      taskLabel: '25MB Video Upload',
      portalDescription: 'Compress MP4, MOV, and WebM videos to fit Discord’s standard 25MB file upload limit.'
    },
    {
      slug: 'discord-nitro-video-compressor-500mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 500 * 1024 * 1024,
      targetWidth: null,
      targetHeight: null,
      platformName: 'Discord Nitro',
      taskLabel: '500MB Nitro Video Upload',
      portalDescription: 'Optimize long 1080p and 4K gaming footage for Discord Nitro 500MB tier.'
    },
    {
      slug: 'discord-emoji-compressor-256kb',
      category: 'platform',
      mediaType: 'image',
      inputFormat: 'png',
      outputFormat: 'png',
      targetSizeBytes: 256 * 1024,
      targetWidth: 128,
      targetHeight: 128,
      platformName: 'Discord',
      taskLabel: 'Custom Emoji (256KB)',
      portalDescription: 'Resize and crush static or animated emoji files under Discord’s strict 256KB limit.'
    },
    {
      slug: 'whatsapp-video-compressor-16mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 16 * 1024 * 1024,
      targetWidth: 1280,
      targetHeight: 720,
      platformName: 'WhatsApp',
      taskLabel: '16MB Status & Chat Video',
      portalDescription: 'Compress videos under 16MB for WhatsApp media messages and 30-second status clips.'
    },
    {
      slug: 'whatsapp-document-compressor-2gb',
      category: 'platform',
      mediaType: 'pdf',
      inputFormat: 'pdf',
      outputFormat: 'pdf',
      targetSizeBytes: 100 * 1024 * 1024,
      targetWidth: null,
      targetHeight: null,
      platformName: 'WhatsApp',
      taskLabel: 'Document PDF Compressor',
      portalDescription: 'Shrink bulky PDF presentations and contracts to transmit fast over mobile WhatsApp data.'
    },
    {
      slug: 'whatsapp-sticker-converter-webp',
      category: 'platform',
      mediaType: 'image',
      inputFormat: 'png',
      outputFormat: 'webp',
      targetSizeBytes: 100 * 1024,
      targetWidth: 512,
      targetHeight: 512,
      platformName: 'WhatsApp',
      taskLabel: '512x512 Sticker WebP',
      portalDescription: 'Convert transparent PNG images to exact 512x512 WebP WhatsApp sticker standards.'
    },
    {
      slug: 'instagram-reels-video-compressor',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 50 * 1024 * 1024,
      targetWidth: 1080,
      targetHeight: 1920,
      platformName: 'Instagram',
      taskLabel: '9:16 Reels Video Optimizer',
      portalDescription: 'Encode smooth 1080x1920 vertical MP4 reels optimized for Instagram compression algorithms.'
    },
    {
      slug: 'tiktok-video-compressor-287mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 287 * 1024 * 1024,
      targetWidth: 1080,
      targetHeight: 1920,
      platformName: 'TikTok',
      taskLabel: '287MB TikTok Video Upload',
      portalDescription: 'Compress high-framerate vertical clips under TikTok’s 287MB browser upload threshold.'
    },
    {
      slug: 'youtube-shorts-video-compressor',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 100 * 1024 * 1024,
      targetWidth: 1080,
      targetHeight: 1920,
      platformName: 'YouTube Shorts',
      taskLabel: '60s Shorts MP4',
      portalDescription: 'Encode crisp 60-second 1080x1920 vertical shorts with AAC 320kbps audio.'
    },
    {
      slug: 'youtube-thumbnail-compressor-2mb',
      category: 'platform',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 2 * 1024 * 1024,
      targetWidth: 1280,
      targetHeight: 720,
      platformName: 'YouTube',
      taskLabel: '2MB 1280x720 Thumbnail',
      portalDescription: 'Reduce high-resolution thumbnails to 1280x720 under YouTube’s mandatory 2MB ceiling.'
    },
    {
      slug: 'twitter-video-compressor-512mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 512 * 1024 * 1024,
      targetWidth: 1920,
      targetHeight: 1080,
      platformName: 'X (Twitter)',
      taskLabel: '140s Video Upload',
      portalDescription: 'Optimize video bitrate and framerate for smooth playback on X (Twitter) feeds.'
    },
    {
      slug: 'gmail-attachment-compressor-25mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 25 * 1024 * 1024,
      targetWidth: 1280,
      targetHeight: 720,
      platformName: 'Gmail',
      taskLabel: '25MB Email Attachment',
      portalDescription: 'Compress videos or PDFs under 25MB to send directly in Gmail without Google Drive links.'
    },
    {
      slug: 'outlook-email-attachment-compressor-20mb',
      category: 'platform',
      mediaType: 'pdf',
      inputFormat: 'pdf',
      outputFormat: 'pdf',
      targetSizeBytes: 20 * 1024 * 1024,
      targetWidth: null,
      targetHeight: null,
      platformName: 'Outlook',
      taskLabel: '20MB Attachment Limit',
      portalDescription: 'Shrink bulky PDF files to fit within Microsoft Outlook 20MB exchange server constraints.'
    },
    {
      slug: 'linkedin-document-pdf-compressor-100mb',
      category: 'platform',
      mediaType: 'pdf',
      inputFormat: 'pdf',
      outputFormat: 'pdf',
      targetSizeBytes: 100 * 1024 * 1024,
      targetWidth: null,
      targetHeight: null,
      platformName: 'LinkedIn',
      taskLabel: 'Carousel Document PDF',
      portalDescription: 'Compress multi-page slide decks and whitepapers under LinkedIn’s 100MB document limit.'
    },
    {
      slug: 'slack-emoji-compressor-128kb',
      category: 'platform',
      mediaType: 'image',
      inputFormat: 'png',
      outputFormat: 'png',
      targetSizeBytes: 128 * 1024,
      targetWidth: 128,
      targetHeight: 128,
      platformName: 'Slack',
      taskLabel: '128KB Custom Emoji',
      portalDescription: 'Format and downscale square transparent PNG icons to meet Slack’s 128KB limit.'
    },
    {
      slug: 'canvas-lms-video-compressor-500mb',
      category: 'platform',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetSizeBytes: 500 * 1024 * 1024,
      targetWidth: 1920,
      targetHeight: 1080,
      platformName: 'Canvas LMS',
      taskLabel: 'Student Assignment Upload',
      portalDescription: 'Reduce student video presentations and recorded speeches under Canvas 500MB quota.'
    }
  ];
}
