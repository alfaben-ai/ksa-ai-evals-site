/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  // Theming via data-theme attribute on <html>, set by inline script before paint.
  // Tailwind's `dark:` variant is unused here — colors are semantic tokens
  // backed by CSS variables defined in global.css for each theme.
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // ===== SEMANTIC TOKENS — read from CSS vars in global.css =====
        // These names describe the role, not the hue. The :root and
        // [data-theme="dark"] selectors swap the underlying values.
        bg: {
          DEFAULT: 'var(--color-bg)',
          surface: 'var(--color-bg-surface)',
          raised: 'var(--color-bg-raised)',
          subtle: 'var(--color-bg-subtle)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          strong: 'var(--color-border-strong)',
          subtle: 'var(--color-border-subtle)',
        },
        text: {
          DEFAULT: 'var(--color-text)',
          muted: 'var(--color-text-muted)',
          subtle: 'var(--color-text-subtle)',
          inverse: 'var(--color-text-inverse)',
        },
        brand: {
          DEFAULT: 'var(--color-brand)',
          hover: 'var(--color-brand-hover)',
          dim: 'var(--color-brand-dim)',
          fade: 'var(--color-brand-fade)',
        },
        severity: {
          blocker: 'var(--color-severity-critical)',
          high: 'var(--color-severity-critical)',
          medium: 'var(--color-severity-warning)',
          low: 'var(--color-text-muted)',
          info: 'var(--color-text-subtle)',
          compliant: 'var(--color-severity-success)',
        },
        framework: {
          pdpl: 'var(--color-framework-pdpl)',
          sdaia: 'var(--color-framework-sdaia)',
          nca: 'var(--color-framework-nca)',
        },

        // ===== RAW BRAND PALETTE — for places that need a fixed value =====
        // Use sparingly; prefer semantic tokens above.
        alfaben: {
          // Brand cyan — the alfaben primary accent.
          // Calibrated to render well on both #0A0E1A (dark) and #ffffff (light).
          cyan: {
            DEFAULT: '#06B6D4',
            hover: '#0891B2',
            dim: '#0E7490',
          },
        },
      },
      fontFamily: {
        // Body — Inter via @fontsource (self-hosted, no Google connection)
        sans: [
          'Inter',
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
          '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
        // Display headings — Geist via @fontsource
        display: [
          'Geist',
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
          '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace', '"SF Mono"', 'Menlo', 'Monaco', 'Consolas',
          '"Liberation Mono"', '"Courier New"', 'monospace',
        ],
      },
      fontSize: {
        // Display sizes for the homepage hero
        'display-xl': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'display-lg': ['3.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-md': ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
      },
      letterSpacing: {
        'eyebrow': '0.12em',
      },
      maxWidth: {
        'prose': '70ch',
        'content': '1200px',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
