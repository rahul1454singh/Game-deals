/**
 * @file tailwind.config.js
 * @description Tailwind CSS v3 design tokens, typography, spacing, radius, and shadows for GAME DEALS.
 * @layer Config
 * @usedBy PostCSS / Tailwind CSS compiler and all View components.
 */

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      xs: '480px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      colors: {
        bg: 'rgb(var(--rgb-bg) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--rgb-surface-2) / <alpha-value>)',
        border: 'rgb(var(--rgb-border) / <alpha-value>)',
        text: 'rgb(var(--rgb-text) / <alpha-value>)',
        'text-muted': 'rgb(var(--rgb-text-muted) / <alpha-value>)',
        primary: 'rgb(var(--rgb-primary) / <alpha-value>)',
        'primary-hover': 'rgb(var(--rgb-primary-hover) / <alpha-value>)',
        'primary-text': 'rgb(var(--rgb-primary-text) / <alpha-value>)',
        accent: 'rgb(var(--rgb-accent) / <alpha-value>)',
        'accent-hover': 'rgb(var(--rgb-accent-hover) / <alpha-value>)',
        'accent-text': 'rgb(var(--rgb-accent-text) / <alpha-value>)',
        signal: 'rgb(var(--rgb-signal) / <alpha-value>)',
        'signal-text': 'rgb(var(--rgb-signal-text) / <alpha-value>)',
        success: 'rgb(var(--rgb-success) / <alpha-value>)',
        'success-text': 'rgb(var(--rgb-success-text) / <alpha-value>)',
        warning: 'rgb(var(--rgb-warning) / <alpha-value>)',
        'warning-text': 'rgb(var(--rgb-warning-text) / <alpha-value>)',
        danger: 'rgb(var(--rgb-danger) / <alpha-value>)',
        'danger-text': 'rgb(var(--rgb-danger-text) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        control: '8px',
        card: '16px',
        pill: '999px',
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        'card-hover': '0 12px 40px -12px var(--primary-glow), 0 0 0 1px rgba(124, 92, 255, 0.35)',
        'ember-glow': '0 12px 40px -12px var(--accent-glow), 0 0 0 1px rgba(255, 122, 69, 0.4)',
        'violet-glow': '0 0 24px var(--primary-glow)',
      },
      transitionTimingFunction: {
        'dt-out': 'var(--ease-out)',
        'dt-in': 'var(--ease-in)',
        'dt-in-out': 'var(--ease-in-out)',
        'dt-spring': 'var(--ease-spring)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'dt-route-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        'dt-badge-ping': {
          '0%': { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(245, 158, 11, 0.3)' },
          '50%': { transform: 'scale(1.3)', boxShadow: '0 0 0 4px rgba(245, 158, 11, 0.3)' },
          '100%': { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(245, 158, 11, 0)' },
        },
        'dt-ripple': {
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'dt-confirm-in': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        'dt-stroke-draw': {
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        'fade-up': 'fade-up 220ms ease-out forwards',
        shimmer: 'shimmer 1.6s linear infinite',
        'route-in': 'dt-route-in 400ms var(--ease-out)',
        'badge-ping': 'dt-badge-ping 400ms var(--ease-out)',
        ripple: 'dt-ripple 500ms var(--ease-out) forwards',
        'confirm-in': 'dt-confirm-in 500ms var(--ease-out) 200ms both',
        'stroke-draw': 'dt-stroke-draw 600ms var(--ease-out) forwards',
      },
    },
  },
  plugins: [],
};
