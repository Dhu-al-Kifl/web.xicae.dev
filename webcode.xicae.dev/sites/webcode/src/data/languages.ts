/**
 * Supported Languages Module
 * Exports definitions and lookup utilities for all runtimes.
 * Strictly < 100 lines.
 */
import { ALL_LANGUAGES } from './languagesList';

export interface LanguageConfig {
  id: string;
  name: string;
  slug: string;
  extension: string;
  mime: string;
  icon: string;
  defaultCode: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = ALL_LANGUAGES;

export function getAllLanguages(): LanguageConfig[] {
  return SUPPORTED_LANGUAGES;
}

export function getLanguageById(id: string): LanguageConfig {
  return SUPPORTED_LANGUAGES.find((lang) => lang.id === id) || SUPPORTED_LANGUAGES[0];
}

export function getLanguageBySlug(slug: string): LanguageConfig | undefined {
  const clean = slug.toLowerCase().trim();
  return SUPPORTED_LANGUAGES.find((lang) => lang.slug === clean || lang.id === clean);
}
