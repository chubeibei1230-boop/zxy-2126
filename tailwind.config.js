/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ranch: {
          50: '#f6fbe9',
          100: '#e9f5d0',
          200: '#d4eb9f',
          300: '#b8db6a',
          400: '#9cc741',
          500: '#7eac28',
          600: '#5f861d',
          700: '#4a671b',
          800: '#3c521a',
          900: '#34461a',
          950: '#1a2609',
        },
        wood: {
          50: '#fbf7ee',
          100: '#f4ebd9',
          200: '#e8d4b1',
          300: '#d9b780',
          400: '#c99655',
          500: '#be7d3a',
          600: '#af6530',
          700: '#914d2a',
          800: '#763f29',
          900: '#613524',
          950: '#361a11',
        },
      },
      fontFamily: {
        display: ['"ZCOOL KuaiLe"', 'cursive'],
        body: ['"Noto Sans SC"', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'shake': 'shake 0.5s ease-in-out',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
