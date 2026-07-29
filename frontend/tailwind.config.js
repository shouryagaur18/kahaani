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
        cream: {
          50: '#FDFBF7',
          100: '#FAF6F0',
          200: '#F5EEE6',
          300: '#EFE4D6',
        },
        beige: {
          100: '#F7F2EC',
          200: '#F3EBE1',
          300: '#E8DBCB',
        },
        coffee: {
          100: '#D7C4B7',
          300: '#A38774',
          500: '#6E4F3A',
          700: '#4A3525',
          900: '#2A1B10',
        },
        terracotta: {
          100: '#F7E7E2',
          300: '#E6B2A3',
          500: '#C86D51',
          700: '#9B452B',
        },
        olive: {
          100: '#F0F2EB',
          300: '#BAC4A7',
          500: '#6B7A59',
          700: '#47533A',
        },
        sand: {
          100: '#F7F1EA',
          300: '#EADBC8',
          500: '#D3BC9E',
        },
        charcoal: {
          500: '#4A423E',
          700: '#352D29',
          800: '#2C221E',
          900: '#1E1815',
        },
        sepia: {
          bg: '#F4ECD8',
          card: '#EFE4CD',
          text: '#433422',
          accent: '#A65D37',
          border: '#DED1B7',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'Poppins', 'sans-serif'],
        accent: ['Satisfy', 'cursive']
      },
      boxShadow: {
        'cozy': '0 10px 30px -10px rgba(74, 53, 37, 0.08)',
        'cozy-lg': '0 20px 40px -15px rgba(74, 53, 37, 0.12)',
        'warm': '0 4px 20px rgba(200, 109, 81, 0.15)',
      }
    },
  },
  plugins: [],
}
