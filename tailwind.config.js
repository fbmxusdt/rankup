/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#020B18',
          900: '#040F1E',
          800: '#071428',
          700: '#0A1C38',
          600: '#0D2347',
          500: '#112B58',
          400: '#163468',
          300: '#1B3E7A',
        },
        ocean: {
          600: '#0369A1',
          500: '#0284C7',
          400: '#0EA5E9',
          300: '#38BDF8',
          200: '#7DD3FC',
          100: '#BAE6FD',
          50:  '#E0F2FE',
        },
        frost: {
          DEFAULT: '#E8F4FD',
          dark:    '#C5DFF5',
        },
      },
      fontFamily: {
        display: ['"Clash Display"', 'system-ui', 'sans-serif'],
        body:    ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'grid-navy': `
          linear-gradient(rgba(14,165,233,0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(14,165,233,0.06) 1px, transparent 1px)
        `,
        'glow-ocean': 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(14,165,233,0.18) 0%, transparent 70%)',
        'glow-sm':    'radial-gradient(ellipse 40% 30% at 50% 0%, rgba(56,189,248,0.12) 0%, transparent 60%)',
      },
      boxShadow: {
        'ocean':    '0 0 0 1px rgba(14,165,233,0.3), 0 4px 24px rgba(14,165,233,0.12)',
        'ocean-lg': '0 0 0 1px rgba(14,165,233,0.4), 0 8px 40px rgba(14,165,233,0.2)',
        'card':     '0 1px 0 rgba(14,165,233,0.08), 0 4px 16px rgba(2,11,24,0.4)',
        'inner-glow': 'inset 0 1px 0 rgba(56,189,248,0.15)',
      },
      animation: {
        'fade-up':    'fadeUp 0.6s ease forwards',
        'fade-in':    'fadeIn 0.4s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'shimmer':    'shimmer 2s linear infinite',
        'float':      'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:  { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        float:   { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [],
}
