import type { Config } from "tailwindcss";

/**
 * Los valores reales viven como variables CSS en src/app/globals.css (:root).
 * Acá solo se mapean a clases de Tailwind para usarlos en todo el sitio.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--color-surface) / <alpha-value>)",
          raised: "rgb(var(--color-surface-raised) / <alpha-value>)",
          sunken: "rgb(var(--color-surface-sunken) / <alpha-value>)",
        },
        line: {
          DEFAULT: "var(--color-border)",
          strong: "var(--color-border-strong)",
        },
        ink: {
          DEFAULT: "rgb(var(--color-text) / <alpha-value>)",
          muted: "rgb(var(--color-text-muted) / <alpha-value>)",
          subtle: "rgb(var(--color-text-subtle) / <alpha-value>)",
        },
        brand: {
          300: "rgb(var(--color-brand-300) / <alpha-value>)",
          400: "rgb(var(--color-brand-400) / <alpha-value>)",
          500: "rgb(var(--color-brand-500) / <alpha-value>)",
          600: "rgb(var(--color-brand-600) / <alpha-value>)",
          900: "rgb(var(--color-brand-900) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--color-accent) / <alpha-value>)",
          hover: "rgb(var(--color-accent-hover) / <alpha-value>)",
          ink: "rgb(var(--color-accent-ink) / <alpha-value>)",
        },
        whatsapp: {
          DEFAULT: "rgb(var(--color-whatsapp) / <alpha-value>)",
          hover: "rgb(var(--color-whatsapp-hover) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Escala tipográfica: base 16px, títulos fluidos según el ancho de pantalla
        "display": ["var(--text-display)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "h2": ["var(--text-h2)", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
        "h3": ["var(--text-h3)", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        "lead": ["var(--text-lead)", { lineHeight: "1.6" }],
      },
      borderRadius: {
        "ui-sm": "var(--radius-sm)",
        "ui": "var(--radius-md)",
        "ui-lg": "var(--radius-lg)",
      },
      boxShadow: {
        "soft-sm": "var(--shadow-sm)",
        "soft": "var(--shadow-md)",
        "soft-lg": "var(--shadow-lg)",
      },
      spacing: {
        "section": "var(--space-section)",
        "gutter": "var(--space-gutter)",
      },
      maxWidth: {
        "content": "var(--container-max)",
      },
    },
  },
  plugins: [],
};
export default config;
