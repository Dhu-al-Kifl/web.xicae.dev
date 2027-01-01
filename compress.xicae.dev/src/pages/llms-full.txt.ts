import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const content = `# Compress — Full Technical Specification & LLM Reference Manual

> In-depth specification manual for compress.xicae.dev. Includes exact mathematical formulas, platform preset limits, codec parameters, and programmatic API endpoints.

## 1. Bitrate Calculation Formulas

When targeting an exact file size for video transmission (e.g. Discord 25MB, WhatsApp 16MB), Compress calculates video bitrate dynamically based on media duration:

\`\`\`
TargetTotalBytes = TargetSizeMB * 1024 * 1024
UsableBytes = TargetTotalBytes * (1 - SafetyMargin)  [SafetyMargin = 0.08]
AudioBits = AudioBitrateKbps * 1000 * DurationSeconds
AvailableVideoBits = (UsableBytes * 8) - AudioBits
TargetVideoBitrateKbps = max(50, floor(AvailableVideoBits / DurationSeconds / 1000))
\`\`\`

Example: 60-second video targeting Discord 25MB with 128 kbps audio:
- TargetTotalBytes = 26,214,400 bytes
- UsableBytes = 24,117,248 bytes (~23.0 MB)
- AudioBits = 128,000 * 60 = 7,680,000 bits
- AvailableVideoBits = 192,937,984 - 7,680,000 = 185,257,984 bits
- TargetVideoBitrate = 185,257,984 / 60 / 1000 = ~3,087 kbps (~3.1 Mbps)

## 2. Platform Presets & Boundaries

| Platform / Service | Maximum Upload Limit | Target Preset | Recommended Container | Recommended Codec |
| :--- | :--- | :--- | :--- | :--- |
| Discord (Free Tier) | 25.0 MB | 24.0 MB | MP4 | H.264 / AAC 128k |
| Discord Nitro Basic | 50.0 MB | 48.0 MB | MP4 | H.264 / AAC 128k |
| Discord Nitro | 500.0 MB | 480.0 MB | MP4 | H.264 / AAC 192k |
| WhatsApp Chat | 16.0 MB | 15.5 MB | MP4 | H.264 Baseline / AAC 96k |
| Gmail Attachment | 25.0 MB | 24.0 MB | MP4 / PDF / ZIP | Universal |
| Outlook / Exchange | 20.0 MB | 19.0 MB | MP4 / PDF | Universal |
| Outlook Strict | 10.0 MB | 9.5 MB | MP4 / PDF | Universal |
| Twitter / X Video | 512.0 MB | Adaptive | MP4 (fast-start) | H.264 / AAC (30/60fps) |
| TikTok Feed Video | 287.0 MB | Adaptive | MP4 (9:16) | H.264 / AAC |
| Instagram Reels | 250.0 MB | Adaptive | MP4 (9:16) | H.264 / AAC |
| YouTube Shorts | 256.0 MB | Adaptive | MP4 (9:16) | H.264 / AAC |
| YouTube Thumbnail | 2.0 MB | 1.8 MB | WebP / JPEG | 1280x720 16:9 |
| Canvas LMS Assignment | 500.0 MB | 450.0 MB | MP4 / PDF | Universal |
| Passport Seva Photo | 50.0 KB | 45.0 KB | JPEG | 35mm x 45mm, 300 DPI |
| Passport Seva Signature| 20.0 KB | 18.0 KB | JPEG | 200 DPI grayscale |

## 3. Format Encoding Profiles & Quality Recommendations

### Video (H.264 / MP4)
- **CRF Range**: 18 (visually lossless) to 28 (heavy compression). Recommended default: 23.
- **Preset**: \`fast\` or \`medium\` for optimal quality-to-speed balance.
- **Audio**: AAC-LC at 128 kbps (stereo) or 64 kbps (mono voice).
- **Fast-Start**: Enforces \`-movflags +faststart\` (MOOV atom moved to front of file) to allow instant playback before full download completes.

### WebP Images
- **Lossy**: Quality 75–85 achieves 25–35% byte savings compared to JPEG at identical perceived SSIM/PSNR.
- **Lossless**: Preserves 100% pixel fidelity with alpha transparency, outperforming PNG Deflate by 26%.

### AVIF Images
- **AV1 Still Image**: Superior compression efficiency at low bitrates compared to WebP and JPEG. Quality 60–75 recommended.

### PDF Documents
- **Screen (72 DPI)**: Ultra-compact for email and web preview.
- **Ebook (150 DPI)**: Recommended default; sharp for screens, compact size.
- **Print (300 DPI)**: High-resolution raster downsampling for physical printing.

## 4. Privacy & Execution Model

1. **Fast Processing**: Instant media compression and format transcoding with zero upload wait times.
2. **Zero Server Uploads**: Media files, personal photos, private documents, and recordings are never transmitted to any cloud server or third-party storage.
3. **No File Size Caps**: Hardware-accelerated processing operates within browser memory limits without server timeout limits.

## 5. Programmatic API & MCP Tools

Developers and AI agents can query compression parameters, bitrates, and transcode recipes programmatically via:

### MCP Server (Model Context Protocol)
- **Compress Tools Endpoint**: \`https://xicae.dev/overview/compress/mcp\`
- **Key Tools**:
  - \`compress_calculate_optimization_target\`: Computes bitrate, scale filters, and FFmpeg command string for any platform or byte limit.
  - \`compress_calculate_image_target\`: Computes quality and dimensions for target image sizes.
  - \`compress_get_conversion_plan\`: Returns remuxability and codec conversion plans.
  - \`compress_list_presets\`: Returns the full preset catalog.
  - \`compress_pdf_downsample_plan\`: Computes Ghostscript / canvas downsampling plan.
  - \`compress_optimize_svg\`: In-worker SVG minification and sanitizer.

### Tool Catalog & Schemas
- \`GET https://xicae.dev/overview/compress/api\`
- \`GET https://api.xicae.dev/openapi.json\`
- \`GET https://api.xicae.dev/.well-known/mcp/server-card.json\`

Documentation: https://api.xicae.dev/docs
`;

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800'
    }
  });
};
