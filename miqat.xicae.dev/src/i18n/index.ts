import seoDictionary from '../data/seo-dictionary.json';
import { SUPPORTED_LANGUAGES, getLangMeta, isSupportedLang, type LanguageMeta } from './langs';

export interface SeoLanguageData {
  langCode: string;
  isRtl: boolean;
  prayers: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  titleTemplate: string;
  descTemplate: string;
  heading: string;
  subheading: string;
  aboutHeading: string;
  faqHeading: string;
  otherCitiesHeading: string;
  communityText: string;
  faqs: Array<{ q: string; a: string }>;
}

export { SUPPORTED_LANGUAGES, getLangMeta, isSupportedLang, type LanguageMeta };

export function getDictionary(lang: string): SeoLanguageData {
  const dict = (seoDictionary as Record<string, SeoLanguageData>)[lang];
  if (dict) return dict;
  return (seoDictionary as Record<string, SeoLanguageData>)['en'];
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return vars[key] !== undefined ? String(vars[key]) : match;
  });
}

export function getLocalizedCityName(city: { name: string; names?: Record<string, string> }, lang: string): string {
  if (city.names && city.names[lang]) {
    return city.names[lang];
  }
  return city.name;
}

export function getLocalizedCountryName(city: { country: string; countries?: Record<string, string> }, lang: string): string {
  if (city.countries && city.countries[lang]) {
    return city.countries[lang];
  }
  return city.country;
}

export function getPrayerNames(lang: string) {
  const dict = getDictionary(lang);
  return dict.prayers;
}
