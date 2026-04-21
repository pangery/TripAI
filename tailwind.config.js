/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        trip: {
          bg: '#0a0a0f',
          surface: '#12121a',
          border: '#1e293b',
          accent: '#22d3ee',
          accent2: '#a78bfa',
          muted: '#64748b',
          text: '#f1f5f9',
        },
      },
    },
  },
  plugins: [],
};
