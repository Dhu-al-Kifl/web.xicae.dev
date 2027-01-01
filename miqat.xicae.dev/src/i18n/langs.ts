export interface LanguageMeta {
  code: string;
  name: string;
  nativeName: string;
  isRtl: boolean;
  dir: 'ltr' | 'rtl';
  region: string;
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageMeta> = {
  en: { code: 'en', name: 'English', nativeName: 'English', isRtl: false, dir: 'ltr', region: 'Global' }
};

export const SUPPORTED_LANG_CODES = ['en'];

export function getLangMeta(lang?: string): LanguageMeta {
  return SUPPORTED_LANGUAGES.en;
}

export function isSupportedLang(lang: string): boolean {
  return lang === 'en';
}
