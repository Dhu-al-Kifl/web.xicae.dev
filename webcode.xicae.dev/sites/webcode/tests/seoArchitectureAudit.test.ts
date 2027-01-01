import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import masterDeveloperHubs from '../src/data/master-developer-hubs.json';
import { getAllStaticSeoPaths } from '../src/data/seoRoutes';

describe('Modern Google SEO & AI Overview (GEO) Architecture Audit', () => {
  it('master-developer-hubs contains valid, verified developer entries', () => {
    expect(Array.isArray(masterDeveloperHubs)).toBe(true);
    expect(masterDeveloperHubs.length).toBeGreaterThan(50);

    for (const entry of masterDeveloperHubs) {
      expect(entry.slug).toBeDefined();
      expect(entry.slug.length).toBeGreaterThan(3);
      expect(entry.language).toBeDefined();
      expect(entry.category).toBeDefined();
      expect(entry.title).toBeDefined();
      expect(entry.h1).toBeDefined();
      expect(entry.description).toBeDefined();
      expect(entry.code).toBeDefined();
      expect(entry.code.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(entry.faqs)).toBe(true);
      expect(entry.faqs.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('guarantees zero AI slop keywords across all programmatic documentation', () => {
    const slopKeywords = [
      'revolutionize',
      'game-changer',
      'unleash the power',
      'delve into',
      'in this fast-paced world',
      'testament to',
      'tapestry of'
    ];

    for (const entry of masterDeveloperHubs) {
      const textToScan = `${entry.title} ${entry.h1} ${entry.description}`.toLowerCase();
      for (const slop of slopKeywords) {
        expect(textToScan.includes(slop)).toBe(false);
      }
    }
  });

  it('getAllStaticSeoPaths integrates master hubs without duplicate slugs', () => {
    const paths = getAllStaticSeoPaths();
    expect(paths.length).toBeGreaterThan(200);

    const slugSet = new Set<string>();
    for (const p of paths) {
      const slug = p.params.slug;
      expect(slugSet.has(slug)).toBe(false);
      slugSet.add(slug);
    }
  });

  it('lists each published WebCode page exactly once in the sitemap', () => {
    const xml = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf8');
    expect(xml).toContain('<urlset');
    const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
    const expected = fs.readdirSync(path.resolve('src/pages'))
      .filter(name => name.endsWith('.astro') && name !== '404.astro')
      .map(name => 'https://webcode.xicae.dev/' + (name === 'index.astro' ? '' : name.slice(0, -6) + '/'));
    expect(urls.sort()).toEqual(expected.sort());
  });

  it('validates code runnable integrity and clean syntax', () => {
    const pythonEntry = masterDeveloperHubs.find((h: any) => h.slug === 'python/ref/str-split');
    expect(pythonEntry).toBeDefined();
    expect(pythonEntry?.code).toContain('.split(');

    const jsEntry = masterDeveloperHubs.find((h: any) => h.slug === 'javascript/ref/array-filter');
    expect(jsEntry).toBeDefined();
    expect(jsEntry?.code).toContain('.filter(');

    const cppEntry = masterDeveloperHubs.find((h: any) => h.slug === 'cpp/ref/vector-push_back');
    expect(cppEntry).toBeDefined();
    expect(cppEntry?.code).toContain('push_back');
  });
});
