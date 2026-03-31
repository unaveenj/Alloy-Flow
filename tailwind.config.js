/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'af-base':          '#0F1117',
        'af-canvas':        '#0B0E15',
        'af-surface':       '#161B27',
        'af-elevated':      '#1C2333',
        'af-border':        '#232D42',
        'af-border-bright': '#2E3D5A',
        'af-accent':        '#FF8C42',
        'af-blue':          '#5B8DEF',
        'af-cyan':          '#3DD6CD',
        'af-green':         '#4ECA8B',
        'af-red':           '#F06060',
        'af-text':          '#E4EBF5',
        'af-text-2':        '#7A8AA3',
        'af-text-3':        '#3D4F66',
      },
      fontFamily: {
        'display': ['Syne', 'sans-serif'],
        'sans':    ['DM Sans', 'sans-serif'],
        'mono':    ['Fira Code', 'monospace'],
      },
      animation: {
        'fade-in':        'fadeIn 0.4s ease-out both',
        'slide-in-left':  'slideInLeft 0.3s ease-out both',
        'slide-in-right': 'slideInRight 0.3s ease-out both',
        'pulse-dot':      'pulseDot 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
}
