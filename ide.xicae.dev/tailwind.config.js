/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        surface: '#11131a',
        'surface-elevated': '#171a24',
        border: '#1f2433',
        primary: '#3b82f6',
        'primary-hover': '#2563eb',
        accent: '#10b981',
      },
    },
  },
  plugins: [],
};
