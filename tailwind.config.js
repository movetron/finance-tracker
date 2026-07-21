/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        ink: {
          900: '#0d1f18',
          800: '#14291f',
          700: '#1c3527',
        },
        paper: {
          DEFAULT: '#ece4d3',
          dim: '#9fae9f',
        },
        gold: {
          DEFAULT: '#cf9d4f',
          dim: 'rgba(207, 157, 79, 0.35)',
        },
        income: '#6fbf8b',
        expense: '#d97757',
        hairline: 'rgba(236, 228, 211, 0.14)',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        ledger: '10px',
      },
      keyframes: {
        rise: {
          from: { opacity: 0, transform: 'translateY(6px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 0.4s ease',
      },
    },
  },
  plugins: [],
};
