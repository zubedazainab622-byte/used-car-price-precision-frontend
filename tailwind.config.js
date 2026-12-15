/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F1E9',
        linen: '#EEE8DE',
        espresso: '#292923',
        stone: '#77766D',
        terracotta: {
          DEFAULT: '#B96743',
          dark: '#A25635',
          light: '#F6EAE4',
        },
        sandstone: '#D9CBB9',
        hairline: '#E8E1D7',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
