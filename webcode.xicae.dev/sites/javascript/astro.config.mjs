import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://javascript.xicae.dev',
  trailingSlash: 'always',
  vite: {
    plugins: [],
    server: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp'
      }
    }
  }
});
