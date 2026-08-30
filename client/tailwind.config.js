/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#082f49',
        },
        risk: {
          low: '#10b981',      // Emerald Green
          moderate: '#f59e0b', // Amber Orange
          high: '#ef4444',     // Crimson Red
          critical: '#7f1d1d'  // Dark Maroon Red
        }
      }
    },
  },
  plugins: [],
}

