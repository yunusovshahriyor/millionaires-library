/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f2ff',
          100: '#e8e0ff',
          200: '#d0c2ff',
          300: '#b199ff',
          400: '#8d65ff',
          500: '#6c2dff',
          600: '#5714db',
          700: '#4710b2',
          800: '#3a108f',
          900: '#2f0f72'
        }
      }
    }
  },
  plugins: []
};


