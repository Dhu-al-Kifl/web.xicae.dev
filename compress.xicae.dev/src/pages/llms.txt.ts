import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const content = `# Compress — High-Fidelity Media Compression Studio

> Media compression, format conversion, and container optimization studio for video, audio, and image assets.

## Overview
Compress provides deterministic media reduction tools designed to hit strict platform limits (Discord 25MB, WhatsApp 16MB, Gmail 25MB, Outlook 10MB/20MB) and web performance targets without quality degradation.

## Core Platform Presets
- [Discord Video Compressor](https://compress.xicae.dev/for/discord-video-compressor/): Compress videos to under 25MB for Discord free tier uploads without Nitro.
- [WhatsApp Video Compressor](https://compress.xicae.dev/for/whatsapp-video-compressor/): Downscale and compress MP4 to fit WhatsApp 16MB direct media sharing limit.
- [Email Video Compressor](https://compress.xicae.dev/for/email-video-compressor/): Compress large videos under 10MB to attach cleanly to Outlook and Gmail.
- [Twitter/X Video Compressor](https://compress.xicae.dev/for/twitter-video-compressor/): Optimize videos for Twitter/X with fast-start headers for instant feed autoplay.

## Format Studios
- [MP4 Compressor](https://compress.xicae.dev/compress/mp4/): Universal H.264 video compression with custom target file size and CRF sliders.
- [WebP Compressor](https://compress.xicae.dev/compress/webp/): Next-gen web graphics compression with alpha transparency.
- [JPEG Compressor](https://compress.xicae.dev/compress/jpeg/): Photographic image compression with Trellis quantization.
- [PNG Compressor](https://compress.xicae.dev/compress/png/): Lossless image optimization with Deflate stream filtering.
- [Audio Studio](https://compress.xicae.dev/studio/audio/): Bitrate reduction, mono downmix, sample rate adjustment, and trimming for MP3, WAV, FLAC, and AAC.
- [PDF Compressor](https://compress.xicae.dev/compress/pdf/): Multi-page document downsampling (72 DPI screen, 150 DPI ebook, 300 DPI print).

## Key Conversions
- [MOV to MP4](https://compress.xicae.dev/convert/mov-to-mp4/): Convert Apple QuickTime MOV recordings to universal MP4.
- [HEIC to JPG](https://compress.xicae.dev/convert/heic-to-jpg/): Convert Apple iPhone HEIC photos to standard JPEG.
- [MP4 to MP3](https://compress.xicae.dev/convert/mp4-to-mp3/): Extract high-fidelity audio tracks from video clips.
- [PNG to WebP](https://compress.xicae.dev/convert/png-to-webp/): Shrink PNG files by up to 80% with modern WebP compression.
- [WebM to MP4](https://compress.xicae.dev/convert/webm-to-mp4/): Transcode browser WebM screen recordings to standard MP4.

## API & Model Context Protocol (MCP)
- [API Gateway](https://api.xicae.dev): Programmatic REST API and MCP server for AI agents (Claude, Cursor, Windsurf).
- [Compress MCP Endpoint](https://xicae.dev/overview/compress/mcp): Streamable JSON-RPC tool router for media target calculations and transcode recipes.
- [OpenAPI Specification](https://api.xicae.dev/openapi.json): Full OpenAPI 3.1 specification for automated function calling.

## Detailed Documentation
- [Full LLM Manifest](https://compress.xicae.dev/llms-full.txt): Complete preset matrix, mathematical bitrate formulas, and codec specifications.
`;

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800'
    }
  });
};
