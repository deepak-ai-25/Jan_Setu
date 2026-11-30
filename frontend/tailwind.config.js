/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF9',
          100: '#FBF9F5',
          200: '#F4F0E8',
          300: '#E8E2D5',
          400: '#D5CCBC',
          500: '#B8AB96',
          border: '#292524',
        },
        navy: {
          950: '#070D18',
          900: '#0F1D36',
          800: '#182C4F',
          700: '#233E6E',
          600: '#325594',
          500: '#4670BE',
          100: '#E8EDF7',
          50: '#F2F5FB',
        },
        saffron: {
          50: '#FFFBEB',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        gov: {
          green: '#15803D',
          emerald: '#0F766E',
          red: '#B91C1C',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
        kannada: ['Noto Sans Kannada', 'sans-serif'],
      },
      boxShadow: {
        'gov': '2px 2px 0px 0px #0F1D36',
        'gov-lg': '4px 4px 0px 0px #0F1D36',
        'gov-sm': '1px 1px 0px 0px #0F1D36',
      }
    },
  },
  plugins: [],
}
