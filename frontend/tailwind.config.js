/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f4f6fb',
          100: '#e8ecf5',
          200: '#c9d3e6',
          300: '#9aa9c7',
          400: '#64779f',
          500: '#41557d',
          600: '#2c3f63',
          700: '#1e2f4f',
          800: '#131f38',
          900: '#0b1730',
          950: '#060d1c',
        },
        maroon: {
          50: '#fcf3f5',
          100: '#f8e6ea',
          200: '#f0c8d1',
          300: '#e09aa9',
          400: '#c8647a',
          500: '#ab3d55',
          600: '#8d2740',
          700: '#6e1a33',
          800: '#4a0e1e',
          900: '#330812',
          950: '#1f040a',
        },
        gold: {
          50: '#fdf9ef',
          100: '#f9efd6',
          200: '#f2dda9',
          300: '#e8c982',
          400: '#ddb35f',
          500: '#d8a64c',
          600: '#bd8733',
          700: '#9a6b25',
          800: '#7c5422',
          900: '#664621',
        },
        cream: {
          50: '#fdfaf3',
          100: '#faf4e6',
          200: '#f3e8d2',
          300: '#e9d9bb',
          400: '#dcc59a',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 18px 45px -24px rgba(11, 23, 48, 0.35)',
        lift: '0 26px 60px -26px rgba(11, 23, 48, 0.45)',
        gold: '0 16px 34px -16px rgba(216, 166, 76, 0.65)',
        nav: '0 10px 30px -22px rgba(11, 23, 48, 0.5)',
      },
      backgroundImage: {
        'gold-sheen':
          'linear-gradient(115deg, #f5e2b0 0%, #e8c982 30%, #d8a64c 55%, #f0d79b 80%, #bd8733 100%)',
        'navy-glow':
          'radial-gradient(60% 80% at 20% 20%, rgba(216,166,76,0.18) 0%, rgba(11,23,48,0) 60%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-20px) rotate(2deg)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        twinkle: 'twinkle 3.2s ease-in-out infinite',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        marquee: 'marquee 32s linear infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'spin-slow': 'spinSlow 14s linear infinite',
      },
    },
  },
  plugins: [],
};
