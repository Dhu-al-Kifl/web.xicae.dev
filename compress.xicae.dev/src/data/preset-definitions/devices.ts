/**
 * Device, Camera, Drone, Screen Recorder & Resolution Presets
 * Real-world capture equipment workflows and dimension transcoders.
 */

export interface DevicePresetDef {
  slug: string;
  category: 'device' | 'resolution';
  mediaType: 'video' | 'image' | 'audio';
  inputFormat: string;
  outputFormat: string;
  targetWidth: number | null;
  targetHeight: number | null;
  aspectRatio: string | null;
  fps: number | null;
  audioBitrate: number | null;
  deviceName: string;
  workflowTitle: string;
  workflowSummary: string;
}

export function generateDevicePresets(): DevicePresetDef[] {
  const presets: DevicePresetDef[] = [
    // 1. iPhone Camera Presets
    {
      slug: 'iphone-4k-prores-mov-to-mp4',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mov',
      outputFormat: 'mp4',
      targetWidth: 3840,
      targetHeight: 2160,
      aspectRatio: '16:9',
      fps: 60,
      audioBitrate: 320,
      deviceName: 'Apple iPhone (Pro / Pro Max)',
      workflowTitle: '4K ProRes MOV to Web-Ready MP4',
      workflowSummary: 'Transcode massive Apple ProRes QuickTime files into compressed, high-bitrate H.264/H.265 MP4.'
    },
    {
      slug: 'iphone-cinematic-mode-video-compressor',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mov',
      outputFormat: 'mp4',
      targetWidth: 1920,
      targetHeight: 1080,
      aspectRatio: '16:9',
      fps: 24,
      audioBitrate: 256,
      deviceName: 'Apple iPhone',
      workflowTitle: 'Cinematic 24fps Depth Video Compressor',
      workflowSummary: 'Compress shallow depth-of-field 4K and 1080p 24fps iPhone footage for instant messaging and social feeds.'
    },
    {
      slug: 'iphone-heic-photo-to-jpg-compressor',
      category: 'device',
      mediaType: 'image',
      inputFormat: 'heic',
      outputFormat: 'jpg',
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: null,
      deviceName: 'Apple iPhone',
      workflowTitle: 'High Efficiency HEIC to Universal JPG',
      workflowSummary: 'Batch decode iOS High Efficiency HEIC photos to web-compatible JPEG while preserving EXIF and color profiles.'
    },
    {
      slug: 'iphone-proraw-photo-to-webp-compressor',
      category: 'device',
      mediaType: 'image',
      inputFormat: 'heic',
      outputFormat: 'webp',
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: null,
      deviceName: 'Apple iPhone 16 / 15 Pro',
      workflowTitle: '48MP ProRAW to Lightweight WebP',
      workflowSummary: 'Compress heavy 75MB 48MP iPhone captures down to 2MB lossless WebP images.'
    },

    // 2. Action Cameras & Drones
    {
      slug: 'gopro-5k-video-compressor-1080p',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1920,
      targetHeight: 1080,
      aspectRatio: '16:9',
      fps: 60,
      audioBitrate: 256,
      deviceName: 'GoPro Hero',
      workflowTitle: '5.3K / 4K Action Footage to 1080p 60fps',
      workflowSummary: 'Downscale heavy 100Mbps GoPro action camera MP4 files for fast YouTube and web playback.'
    },
    {
      slug: 'dji-drone-4k-dlog-to-mp4-compressor',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 3840,
      targetHeight: 2160,
      aspectRatio: '16:9',
      fps: 30,
      audioBitrate: 320,
      deviceName: 'DJI Drone (Mini / Mavic / Air)',
      workflowTitle: 'DJI 4K Drone Video Compressor',
      workflowSummary: 'Compress high-bitrate aerial footage from DJI drones without introducing banding or compression artifacts.'
    },

    // 3. Screen Recorders & Meetings
    {
      slug: 'obs-studio-mkv-to-mp4-compressor',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mkv',
      outputFormat: 'mp4',
      targetWidth: 1920,
      targetHeight: 1080,
      aspectRatio: '16:9',
      fps: 60,
      audioBitrate: 192,
      deviceName: 'OBS Studio',
      workflowTitle: 'OBS Studio MKV to Streaming MP4',
      workflowSummary: 'Convert fail-safe MKV game recordings into lightweight, editable MP4 files with crisp audio.'
    },
    {
      slug: 'zoom-cloud-recording-compressor-mp4',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1280,
      targetHeight: 720,
      aspectRatio: '16:9',
      fps: 25,
      audioBitrate: 128,
      deviceName: 'Zoom Meetings',
      workflowTitle: 'Zoom Webinar & Meeting Recording Compressor',
      workflowSummary: 'Shrink multi-hour Zoom video meetings down to lightweight MP4 files suitable for email and LMS archives.'
    },
    {
      slug: 'quicktime-screen-recording-compressor',
      category: 'device',
      mediaType: 'video',
      inputFormat: 'mov',
      outputFormat: 'mp4',
      targetWidth: 1920,
      targetHeight: 1080,
      aspectRatio: '16:9',
      fps: 30,
      audioBitrate: 160,
      deviceName: 'Apple QuickTime Player',
      workflowTitle: 'Mac Screen Recording MOV to MP4',
      workflowSummary: 'Compress uncompressed macOS desktop screen captures into compact MP4 videos for Slack and GitHub bug reports.'
    },

    // 4. Resolution Encoders
    {
      slug: '4k-to-1080p-video-downscaler',
      category: 'resolution',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1920,
      targetHeight: 1080,
      aspectRatio: '16:9',
      fps: null,
      audioBitrate: null,
      deviceName: 'Resolution Scaler',
      workflowTitle: '4K Ultra HD to 1080p Full HD',
      workflowSummary: 'Downscale 3840x2160 video to 1920x1080 Full HD using bilinear and lanczos filtering for 75% size savings.'
    },
    {
      slug: '1080p-to-720p-video-downscaler',
      category: 'resolution',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1280,
      targetHeight: 720,
      aspectRatio: '16:9',
      fps: null,
      audioBitrate: null,
      deviceName: 'Resolution Scaler',
      workflowTitle: '1080p Full HD to 720p HD',
      workflowSummary: 'Reduce 1080p videos to 1280x720 HD for rapid bufferless streaming across 4G and mobile networks.'
    },
    {
      slug: '720p-to-480p-video-downscaler',
      category: 'resolution',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 854,
      targetHeight: 480,
      aspectRatio: '16:9',
      fps: null,
      audioBitrate: null,
      deviceName: 'Resolution Scaler',
      workflowTitle: '720p HD to 480p Standard Definition',
      workflowSummary: 'Compress video to 854x480 SD for low-bandwidth cellular users and embedded web widgets.'
    },

    // 5. Aspect Ratio & Vertical Social Croppers
    {
      slug: '16-9-to-9-16-vertical-video-converter',
      category: 'resolution',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1080,
      targetHeight: 1920,
      aspectRatio: '9:16',
      fps: null,
      audioBitrate: null,
      deviceName: 'Aspect Scaler',
      workflowTitle: '16:9 Landscape to 9:16 Vertical Video',
      workflowSummary: 'Center-crop or blur-pad landscape 16:9 footage into 9:16 portrait video for TikTok, Shorts, and Reels.'
    },
    {
      slug: '16-9-to-1-1-square-video-converter',
      category: 'resolution',
      mediaType: 'video',
      inputFormat: 'mp4',
      outputFormat: 'mp4',
      targetWidth: 1080,
      targetHeight: 1080,
      aspectRatio: '1:1',
      fps: null,
      audioBitrate: null,
      deviceName: 'Aspect Scaler',
      workflowTitle: '16:9 Widescreen to 1:1 Square Video',
      workflowSummary: 'Convert widescreen video to 1:1 1080x1080 square for Instagram feed posts and LinkedIn carousels.'
    },

    // 6. Audio Bitrate Optimization
    {
      slug: '320kbps-to-128kbps-mp3-compressor',
      category: 'resolution',
      mediaType: 'audio',
      inputFormat: 'mp3',
      outputFormat: 'mp3',
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: 128,
      deviceName: 'Audio Bitrate Engine',
      workflowTitle: '320kbps to 128kbps MP3 Audio Compressor',
      workflowSummary: 'Re-encode studio 320kbps audio to standard 128kbps MP3 for 60% file reduction with zero perceptual voice loss.'
    },
    {
      slug: '320kbps-to-192kbps-mp3-compressor',
      category: 'resolution',
      mediaType: 'audio',
      inputFormat: 'mp3',
      outputFormat: 'mp3',
      targetWidth: null,
      targetHeight: null,
      aspectRatio: null,
      fps: null,
      audioBitrate: 192,
      deviceName: 'Audio Bitrate Engine',
      workflowTitle: '320kbps to 192kbps High-Fidelity MP3',
      workflowSummary: 'Balance audiophile fidelity with storage constraints by downsampling to 192kbps VBR MP3.'
    }
  ];

  return presets;
}
