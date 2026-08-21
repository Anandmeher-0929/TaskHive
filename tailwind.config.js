/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        surface: {
          DEFAULT: 'var(--surface)',
          raised: 'var(--surface-raised)',
          sunken: 'var(--surface-sunken)'
        },
        ink: {
          DEFAULT: 'var(--ink)',
          muted: 'var(--ink-muted)',
          faint: 'var(--ink-faint)'
        },
        border: {
          DEFAULT: 'var(--border)'
        },
        accent: {
          DEFAULT: 'var(--accent)',
          soft: 'var(--accent-soft)',
          blue: 'var(--accent-blue)'
        },
        priority: {
          high: 'var(--priority-high)',
          medium: 'var(--priority-medium)',
          low: 'var(--priority-low)'
        }
      },
      borderRadius: {
        card: '16px',
        pill: '999px'
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 16, 40, 0.04), 0 8px 24px -12px rgba(20, 16, 40, 0.12)',
        raised: '0 4px 16px -4px rgba(20, 16, 40, 0.18)'
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        },
        'complete-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(0.98)' },
          '100%': { transform: 'scale(1)' }
        }
      },
      animation: {
        'fade-in': 'fade-in 0.22s ease-out',
        'complete-pop': 'complete-pop 0.28s ease-out'
      }
    }
  },
  plugins: []
};
