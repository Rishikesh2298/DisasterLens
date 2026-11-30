/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          50: "var(--surface-raised)",
          100: "var(--page)",
          200: "var(--surface-subtle)",
          300: "var(--border)",
          400: "var(--muted-strong)",
          500: "var(--muted)",
          600: "var(--text-muted)",
          700: "var(--text)",
          800: "var(--border)",
          900: "var(--text)",
          950: "var(--page)",
        },
        sky: {
          50: "var(--brand-soft)",
          100: "var(--brand-soft)",
          200: "var(--brand-soft)",
          300: "var(--brand)",
          400: "var(--brand)",
          500: "var(--brand)",
          600: "var(--brand)",
          700: "var(--brand-strong)",
          800: "var(--brand-strong)",
          900: "var(--brand-strong)",
          950: "var(--brand-strong)",
        },
        hazard: {
          blocked: "#ef4444",
          partial: "#f97316",
          clear: "#22c55e",
          uncertain: "#a855f7",
          stale: "#eab308",
          unknown: "#9ca3af",
        },
      },
    },
  },
  plugins: [],
};
