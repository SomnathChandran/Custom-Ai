/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#0B0F19', // Deepest background
          900: '#111827', // Sidebar / Chat background
          850: '#151E2E', // Active items / Cards
          800: '#1F2937', // Panels / Inputs
          700: '#374151', // Borders
        },
        finance: {
          green: {
            DEFAULT: '#10B981', // Emerald green
            light: '#34D399',
            dark: '#059669',
            glow: 'rgba(16, 185, 129, 0.2)'
          },
          blue: {
            DEFAULT: '#2563EB', // Electric royal blue
            light: '#3B82F6',
            hover: '#1D4ED8',
            glow: 'rgba(37, 99, 235, 0.25)'
          }
        }
      }
    },
  },
  plugins: [],
}

