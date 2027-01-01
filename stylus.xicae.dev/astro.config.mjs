import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://stylus.xicae.dev',
  integrations: [],
  vite: {
    optimizeDeps: {
      include: ['katex'],
    },
    build: {
      sourcemap: false,
      minify: 'esbuild',
      cssMinify: true,
    },
    esbuild: {
      legalComments: 'none',
      drop: ['console', 'debugger'],
    },
  },
});
