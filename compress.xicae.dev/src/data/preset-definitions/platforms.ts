/**
 * Platform and Portal Master Combiner
 */

import { getSocialPlatformPresets } from './platforms-social.ts';
import { getGovernmentPlatformPresets } from './platforms-government.ts';

export interface PlatformPresetDef {
  slug: string;
  category: 'platform' | 'government';
  mediaType: 'video' | 'image' | 'pdf' | 'audio';
  inputFormat: string;
  outputFormat: string;
  targetSizeBytes: number | null;
  targetWidth: number | null;
  targetHeight: number | null;
  platformName: string;
  taskLabel: string;
  portalDescription: string;
}

export function generatePlatformPresets(): PlatformPresetDef[] {
  return [
    ...getSocialPlatformPresets(),
    ...getGovernmentPlatformPresets()
  ];
}
