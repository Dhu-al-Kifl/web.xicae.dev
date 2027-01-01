import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="mesh1" cx="30%" cy="20%" r="60%">
      <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.25"/>
      <stop offset="50%" stop-color="#be123c" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#0e0407" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mesh2" cx="80%" cy="80%" r="55%">
      <stop offset="0%" stop-color="#e06d53" stop-opacity="0.22"/>
      <stop offset="50%" stop-color="#9f1239" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#0e0407" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e06d53"/>
      <stop offset="50%" stop-color="#f43f5e"/>
      <stop offset="100%" stop-color="#be123c"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="#0e0407"/>
  <rect width="1200" height="630" fill="url(#mesh1)"/>
  <rect width="1200" height="630" fill="url(#mesh2)"/>

  <!-- Border Card Shell -->
  <rect x="40" y="40" width="1120" height="550" rx="36" fill="#13050b" fill-opacity="0.75" stroke="#f43f5e" stroke-opacity="0.25" stroke-width="2"/>

  <!-- Brand Squircle Icon -->
  <g transform="translate(100, 110)">
    <rect width="90" height="90" rx="28" fill="url(#brandGrad)"/>
    <path d="M26 36L45 17M45 17L64 36M45 17V63M64 54L45 73M45 73L26 54M45 73V27" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Brand Name & Badges -->
  <text x="215" y="152" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" fill="#ffffff" letter-spacing="-0.5">
    compress.xicae.dev
  </text>
  <rect x="215" y="168" width="190" height="28" rx="14" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e" stroke-opacity="0.4" stroke-width="1.2"/>
  <text x="230" y="187" font-family="monospace" font-size="12" font-weight="700" fill="#fecdd3" letter-spacing="1">
    HIGH EFFICIENCY ENGINE
  </text>

  <!-- Main Headline -->
  <text x="100" y="295" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="900" fill="#ffffff" letter-spacing="-1.5">
    Universal Media Compression Studio
  </text>

  <!-- Subheadline -->
  <text x="100" y="355" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="400" fill="#fda4af" fill-opacity="0.9">
    Fast, efficient video, image, audio, and PDF compression.
  </text>
  <text x="100" y="392" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="400" fill="#f43f5e" fill-opacity="0.8">
    High efficiency media processing pipeline.
  </text>

  <!-- Supported Formats Pill Bar -->
  <g transform="translate(100, 460)">
    <rect x="0" y="0" width="120" height="42" rx="21" fill="#ffffff" fill-opacity="0.05" stroke="#f43f5e" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="60" y="26" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#ffffff">VIDEO</text>

    <rect x="135" y="0" width="120" height="42" rx="21" fill="#ffffff" fill-opacity="0.05" stroke="#f43f5e" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="195" y="26" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#ffffff">IMAGE</text>

    <rect x="270" y="0" width="120" height="42" rx="21" fill="#ffffff" fill-opacity="0.05" stroke="#f43f5e" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="330" y="26" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#ffffff">AUDIO</text>

    <rect x="405" y="0" width="120" height="42" rx="21" fill="#ffffff" fill-opacity="0.05" stroke="#f43f5e" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="465" y="26" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#ffffff">PDF</text>

    <rect x="540" y="0" width="150" height="42" rx="21" fill="#ffffff" fill-opacity="0.05" stroke="#f43f5e" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="615" y="26" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#ffffff">BATCH ZIP</text>
  </g>
</svg>
`;

async function run() {
  const outputPath = path.resolve('public/og-card.png');
  await sharp(Buffer.from(svg))
    .png({ quality: 95, compressionLevel: 8 })
    .toFile(outputPath);
  console.log('Successfully generated public/og-card.png');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
