/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0A0A0F',
          raised: '#12121A',
          overlay: '#1A1A25',
        },
        neon: {
          green: '#00FF88',
          red: '#FF3366',
          amber: '#FFB800',
          cyan: '#00D4FF',
        },
        muted: '#6B7280',
      },
      fontFamily: {
        mono: ['SpaceMono'],
      },
    },
  },
  plugins: [],
};
