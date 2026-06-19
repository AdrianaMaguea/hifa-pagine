/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        'hifa-indigo':  '#3B2A1A',  // principal — tierra oscura
        'hifa-blue':    '#9B8FAE',  // acento — lila grisáceo
        'hifa-magenta': '#5E6E4E',  // secundario — musgo
        'hifa-gold':    '#9B8FAE',  // acento highlight — lila grisáceo
        'hifa-cream':   '#F2EDE6',  // fondo — lino cálido
        'hifa-navy':    '#261A0F',  // overlay oscuro — tierra profunda
        'hifa-muted':   '#C4BAB0',  // neutro — gris cálido
      },
      fontFamily: {
        display: ['"Bodoni Moda"', 'Georgia', 'serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        'out-expo':    'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out-expo': 'cubic-bezier(0.77, 0, 0.175, 1)',
        'drawer':      'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
        '450': '450ms',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'    },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)'    },
        },
      },
      animation: {
        'fade-up':  'fadeUp 0.6s cubic-bezier(0.23, 1, 0.32, 1) forwards',
        'fade-in':  'fadeIn 0.4s cubic-bezier(0.23, 1, 0.32, 1) forwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.23, 1, 0.32, 1) forwards',
        'shimmer':  'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
