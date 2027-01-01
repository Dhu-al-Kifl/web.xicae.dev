import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://webcode.xicae.dev',
  output: 'static',
  build: {
    format: 'directory'
  },
  devToolbar: {
    enabled: false
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  },
  server: {
    port: 4323,
    host: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless'
    }
  },
  vite: {
    server: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'credentialless'
      }
    },
    plugins: [],
    build: {
      target: 'esnext',
      minify: 'esbuild',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/@xterm/')) {
              return 'vendor-xterm';
            }
            if (id.includes('node_modules/@codemirror/') || id.includes('node_modules/@lezer/')) {
              return 'vendor-codemirror';
            }
            if (id.includes('node_modules/three/')) {
              return 'vendor-three';
            }
            if (id.includes('node_modules/jszip/')) {
              return 'vendor-jszip';
            }
          }
        }
      }
    },
    esbuild: {
      legalComments: 'none',
      drop: ['console', 'debugger'],
      pure: ['console.log', 'console.debug'],
      minifyIdentifiers: true,
      minifySyntax: true,
      minifyWhitespace: true
    },
    optimizeDeps: {
      include: [
        'jszip',
        'idb-keyval',
        'motion',
        '@xterm/xterm',
        '@xterm/addon-fit'
      ],
      exclude: [
        '@codemirror/state',
        '@codemirror/view',
        '@codemirror/language',
        '@codemirror/commands',
        '@codemirror/autocomplete',
        '@codemirror/lint',
        '@codemirror/search',
        '@codemirror/lang-python',
        '@codemirror/lang-javascript',
        '@codemirror/lang-cpp',
        '@codemirror/lang-html',
        '@codemirror/lang-sql',
        '@codemirror/lang-json',
        '@codemirror/lang-markdown',
        '@lezer/highlight',
        '@lezer/common'
      ]
    }
  }
});
