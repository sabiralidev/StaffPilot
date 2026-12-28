/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#f5f5fb',
          100: '#ededf6',
          200: '#e4e4ef',
          300: '#d2d3e3',
          400: '#9296ad',
          500: '#686d85',
          600: '#535970',
          700: '#383d55',
          800: '#292d43',
          900: '#22253b',
        },
        ink: '#191b3d',
        canvas: '#f3f2fb',
        brand: {
          50: '#f1efff',
          100: '#e7e4ff',
          200: '#d5d1ff',
          300: '#b4adfc',
          400: '#8980f5',
          500: '#6f64ee',
          600: '#5952e5',
          700: '#463acb',
          800: '#382eaa',
          900: '#2c237f',
        },
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
      },
      fontFamily: {
        sans: ['Inter Variable', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'card': '0 2px 6px rgba(35, 30, 77, 0.04), 0 8px 26px rgba(35, 30, 77, 0.035)',
        'panel': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.06)',
        'elevated': '0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.06)',
        'glow': '0 0 24px rgba(89, 82, 229, 0.14)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
