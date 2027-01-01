/**
 * Government, Exam, Portal, and Visa Application Presets
 */

import type { PlatformPresetDef } from './platforms.ts';

export function getGovernmentPlatformPresets(): PlatformPresetDef[] {
  return [
    {
      slug: 'us-visa-photo-compressor-ds160',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 240 * 1024,
      targetWidth: 600,
      targetHeight: 600,
      platformName: 'US Department of State',
      taskLabel: 'DS-160 Visa Photo (600x600 240KB)',
      portalDescription: 'Strict 2x2 inch square format (600x600 pixels) under 240KB JPEG for US Visa applications.'
    },
    {
      slug: 'dv-lottery-photo-check-compressor',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 240 * 1024,
      targetWidth: 600,
      targetHeight: 600,
      platformName: 'DV Lottery Green Card',
      taskLabel: 'Diversity Visa Photo (240KB)',
      portalDescription: 'Format passport photos for US Diversity Visa Green Card registration complying with State Dept specs.'
    },
    {
      slug: 'canadian-visa-photo-compressor-ircc',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 4 * 1024 * 1024,
      targetWidth: 420,
      targetHeight: 540,
      platformName: 'IRCC Canada',
      taskLabel: 'Canadian Passport & Visa Photo',
      portalDescription: 'Resize to exact 35x45mm (420x540 pixels minimum) with correct head-to-chin proportions for IRCC.'
    },
    {
      slug: 'schengen-visa-photo-compressor',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 200 * 1024,
      targetWidth: 413,
      targetHeight: 531,
      platformName: 'Schengen European Consulates',
      taskLabel: '35x45mm Biometric Photo',
      portalDescription: 'ICAO-compliant 35x45mm photo at 300 DPI under 200KB for European Schengen visa portals.'
    },
    {
      slug: 'uk-visa-photo-compressor-gov-uk',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 6 * 1024 * 1024,
      targetWidth: 750,
      targetHeight: 900,
      platformName: 'UK Visas and Immigration (GOV.UK)',
      taskLabel: 'GOV.UK Passport Photo',
      portalDescription: 'Scale portrait photos to 750x900 pixels complying with UKVI digital photo validation systems.'
    },
    {
      slug: 'passport-seva-photo-compressor-india',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 200 * 1024,
      targetWidth: 413,
      targetHeight: 531,
      platformName: 'Passport Seva Kendra (India)',
      taskLabel: 'Photo (10KB to 200KB)',
      portalDescription: 'Resize Indian passport photos to 3.5x4.5cm between 10KB and 200KB for online appointment booking.'
    },
    {
      slug: 'passport-seva-signature-compressor',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 50 * 1024,
      targetWidth: 400,
      targetHeight: 200,
      platformName: 'Passport Seva Kendra (India)',
      taskLabel: 'Signature (10KB to 50KB)',
      portalDescription: 'Compress scanned signature images between 10KB and 50KB for Indian passport applications.'
    },
    {
      slug: 'upsc-photo-compressor-online',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 350 * 1024,
      targetWidth: 350,
      targetHeight: 350,
      platformName: 'UPSC Civil Services',
      taskLabel: 'Photo (20KB to 350KB)',
      portalDescription: 'Calibrate candidate photograph between 20KB and 350KB with clear white background for UPSC OTR.'
    },
    {
      slug: 'upsc-signature-compressor-online',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 350 * 1024,
      targetWidth: 350,
      targetHeight: 150,
      platformName: 'UPSC Civil Services',
      taskLabel: 'Signature (20KB to 350KB)',
      portalDescription: 'Compress scanned signature on white paper with black ink between 20KB and 350KB for UPSC.'
    },
    {
      slug: 'ssc-cgl-photo-compressor-50kb',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 50 * 1024,
      targetWidth: 350,
      targetHeight: 450,
      platformName: 'Staff Selection Commission (SSC)',
      taskLabel: 'Photo (20KB to 50KB)',
      portalDescription: 'Scale passport photo between 20KB and 50KB with exact 3.5x4.5cm dimensions for SSC CGL and CHSL.'
    },
    {
      slug: 'ssc-cgl-signature-compressor-20kb',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 20 * 1024,
      targetWidth: 400,
      targetHeight: 200,
      platformName: 'Staff Selection Commission (SSC)',
      taskLabel: 'Signature (10KB to 20KB)',
      portalDescription: 'Compress scanned signature between 10KB and 20KB with 4.0x2.0cm dimensions for SSC forms.'
    },
    {
      slug: 'nta-neet-photo-compressor-200kb',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 200 * 1024,
      targetWidth: 350,
      targetHeight: 450,
      platformName: 'National Testing Agency (NEET)',
      taskLabel: 'Postcard & Passport Photo (10KB-200KB)',
      portalDescription: 'Resize NEET UG candidate photograph between 10KB and 200KB with 80% face coverage.'
    },
    {
      slug: 'pan-card-photo-compressor-50kb',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 50 * 1024,
      targetWidth: 213,
      targetHeight: 213,
      platformName: 'NSDL / UTIITSL PAN Portal',
      taskLabel: '213x213 Photo (50KB 200 DPI)',
      portalDescription: 'Resize photo to exact 213x213 pixels at 200 DPI under 50KB for Indian PAN card applications.'
    },
    {
      slug: 'epfo-uan-cheque-compressor-500kb',
      category: 'government',
      mediaType: 'image',
      inputFormat: 'jpg',
      outputFormat: 'jpg',
      targetSizeBytes: 500 * 1024,
      targetWidth: 1200,
      targetHeight: 800,
      platformName: 'EPFO India',
      taskLabel: 'Cancelled Cheque (100KB-500KB)',
      portalDescription: 'Compress cancelled cheque or passbook scan between 100KB and 500KB for EPF claim settlements.'
    }
  ];
}
