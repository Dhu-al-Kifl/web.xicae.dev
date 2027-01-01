// languages.ts - Supported language and navigation format tabs metadata

export interface LanguageItem {
  code: string;
  name: string;
}

export const SUPPORTED_LANGUAGES: LanguageItem[] = [
  { code: 'en', name: 'English' }
];

export const FORMAT_TABS = [
  { id: 'all', label: 'All' },
  { id: 'video', label: 'Video' },
  { id: 'image', label: 'Images' },
  { id: 'audio', label: 'Audio' },
  { id: 'pdf', label: 'PDF' },
  { id: 'archive', label: 'Archive' }
];
