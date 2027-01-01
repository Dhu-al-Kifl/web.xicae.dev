export interface ConversionPair {
  slug: string;
  from: string;
  to: string;
  category: 'video' | 'image' | 'audio';
  title: string;
  h1: string;
  description: string;
  benefits: string[];
  howToSteps: { name: string; text: string }[];
  faqs: { q: string; a: string }[];
}

export interface PlatformPreset {
  slug: string;
  name: string;
  platform: string;
  limitMb: number;
  format: string;
  title: string;
  h1: string;
  description: string;
  benefits: string[];
  faqs: { q: string; a: string }[];
}

export interface FormatCompression {
  format: string;
  name: string;
  category: 'video' | 'image' | 'audio';
  engine: string;
  title: string;
  h1: string;
  description: string;
  tips: string[];
  faqs: { q: string; a: string }[];
}

const rawConversions: [string, string, 'video' | 'image' | 'audio', string][] = [
  ['mov', 'mp4', 'video', 'Convert Apple QuickTime MOV recordings to universally compatible H.264 MP4 with hardware acceleration.'],
  ['mkv', 'mp4', 'video', 'Transcode Matroska MKV files to web-compatible MP4 without losing audio channels or subtitles.'],
  ['webm', 'mp4', 'video', 'Convert browser WebM screen recordings to standard MP4 for direct editing and sharing.'],
  ['mp4', 'gif', 'video', 'Transform video clips into lightweight, animated GIFs with adaptive color palette dithering.'],
  ['mp4', 'webm', 'video', 'Convert H.264 MP4 to open WebM format optimized for web streaming.'],
  ['avi', 'mp4', 'video', 'Modernize legacy AVI video files into compact, high-efficiency MP4 videos.'],
  ['flv', 'mp4', 'video', 'Extract and convert legacy Flash FLV video to modern H.264 MP4.'],
  ['m4v', 'mp4', 'video', 'Losslessly remux iTunes and Apple M4V containers into standard MP4.'],
  ['wmv', 'mp4', 'video', 'Transcode Windows Media Video (WMV) to universally playable MP4.'],
  ['ts', 'mp4', 'video', 'Convert broadcast MPEG Transport Stream (.ts) captures into clean MP4 files.'],
  ['mov', 'webm', 'video', 'Convert QuickTime MOV directly to WebM format for modern web embedding.'],
  ['webm', 'gif', 'video', 'Convert WebM clips directly into animated GIFs quickly and easily.'],
  ['heic', 'jpg', 'image', 'Convert iPhone Apple HEIC photos to standard JPEG instantly with high efficiency.'],
  ['heic', 'png', 'image', 'Convert Apple HEIC photos into lossless PNG images preserving transparency and sharpness.'],
  ['webp', 'png', 'image', 'Extract full uncompressed lossless PNG graphics from modern WebP files.'],
  ['png', 'webp', 'image', 'Shrink PNG files by up to 80% by converting to Google WebP format with OxiPNG pre-optimization.'],
  ['jpg', 'webp', 'image', 'Modernize JPEG photographs to WebP for faster web page load speeds.'],
  ['png', 'jpg', 'image', 'Convert transparent or heavy PNG illustrations into ultra-compact MozJPEG images.'],
  ['jpg', 'png', 'image', 'Convert JPEG photos into PNG format with full raster color fidelity.'],
  ['avif', 'png', 'image', 'Decode next-generation AVIF images into standard PNG files for legacy image editors.'],
  ['avif', 'jpg', 'image', 'Convert AVIF images into universally supported JPEG files.'],
  ['png', 'avif', 'image', 'Compress PNG images with state-of-the-art AV1 image format (AVIF) for maximum storage savings.'],
  ['jpg', 'avif', 'image', 'Convert JPEG photos to modern AVIF with superior compression at low bitrates.'],
  ['webp', 'jpg', 'image', 'Convert WebP images to standard JPEG for legacy software and social media compatibility.'],
  ['heic', 'webp', 'image', 'Convert iPhone HEIC photos directly to next-gen WebP format for fast web delivery.'],
  ['mp4', 'mp3', 'audio', 'Extract high-fidelity MP3 audio tracks directly from MP4 video files in your browser.'],
  ['wav', 'mp3', 'audio', 'Compress uncompressed studio WAV audio into high-bitrate 320kbps MP3 audio.'],
  ['flac', 'mp3', 'audio', 'Convert audiophile lossless FLAC audio files to universally compatible MP3.'],
  ['m4a', 'mp3', 'audio', 'Convert Apple Voice Memos and iTunes M4A audio into universal MP3 format.'],
  ['webm', 'mp3', 'audio', 'Extract voice audio tracks from WebM browser recordings into MP3.'],
  ['ogg', 'mp3', 'audio', 'Convert Ogg Vorbis audio tracks into universal MP3.'],
  ['mov', 'mp3', 'audio', 'Extract audio tracks from iPhone MOV video recordings to MP3.'],
  ['wav', 'aac', 'audio', 'Encode high-quality studio WAV audio to efficient AAC format.'],
  ['mp3', 'wav', 'audio', 'Decode MP3 files into uncompressed 16-bit PCM WAV audio for digital audio workstations.'],
  ['mp4', 'mov', 'video', 'Convert MP4 to Apple QuickTime MOV format with full profile compatibility.'],
  ['mp4', 'mkv', 'video', 'Wrap MP4 videos into versatile Matroska MKV containers preserving multi-track streams.'],
  ['mp4', 'avi', 'video', 'Transcode MP4 videos to classic AVI format for legacy players and hardware systems.'],
  ['png', 'bmp', 'image', 'Convert PNG graphics to uncompressed 24-bit Windows Bitmap (BMP) raster files.'],
  ['jpg', 'bmp', 'image', 'Convert JPEG photos to uncompressed 24-bit Windows Bitmap (BMP) format.'],
  ['bmp', 'png', 'image', 'Compress heavy Windows BMP bitmap images to lightweight lossless PNG.'],
  ['bmp', 'jpg', 'image', 'Convert uncompressed BMP bitmaps to compact MozJPEG photographs.'],
  ['mp3', 'flac', 'audio', 'Convert MP3 audio tracks to lossless FLAC container with clean PCM headers.'],
  ['wav', 'flac', 'audio', 'Compress uncompressed WAV audio into lossless FLAC with up to 50% byte savings.'],
  ['mp3', 'ogg', 'audio', 'Convert MP3 audio to open-source Ogg Vorbis audio for web and gaming engines.'],
  ['aac', 'mp3', 'audio', 'Transcode AAC audio streams to universally compatible MP3.'],
  ['mp4', 'flv', 'video', 'Convert modern MP4 videos into classic Flash Video (FLV) format with H.264 video.'],
  ['mp4', 'ts', 'video', 'Mux MP4 videos into MPEG-2 Transport Stream (.ts) for broadcasting and HLS streams.'],
  ['mp4', 'wmv', 'video', 'Transcode MP4 video into Windows Media Video (.wmv) for native Windows playback.'],
  ['aiff', 'mp3', 'audio', 'Convert uncompressed Apple AIFF audio recordings to high-bitrate universal MP3.'],
  ['mp3', 'aiff', 'audio', 'Decode MP3 audio into uncompressed Apple AIFF audio format with high precision.'],
  ['wav', 'aiff', 'audio', 'Convert uncompressed WAV audio into Apple Audio Interchange File Format (AIFF).'],
  ['flac', 'wav', 'audio', 'Decode lossless FLAC audio into uncompressed 16-bit PCM WAV for audio production.'],
  ['png', 'ico', 'image', 'Convert PNG graphics into a multi-resolution Windows ICO favicon directly online.'],
  ['jpg', 'ico', 'image', 'Convert JPEG photos into a 32-bit Windows ICO icon or website favicon.'],
  ['ico', 'png', 'image', 'Extract crisp transparent PNG graphics from Windows ICO favicon files.']
];

