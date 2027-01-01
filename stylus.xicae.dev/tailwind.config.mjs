/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ruby: {
          core: '#d71921',
          hover: '#b5141b',
          faint: 'rgba(215, 25, 33, 0.08)',
        },
        paper: {
          light: '#fdfbf7',
          warm: '#f7f4ed',
          dark: '#121316',
          board: '#18191e',
        },
        ink: {
          primary: '#121316',
          secondary: '#4b5563',
          muted: '#9ca3af',
          dim: '#d1d5db',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Charter', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
