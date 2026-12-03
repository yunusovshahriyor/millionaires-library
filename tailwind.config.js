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
        },
        accent: '#ffb347',
        dark: '#111827'
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.12)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'serif']
      }
    }
  },
  plugins: []
};


