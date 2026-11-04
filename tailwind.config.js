/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary, #16a34a)',
          dark: 'var(--color-primary-dark, #15803d)',
          light: 'var(--color-primary-light, #dcfce7)',
        },
        accent: 'var(--color-accent, #0e525b)',
        agri: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        brand: {
          teal: '#0e525b',
          'teal-dark': '#093c43',
          'teal-light': '#e8f3f4',
          'teal-subtle': '#f2f8f9',
          bg: '#f0f5f7',
          border: '#e2edf0',
        }
      }
    },
  },
  plugins: [],
}
