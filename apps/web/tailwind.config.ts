import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'var(--color-clinical-50)',
          100: 'var(--color-clinical-100)',
          200: 'var(--color-clinical-200)',
          300: 'var(--color-clinical-300)',
          400: 'var(--color-clinical-400)',
          500: 'var(--color-clinical-500)',
          600: 'var(--color-clinical-600)',
          700: 'var(--color-clinical-700)',
          800: 'var(--color-clinical-800)',
          900: 'var(--color-clinical-900)',
          950: 'var(--color-clinical-950)',
          light: 'var(--color-clinical-600)',
          dark: 'var(--color-clinical-400)',
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
        },
        wellness: {
          50: 'var(--color-wellness-50)',
          100: 'var(--color-wellness-100)',
          200: 'var(--color-wellness-200)',
          300: 'var(--color-wellness-300)',
          400: 'var(--color-wellness-400)',
          500: 'var(--color-wellness-500)',
          600: 'var(--color-wellness-600)',
          700: 'var(--color-wellness-700)',
          800: 'var(--color-wellness-800)',
          900: 'var(--color-wellness-900)',
          950: 'var(--color-wellness-950)',
        },
        accent: {
          light: 'var(--color-wellness-500)',
          dark: 'var(--color-wellness-400)',
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
        },
        biomarker: {
          low: 'var(--color-biomarker-low)',
          normal: 'var(--color-biomarker-normal)',
          high: 'var(--color-biomarker-high)',
          critical: 'var(--color-biomarker-critical)',
          pending: 'var(--color-biomarker-pending)',
        },
        surface: {
          primary: 'var(--color-surface-primary)',
          secondary: 'var(--color-surface-secondary)',
          tertiary: 'var(--color-surface-tertiary)',
        },
        background: {
          primary: 'var(--color-background-primary)',
          secondary: 'var(--color-background-secondary)',
          tertiary: 'var(--color-background-tertiary)',
        },
        border: {
          primary: 'var(--color-border-primary)',
          secondary: 'var(--color-border-secondary)',
          focus: 'var(--color-border-focus)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          tertiary: 'var(--color-text-tertiary)',
          inverse: 'var(--color-text-inverse)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 8px rgb(0 0 0 / 0.08)',
        medium: '0 4px 16px rgb(0 0 0 / 0.12)',
        strong: '0 8px 32px rgb(0 0 0 / 0.16)',
      },
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '350ms',
      },
    },
  },
  plugins: [],
};

export default config;
