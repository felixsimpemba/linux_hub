/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        hub: {
          bg:           '#f8fafc',
          surface:      '#ffffff',
          card:         '#ffffff',
          border:       '#e2e8f0',
          'border-hi':  '#94a3b8',
          green:        '#16a34a',
          'green-mid':  '#22c55e',
          'green-dim':  '#f0fdf4',
          'green-ring': '#bbf7d0',
          text:         '#1e293b',
          'text-muted': '#64748b',
          'text-dim':   '#cbd5e1',
          red:          '#dc2626',
          'red-dim':    '#fef2f2',
          yellow:       '#d97706',
          'yellow-dim': '#fffbeb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      animation: {
        'fade-up':   'fadeUp 0.3s ease both',
        'fade-in':   'fadeIn 0.2s ease both',
        'pop':       'pop 0.18s ease both',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:   { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        pop:      { '0%': { transform: 'scale(0.96)' }, '60%': { transform: 'scale(1.02)' }, '100%': { transform: 'scale(1)' } },
        pulseDot: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
      },
    },
  },
  plugins: [],
}

