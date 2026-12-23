/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#080510',
          900: '#0E091B',
          850: '#150E26',
          800: '#1D1434',
          750: '#271B45',
          700: '#34245C',
        },
        brand: {
          raisoni: '#9333EA',
          plum: '#5C0F8B',
          magenta: '#D946EF',
          gold: '#F59E0B',
          'gold-light': '#FBBF24',
          champagne: '#C49A6C',
          purple: '#9333EA',
          cyan: '#F59E0B',
          blue: '#7C3AED',
          emerald: '#10B981',
          rose: '#F43F5E',
          amber: '#F59E0B',
        },
      },
      boxShadow: {
        'glow-purple': '0 0 24px -4px rgba(147, 51, 234, 0.45)',
        'glow-magenta': '0 0 24px -4px rgba(217, 70, 239, 0.4)',
        'glow-gold': '0 0 24px -4px rgba(245, 158, 11, 0.4)',
        'glow-cyan': '0 0 24px -4px rgba(245, 158, 11, 0.35)',
        'glow-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.35)',
        'glow-rose': '0 0 20px -3px rgba(244, 63, 94, 0.35)',
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      }
    },
  },
  plugins: [],
};
