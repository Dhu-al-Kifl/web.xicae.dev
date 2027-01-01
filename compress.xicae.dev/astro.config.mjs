import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://compress.xicae.dev',
  devToolbar: {
    enabled: false
  },
  integrations: [],
  server: {
    port: 4321,
    host: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Resource-Policy': 'cross-origin'
    }
  },
  vite: {
    server: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Cross-Origin-Resource-Policy': 'cross-origin'
      }
    },
    worker: {
      format: 'es'
    },
    build: {
      sourcemap: false,
      minify: 'esbuild',
      cssMinify: true
    },
    esbuild: {
      legalComments: 'none',
      drop: ['console', 'debugger']
    },
    optimizeDeps: {
      exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util']
    }
  }
});
