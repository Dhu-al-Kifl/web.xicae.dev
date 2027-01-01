import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  server: {
    host: true,
    port: 4326,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        docs: resolve(__dirname, 'docs/index.html'),
        sheets: resolve(__dirname, 'sheets/index.html'),
        slides: resolve(__dirname, 'slides/index.html'),
        pdf: resolve(__dirname, 'pdf/index.html'),
        notes: resolve(__dirname, 'notes/index.html'),
        vault: resolve(__dirname, 'vault/index.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
});
