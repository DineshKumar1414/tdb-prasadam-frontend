/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FBF6F1',
          100: '#F3E8DE',
          200: '#E7D1BF',
          300: '#D6B29A',
          400: '#B9856E',
          500: '#965B4F',
          600: '#7D3D3B',
          700: '#671C27',
          800: '#521620',
          900: '#3D1019',
        },

        gold: {
          50: '#FBF8EF',
          100: '#F3EBD3',
          200: '#E7D8AB',
          300: '#D8C184',
          400: '#C8A85E',
          500: '#B9954B',
          600: '#9D7836',
          700: '#805E2B',
          800: '#624722',
          900: '#443019',
        },

        saffron: {
          50: '#FFF8EE',
          100: '#FCEBD5',
          200: '#F5D3A5',
          300: '#E9B66F',
          400: '#D99542',
          500: '#C46B24',
          600: '#A9511D',
          700: '#873E1A',
          800: '#683018',
          900: '#492215',
        },

        maroon: {
          DEFAULT: '#671C27',
          light: '#8A3540',
          dark: '#3D1019',
        },

        background: '#FAF7F0',
        surface: '#FFFFFF',
        text: '#302722',
        muted: '#635950',
        border: '#E9E0D5',
      }
    },
  },
  plugins: [],
}
