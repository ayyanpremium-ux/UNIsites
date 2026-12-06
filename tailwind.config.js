/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0a0a0b',
          900: '#121216',
          850: '#16161a',
          800: '#1c1c21',
          700: '#26262c',
          600: '#33333b',
          500: '#3f3f48',
        },
        brand: {
          DEFAULT: '#e50914',
          dark: '#b20710',
          light: '#ff0f1a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        brand: ['"Bebas Neue"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
