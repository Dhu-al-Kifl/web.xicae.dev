/**
 * Static SEO Route Generator for Astro SSG
 * Pre-renders all programmatic compiler, algorithm, standard library, and package landing pages.
 * Strictly < 150 lines.
 */
import { SUPPORTED_LANGUAGES, getLanguageById, type LanguageConfig } from './languages';
import { PACKAGES, ALGORITHMS } from './seo-matrix';
import masterDeveloperHubs from './master-developer-hubs.json';

export interface DeveloperHubMeta {
  slug: string;
  language: string;
  category: 'ref' | 'algorithm' | 'error' | 'convert' | 'recipe' | 'package' | string;
  title: string;
  h1: string;
  description: string;
  signature?: string;
  parameters?: Array<{ name: string; type: string; default?: string; desc: string }>;
  returns?: { type: string; desc: string };
  complexity?: { time: string; space: string };
  keyTakeaways?: string[];
  gotchas?: string;
  code: string;
  expectedOutput?: string;
  relatedSlugs?: string[];
  faqs?: Array<{ question: string; answer: string }>;
}

export interface SeoPathEntry {
  params: { slug: string };
  props: {
    lang: LanguageConfig;
    subPath?: string;
    entityName?: string;
    entityType?: 'package' | 'algorithm' | 'ref' | 'error' | 'convert' | 'recipe' | '';
    entityDescription?: string;
    customCode?: string;
    hubEntry?: DeveloperHubMeta;
  };
}

export function getAllStaticSeoPaths(): SeoPathEntry[] {
  const routes: SeoPathEntry[] = [];
  const processedSlugs = new Set<string>();

  function addRoute(slug: string, props: SeoPathEntry['props']) {
    const clean = slug.replace(/^\/+|\/+$/g, '');
    if (!clean || processedSlugs.has(clean)) return;
    processedSlugs.add(clean);
    routes.push({ params: { slug: clean }, props });
  }

  // 1. Language Base Routes
  for (const lang of SUPPORTED_LANGUAGES) {
    addRoute(lang.slug, { lang });
    addRoute(lang.id, { lang });

    // 2. Language Packages
    const pkgs = PACKAGES[lang.id] || [];
    for (const pkg of pkgs) {
      const packageProps = {
        lang,
        subPath: pkg.id,
        entityName: pkg.name,
        entityType: 'package' as const,
        entityDescription: pkg.description,
        customCode: `# ${lang.name} with ${pkg.name}\n# ${pkg.description}\n`
      };
      addRoute(`${lang.slug}/${pkg.id}`, packageProps);
      addRoute(`${lang.id}/${pkg.id}`, packageProps);
    }

    // 3. Language Algorithms
    if (['python', 'javascript', 'typescript', 'cpp'].includes(lang.id)) {
      for (const alg of ALGORITHMS) {
        const algProps = {
          lang,
          subPath: `algorithms/${alg.id}`,
          entityName: alg.name,
          entityType: 'algorithm' as const,
          entityDescription: `${alg.name} (${alg.category}) implementation and runtime benchmark in ${lang.name}.`,
          customCode: `// ${alg.name} algorithm in ${lang.name}\n// Category: ${alg.category}\n`
        };
        addRoute(`${lang.slug}/algorithms/${alg.id}`, algProps);
        addRoute(`${lang.id}/algorithms/${alg.id}`, algProps);
      }
    }
  }

  // 4. Master Developer Hubs (Standard Library, Errors, Converters, Recipes)
  for (const hub of (masterDeveloperHubs as DeveloperHubMeta[])) {
    const matchedLang = getLanguageById(hub.language) || SUPPORTED_LANGUAGES[0];
    addRoute(hub.slug, {
      lang: matchedLang,
      entityName: hub.h1,
      entityType: (hub.category as any) || '',
      entityDescription: hub.description,
      customCode: hub.code,
      hubEntry: hub
    });
  }

  return routes;
}
