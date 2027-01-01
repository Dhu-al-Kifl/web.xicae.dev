import { defineConfig } from 'astro/config';
import { setupSignalingServer } from './src/server/signaling.ts';

function signalingPlugin() {
  return {
    name: 'webdrop-signaling-ws',
    configureServer(server) {
      if (server.httpServer) {
        setupSignalingServer(server.httpServer);
      }
    },
    configurePreviewServer(server) {
      if (server.httpServer) {
        setupSignalingServer(server.httpServer);
      }
    }
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://webdrop.xicae.dev',
  output: 'static',
  build: {
    format: 'directory'
  },
  devToolbar: {
    enabled: false
  },
  server: {
    port: 4325,
    host: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless'
    }
  },
  vite: {
    plugins: [signalingPlugin()],
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1000
    },
    server: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'credentialless'
      }
    }
  }
});
