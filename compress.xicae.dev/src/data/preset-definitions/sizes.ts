/**
 * Programmatic Size Target Presets
 * Covers exact kilobyte and megabyte constraints for PDF, Images, Videos, and Audio.
 */

export interface SizePresetDef {
  slug: string;
  category: 'size-target';
  mediaType: 'pdf' | 'image' | 'video' | 'audio';
  inputFormat: string;
  outputFormat: string;
  targetSizeBytes: number;
  sizeLabel: string;
  formatLabel: string;
}

export function generateSizePresets(): SizePresetDef[] {
  const presets: SizePresetDef[] = [];

  // 1. PDF Target Sizes (KB & MB)
  const pdfSizesKb = [
    20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 250, 300, 350, 400,
    450, 500, 600, 700, 800, 900, 1000, 1500, 2000, 3000, 4000, 5000,
    8000, 10000, 15000, 20000, 25000, 30000, 50000, 100000
  ];
  for (const kb of pdfSizesKb) {
    const label = kb >= 1000 ? `${kb / 1000}MB` : `${kb}KB`;
    presets.push({
      slug: `compress-pdf-to-${label.toLowerCase()}`,
      category: 'size-target',
      mediaType: 'pdf',
      inputFormat: 'pdf',
      outputFormat: 'pdf',
      targetSizeBytes: kb * 1024,
      sizeLabel: label,
      formatLabel: 'PDF'
    });
  }

  // 2. Image Formats Target Sizes (KB)
  const imageFormats = [
    { fmt: 'jpg', label: 'JPG' },
    { fmt: 'png', label: 'PNG' },
    { fmt: 'webp', label: 'WebP' },
    { fmt: 'avif', label: 'AVIF' },
    { fmt: 'heic', label: 'HEIC' },
    { fmt: 'gif', label: 'GIF' },
    { fmt: 'bmp', label: 'BMP' },
    { fmt: 'tiff', label: 'TIFF' }
  ];
  const imageSizesKb = [
    10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90, 100,
    120, 150, 180, 200, 250, 300, 350, 400, 500, 600, 700, 800,
    1000, 1500, 2000, 3000, 4000, 5000, 8000, 10000
  ];
  for (const img of imageFormats) {
    for (const kb of imageSizesKb) {
      const label = kb >= 1000 ? `${kb / 1000}MB` : `${kb}KB`;
      presets.push({
        slug: `compress-${img.fmt}-to-${label.toLowerCase()}`,
        category: 'size-target',
        mediaType: 'image',
        inputFormat: img.fmt,
        outputFormat: img.fmt === 'heic' ? 'jpg' : img.fmt,
        targetSizeBytes: kb * 1024,
        sizeLabel: label,
        formatLabel: img.label
      });
    }
  }

  // 3. Video Formats Target Sizes (MB)
  const videoFormats = [
    { fmt: 'mp4', label: 'MP4' },
    { fmt: 'webm', label: 'WebM' },
    { fmt: 'mov', label: 'MOV' },
    { fmt: 'mkv', label: 'MKV' },
    { fmt: 'avi', label: 'AVI' },
    { fmt: 'flv', label: 'FLV' },
    { fmt: 'wmv', label: 'WMV' },
    { fmt: 'm4v', label: 'M4V' }
  ];
  const videoSizesMb = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 25, 28, 30,
    35, 40, 45, 50, 60, 70, 75, 80, 90, 100, 120, 150, 200, 250, 300, 400,
    500, 700, 1000, 2000
  ];
  for (const vid of videoFormats) {
    for (const mb of videoSizesMb) {
      const label = mb >= 1000 ? `${mb / 1000}GB` : `${mb}MB`;
      presets.push({
        slug: `compress-${vid.fmt}-to-${label.toLowerCase()}`,
        category: 'size-target',
        mediaType: 'video',
        inputFormat: vid.fmt,
        outputFormat: vid.fmt,
        targetSizeBytes: mb * 1024 * 1024,
        sizeLabel: label,
        formatLabel: vid.label
      });
    }
  }

  // 4. Audio Formats Target Sizes (KB & MB)
  const audioFormats = [
    { fmt: 'mp3', label: 'MP3' },
    { fmt: 'wav', label: 'WAV' },
    { fmt: 'aac', label: 'AAC' },
    { fmt: 'm4a', label: 'M4A' },
    { fmt: 'flac', label: 'FLAC' },
    { fmt: 'ogg', label: 'OGG' },
    { fmt: 'opus', label: 'OPUS' }
  ];
  const audioSizesKb = [
    500, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000,
    12000, 15000, 16000, 20000, 25000, 30000, 50000, 100000
  ];
  for (const aud of audioFormats) {
    for (const kb of audioSizesKb) {
      const label = kb >= 1000 ? `${kb / 1000}MB` : `${kb}KB`;
      presets.push({
        slug: `compress-${aud.fmt}-to-${label.toLowerCase()}`,
        category: 'size-target',
        mediaType: 'audio',
        inputFormat: aud.fmt,
        outputFormat: aud.fmt,
        targetSizeBytes: kb * 1024,
        sizeLabel: label,
        formatLabel: aud.label
      });
    }
  }

  // 5. Generic High-Intent Presets
  const genericPresets = [
    { slug: 'compress-video-to-10mb', type: 'video', fmt: 'mp4', size: 10 * 1024 * 1024, label: '10MB', name: 'Video' },
    { slug: 'compress-video-to-25mb', type: 'video', fmt: 'mp4', size: 25 * 1024 * 1024, label: '25MB', name: 'Video' },
    { slug: 'compress-video-to-50mb', type: 'video', fmt: 'mp4', size: 50 * 1024 * 1024, label: '50MB', name: 'Video' },
    { slug: 'compress-video-to-100mb', type: 'video', fmt: 'mp4', size: 100 * 1024 * 1024, label: '100MB', name: 'Video' },
    { slug: 'compress-video-to-1gb', type: 'video', fmt: 'mp4', size: 1024 * 1024 * 1024, label: '1GB', name: 'Video' },
    { slug: 'compress-image-to-20kb', type: 'image', fmt: 'jpg', size: 20 * 1024, label: '20KB', name: 'Image' },
    { slug: 'compress-image-to-50kb', type: 'image', fmt: 'jpg', size: 50 * 1024, label: '50KB', name: 'Image' },
    { slug: 'compress-image-to-100kb', type: 'image', fmt: 'jpg', size: 100 * 1024, label: '100KB', name: 'Image' },
    { slug: 'compress-image-to-200kb', type: 'image', fmt: 'jpg', size: 200 * 1024, label: '200KB', name: 'Image' },
    { slug: 'compress-photo-to-50kb', type: 'image', fmt: 'jpg', size: 50 * 1024, label: '50KB', name: 'Photo' },
    { slug: 'compress-photo-to-100kb', type: 'image', fmt: 'jpg', size: 100 * 1024, label: '100KB', name: 'Photo' },
    { slug: 'compress-photo-to-200kb', type: 'image', fmt: 'jpg', size: 200 * 1024, label: '200KB', name: 'Photo' }
  ] as const;

  for (const g of genericPresets) {
    presets.push({
      slug: g.slug,
      category: 'size-target',
      mediaType: g.type,
      inputFormat: g.fmt,
      outputFormat: g.fmt,
      targetSizeBytes: g.size,
      sizeLabel: g.label,
      formatLabel: g.name
    });
  }

  return presets;
}
