/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0F1419',
        card: '#1A1F26',
        primary: '#58A6FF',
        'text-primary': '#FFFFFF',
        'text-secondary': '#8B949E',
      },
      fontFamily: {
        tajawal: ['Tajawal_400Regular', 'Tajawal_700Bold'],
      },
    },
  },
  plugins: [],
};