export const CONVERSION_PAIRS: ConversionPair[] = rawConversions.map(([from, to, category, blurb]) => {
  const fU = from.toUpperCase();
  const tU = to.toUpperCase();
  const slug = `${from}-to-${to}`;
  return {
    slug,
    from,
    to,
    category,
    title: `${fU} to ${tU} Converter — Fast Online (${fU} ➔ ${tU})`,
    h1: `Convert ${fU} to ${tU} Online`,
    description: `${blurb} Fast processing with high visual fidelity and precise quality control.`,
    benefits: [
      `Direct Processing: Convert ${fU} to ${tU} smoothly in modern browsers.`,
      `Flexible File Sizing: Handled efficiently using modern browser processing pipelines.`,
      `High-Speed Acceleration: Uses hardware-accelerated encoders for fast ${tU} processing.`,
      `Clean Output: High quality conversions with no watermarks and no registration required.`
    ],
    howToSteps: [
      { name: `Select ${fU} File`, text: `Drag and drop your ${fU} file into the universal media zone or browse your device.` },
      { name: `Configure Settings`, text: `Adjust output quality (CRF), target file size, or resolution if desired.` },
      { name: `Download ${tU}`, text: `Click Start Compression and download your converted ${tU} file instantly.` }
    ],
    faqs: [
      { q: `How are files converted?`, a: `Conversions are performed directly in your browser using modern high-performance encoders. For details on how we handle user data, please review the Xicae Privacy Policy.` },
      { q: `Do I need to install any software?`, a: `No installation or browser extensions required. It runs purely on modern web standards inside Chrome, Edge, Safari, and Firefox.` },
      { q: `Will converting to ${tU} reduce quality?`, a: `Our converter uses advanced codecs with customizable CRF (Constant Rate Factor) settings so you can achieve visually lossless results.` }
    ]
  };
});

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    slug: 'discord-video-compressor',
    name: 'Discord Video Compressor',
    platform: 'Discord',
    limitMb: 25,
    format: 'mp4',
    title: 'Discord Video Compressor — Compress to 25MB Limit Online',
    h1: 'Discord Video Compressor (25MB Limit)',
    description: 'Compress videos to under 25MB for Discord uploads without Nitro. Fast local processing.',
    benefits: ['Under 25MB File Size for Discord upload', 'Calculates precise 2-pass bitrate automatically', 'Fast H.264 MP4 container compatible with Discord mobile and desktop', 'Fast and lightweight processing for quick sharing'],
    faqs: [
      { q: 'What is Discord file upload limit?', a: 'Standard Discord users can upload files up to 25MB. Nitro Basic allows 50MB, and Nitro allows 500MB.' },
      { q: 'How does it compress video to exactly 25MB?', a: 'Our engine calculates the exact video bitrate from your video duration: bitrate = (25MB * 8) / duration - audioBitrate.' }
    ]
  },
  {
    slug: 'email-video-compressor',
    name: 'Email Video Compressor',
    platform: 'Email',
    limitMb: 10,
    format: 'mp4',
    title: 'Email Video Compressor — Shrink Videos Under 10MB',
    h1: 'Email Video Compressor (10MB Limit)',
    description: 'Compress large videos to attach cleanly to Gmail, Outlook, and Apple Mail without bouncing.',
    benefits: ['Fits Gmail and Outlook attachment thresholds', 'Maintains crystal-clear audio and balanced video clarity', 'Universal MP4 compatibility on iPhone, Android, and PC', 'Instant processing with zero wait times'],
    faqs: [
      { q: 'What is the max attachment size for email?', a: 'Gmail and Yahoo allow up to 25MB, while Outlook and Exchange servers often enforce strict 10MB limits.' }
    ]
  },
  {
    slug: 'whatsapp-video-compressor',
    name: 'WhatsApp Video Compressor',
    platform: 'WhatsApp',
    limitMb: 16,
    format: 'mp4',
    title: 'WhatsApp Video Compressor — Fit 16MB Video Limit',
    h1: 'WhatsApp Video Compressor (16MB Limit)',
    description: 'Downscale and compress MP4 videos to fit WhatsApp 16MB media sending limit for chats and status.',
    benefits: ['Fits WhatsApp 16MB file sending ceiling', 'Optimizes H.264 profile for instant mobile streaming', 'Cuts file size while preserving high resolution', 'Safe for personal and confidential videos'],
    faqs: [
      { q: 'Why does WhatsApp compress my videos?', a: 'WhatsApp limits direct video sharing to 16MB and aggressively recompresses larger clips. Using our pre-compressor ensures maximum quality.' }
    ]
  },
  {
    slug: 'twitter-video-compressor',
    name: 'Twitter / X Video Compressor',
    platform: 'Twitter / X',
    limitMb: 50,
    format: 'mp4',
    title: 'Twitter Video Compressor — Optimize Videos for X / Twitter',
    h1: 'Twitter / X Video Compressor',
    description: 'Optimize and compress video clips for Twitter/X with fast-start headers for instant feed autoplay.',
    benefits: ['Enforces MOOV fast-start atom for immediate autoplay in feeds', 'Supports 1080p, 720p, and vertical 9:16 aspect ratios', 'Avoids Twitter re-encoding artifacts and blockiness', 'Optimized video bitrate and profile'],
    faqs: [
      { q: 'What video format does Twitter prefer?', a: 'Twitter prefers MP4 with H.264 video codec and AAC audio at 30 or 60 fps with fast-start headers.' }
    ]
  }
];

