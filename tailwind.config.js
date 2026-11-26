/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#526DFF',
          50: '#EEF1FF',
          100: '#E8EDFF',
          200: '#D3DBFF',
          500: '#526DFF',
          600: '#4157E0',
          700: '#3648BC',
        },
        surface: '#FFFFFF',
        background: '#F7F8FC',
        ink: {
          DEFAULT: '#202536',
          secondary: '#747B8C',
        },
        success: '#35A77A',
        warning: '#E5A347',
        danger: '#E05A5A',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
