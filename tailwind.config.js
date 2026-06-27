/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#050a07',
        'surface-light': '#0a1510',
        border: '#183024',
        'border-dim': '#0e1c14',
        'text-primary': '#d6ecd9',
        'text-secondary': '#6b8279',
        'text-fade': '#4a5d54',
        accent: '#00ff88',
        'accent-soft': '#4ade80',
        'accent-mute': '#86efac',
        'accent-deep': '#0a4027',
        'accent-hover': '#4ade80',
        'accent-glow': 'rgba(0,255,136,0.15)',
        success: '#22c55e',
        warning: '#eab308',
        danger: '#ef4444',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.4s ease-out forwards',
        'dot-pulse': 'dot-pulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0,255,136,0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(0,255,136,0.6), 0 0 40px rgba(0,255,136,0.2)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'dot-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.7)' },
        },
      },
      boxShadow: {
        'glow-sm': '0 0 8px rgba(0,255,136,0.25)',
        'glow-md': '0 0 16px rgba(0,255,136,0.35)',
        'glow-lg': '0 0 32px rgba(0,255,136,0.45)',
      },
    },
  },
  plugins: [],
}
