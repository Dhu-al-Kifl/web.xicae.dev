import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://miqat.xicae.dev',
  output: 'static',
  build: {
    format: 'directory'
  },
  devToolbar: {
    enabled: false
  },
  server: {
    port: 4321,
    host: true
  },
  vite: {
    build: {
      sourcemap: false,
      minify: 'esbuild',
      cssMinify: true
    },
    esbuild: {
      legalComments: 'none',
      drop: ['console', 'debugger']
    }
  }
});