export const FORMAT_COMPRESSIONS: FormatCompression[] = [
  { format: 'mp4', name: 'MP4 Video', category: 'video', engine: 'Video Compression Engine', title: 'MP4 Video Compression — Compress', h1: 'MP4 Video Compression', description: 'Compress MP4 video files with CRF quality tuning, resolution downscaling, and multi-threaded processing.', tips: ['Use CRF 23 for optimal visual quality', 'Downscale 4K to 1080p to cut file size by 70%', 'Select 2-pass target size for strict file limits'], faqs: [{ q: 'Will MP4 compression reduce quality?', a: 'Modern H.264 encoding removes redundant spatial and temporal data without noticeable quality degradation at CRF 20-23.' }] },
  { format: 'png', name: 'PNG Image', category: 'image', engine: 'Lossless Image Optimizer', title: 'PNG Image Compression — Compress', h1: 'PNG Image Compression', description: 'Optimize PNG image sizes using Deflate stream optimization and color palette indexing.', tips: ['Lossless optimization preserves pixel perfection', 'Great for logos, UI screenshots, and diagrams', 'Removes ancillary chunks and optimizes Deflate streams'], faqs: [{ q: 'Is PNG compression lossless?', a: 'Yes, advanced entropy modeling and filter heuristics reduce byte size without altering pixels.' }] },
  { format: 'jpeg', name: 'JPEG Image', category: 'image', engine: 'Photo Compression Engine', title: 'JPEG Image Compression — Compress', h1: 'JPEG Image Compression', description: 'Compress JPEG and JPG photographs with quality adjustment and metadata stripping.', tips: ['Quality 80 offers an ideal balance of clarity and size', 'Trellis quantization optimizes high-frequency details', 'Strip EXIF metadata for additional size savings'], faqs: [{ q: 'How does modern JPEG compression work?', a: 'Modern algorithms analyze frequency coefficients to eliminate unnoticeable data, achieving superior compression over standard encoders.' }] },
  { format: 'webp', name: 'WebP Image', category: 'image', engine: 'WebP Image Engine', title: 'WebP Image Compression — Compress', h1: 'WebP Image Compression', description: 'WebP image compression with full transparency support and lossless/lossy options.', tips: ['WebP is 25-35% smaller than comparable JPEGs', 'Supports both 8-bit alpha transparency and animation', 'Ideal for Core Web Vitals (LCP) optimization'], faqs: [{ q: 'Do all browsers support WebP?', a: 'Yes, virtually all modern web browsers including Chrome, Safari, Edge, and Firefox support WebP.' }] },
  { format: 'heic', name: 'Apple HEIC', category: 'image', engine: 'HEIC Image Decoder', title: 'HEIC Image Compression — Compress', h1: 'HEIC Image Compression', description: 'Open, compress, and convert Apple iPhone HEIC and HEIF photos.', tips: ['Convert to WebP or JPEG for universal compatibility', 'Strip GPS location metadata', 'Batch convert multiple HEIC photos at once'], faqs: [{ q: 'Why is HEIC difficult to open on PC?', a: 'HEIC is Apple proprietary container for HEVC images. Our media decoder unlocks HEIC anywhere.' }] },
  { format: 'bmp', name: 'Windows BMP', category: 'image', engine: 'Canvas Graphics Engine', title: 'BMP Image Compression — Compress', h1: 'BMP Image Compression', description: 'Compress and optimize Windows BMP raster images or convert to modern formats.', tips: ['Convert to WebP to reduce size by up to 90%', 'Strip color table padding', 'Convert to PNG for lossless preservation'], faqs: [{ q: 'Why are BMP files so large?', a: 'BMP stores raw uncompressed pixel scanlines without compression. Converting to WebP or PNG shrinks file size drastically.' }] },
  { format: 'mkv', name: 'MKV Video', category: 'video', engine: 'Video Compression Engine', title: 'MKV Video Compression — Compress', h1: 'MKV Video Compression', description: 'Compress Matroska MKV videos while preserving multi-channel audio tracks.', tips: ['Use CRF 23 for optimal visual quality', 'Downscale 4K to 1080p to reduce file size', 'Select 2-pass target size for strict limits'], faqs: [{ q: 'Can I compress MKV without losing audio tracks?', a: 'Yes, our media engine preserves all audio streams and subtitles.' }] },
  { format: 'mov', name: 'Apple MOV', category: 'video', engine: 'Video Compression Engine', title: 'MOV Video Compression — Compress', h1: 'MOV Video Compression', description: 'Compress high-bitrate Apple QuickTime MOV recordings with hardware acceleration.', tips: ['Convert ProRes or iPhone MOV to H.264 MP4 or MOV', 'Apply MOOV fast-start for instant web streaming', 'Downscale 4K to 1080p for 70% reduction'], faqs: [{ q: 'Why are iPhone MOV files so large?', a: 'iPhones record in high-bitrate ProRes or H.264 streams. Compressing with CRF 23 achieves dramatic file reduction.' }] },
  { format: 'mp3', name: 'MP3 Audio', category: 'audio', engine: 'Web Audio Engine', title: 'MP3 Audio Compression — Compress', h1: 'MP3 Audio Compression', description: 'Compress MP3 audio files to 128kbps, 192kbps, or mono downmix.', tips: ['Use 128kbps for crystal-clear music listening', 'Downmix stereo to mono for 50% savings on speech', 'Trim silence at start and end'], faqs: [{ q: 'Will MP3 compression alter sound clarity?', a: 'At 128kbps-192kbps, psychoacoustic encoding preserves audio dynamics transparently.' }] },
  { format: 'wav', name: 'WAV Audio', category: 'audio', engine: 'Audio PCM Engine', title: 'WAV Audio Compression — Compress', h1: 'WAV Audio Compression', description: 'Compress studio WAV recordings to modern web audio or compact lossless formats.', tips: ['Convert to FLAC for lossless compression', 'Convert to 320k MP3 for universal sharing', 'Normalize peaks to avoid digital distortion'], faqs: [{ q: 'Why are WAV files massive?', a: 'WAV stores uncompressed 16-bit or 24-bit PCM audio samples. Compressing saves up to 90% of file size.' }] },
  { format: 'flac', name: 'FLAC Audio', category: 'audio', engine: 'Audio Compression Engine', title: 'FLAC Audio Compression — Compress', h1: 'FLAC Audio Compression', description: 'Compress or convert audiophile FLAC audio streams into compact web audio formats.', tips: ['Convert to AAC or MP3 for mobile devices', 'Preserve original audio dynamic range', 'Normalize volume without clipping'], faqs: [{ q: 'Is FLAC audio lossless?', a: 'Yes, FLAC bit-perfectly preserves every nuance of studio master recordings.' }] },
  { format: 'ico', name: 'ICO Favicon', category: 'image', engine: 'Icon Generator Engine', title: 'ICO Icon Compression — Compress', h1: 'ICO Icon Compression', description: 'Compress and optimize Windows ICO favicons and application icons.', tips: ['Use 32-bit PNG compression inside ICO container', 'Standardize to 32x32 or 48x48 for optimal website speed', 'Preserve full alpha channel transparency'], faqs: [{ q: 'What is the modern ICO standard?', a: 'Modern browsers and operating systems use PNG-compressed frames inside the .ico container for minimal byte size.' }] }
];
