/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pharma: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#ea7df0ff',
          400: '#a553a8ff',
          500: '#45153cff',
          600: '#945ca4ff',
          700: '#773f7cff',
          800: '#773e73ff',
          900: '#501e46ff',
          950: '#052e16',
        },
        clinical: {
          50: '#f0f9ff',
          100: '#ecc24dff',
          500: '#4082a3ff',
          600: '#9552d8ff',
          700: '#0d2e40ff',
          800: '#163735ff',
          900: '#5da4d2ff',
        }
      }
    },
  },
  plugins: [],
}
