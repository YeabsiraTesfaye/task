import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#0f0e0d',
          soft: '#2a2826',
          muted: '#6b6560',
          faint: '#b8b3ad',
        },
        canvas: {
          DEFAULT: '#f8f6f3',
          warm: '#ede9e3',
          paper: '#faf9f7',
        },
        amber: {
          brand: '#d97706',
          light: '#fbbf24',
          pale: '#fef3c7',
        },
        jade: {
          brand: '#059669',
          light: '#34d399',
          pale: '#d1fae5',
        },
        rose: {
          brand: '#e11d48',
          light: '#fb7185',
          pale: '#ffe4e6',
        },
        cobalt: {
          brand: '#2563eb',
          light: '#60a5fa',
          pale: '#dbeafe',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 1.8s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(15,14,13,0.06), 0 1px 2px rgba(15,14,13,0.04)',
        'card-hover': '0 4px 12px rgba(15,14,13,0.1), 0 2px 4px rgba(15,14,13,0.06)',
        'panel': '0 8px 32px rgba(15,14,13,0.12), 0 2px 8px rgba(15,14,13,0.06)',
        'inset-sm': 'inset 0 1px 2px rgba(15,14,13,0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
