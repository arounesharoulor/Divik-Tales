/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FFFCF5',
          100: '#FDF8EE',
          200: '#FAF3E3',
          300: '#F3E6CE',
        },
        gold: {
          100: '#F7EED7',
          200: '#EEDAB0',
          300: '#E5C76B',
          400: '#D4AF37',
          500: '#B6832C',
          600: '#9E6B1E',
          700: '#7A5212',
          800: '#593A0B',
        },
        rose: {
          50: '#FDF4F5',
          100: '#F9E4E6',
          200: '#F2C6CC',
          300: '#E8929A',
          400: '#D97380',
          500: '#C25967',
        },
        espresso: {
          900: '#2C1E14',
          800: '#3D2B1F',
          700: '#5C4738',
          600: '#7B6454',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Cinzel"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 8px 30px -6px rgba(182, 131, 44, 0.18)',
        card: '0 4px 20px -2px rgba(44, 30, 20, 0.06)',
      },
    },
  },
  plugins: [],
};
