/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        surface: '#11131a',
        'surface-elevated': '#171a24',
        border: '#1f2433',
        primary: '#3b82f6',
        accent: '#10b981',
      },
    },
  },
  plugins: [],
};
