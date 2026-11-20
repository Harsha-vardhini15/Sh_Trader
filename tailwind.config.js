/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#07060b',
          900: '#0c0a14',
          850: '#110e1c',
          800: '#171326',
          750: '#1e1832',
          700: '#251e3d',
        },
        violet: {
          neon: '#a855f7',
          electric: '#8b5cf6',
          deep: '#6366f1',
          glow: 'rgba(168, 85, 247, 0.45)',
        },
        emerald: {
          neon: '#10b981',
          glow: '#059669',
          bright: '#34d399',
          accent: '#00ff88',
        },
        crimson: {
          neon: '#f43f5e',
          glow: '#e11d48',
          bright: '#ff2a5f',
          deep: '#be123c',
        },
        cyber: {
          cyan: '#06b6d4',
          blue: '#38bdf8',
          indigo: '#4f46e5',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-violet': '0 0 25px -3px rgba(168, 85, 247, 0.4)',
        'glow-emerald': '0 0 25px -3px rgba(16, 185, 129, 0.4)',
        'glow-crimson': '0 0 25px -3px rgba(244, 63, 94, 0.4)',
        'glow-cyan': '0 0 25px -3px rgba(6, 182, 212, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-hover': '0 12px 40px 0 rgba(168, 85, 247, 0.2)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-sweep': 'sweep 8s linear infinite',
      },
      keyframes: {
        sweep: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        }
      }
    },
  },
  plugins: [],
}
