import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://level.xicae.dev',
  devToolbar: {
    enabled: false
  },
  server: {
    port: 4321,
    host: true
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
