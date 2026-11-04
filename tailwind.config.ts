import type { Config } from "tailwindcss";

// Colors are driven by the CSS variables in app/globals.css (channel form), so
// the whole palette is tuned from one place and Tailwind opacity modifiers work.
const withAlpha = (v: string) => `rgb(var(${v}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: withAlpha("--bg"),
        card: withAlpha("--surface"),
        "card-hover": withAlpha("--surface-raised"),
        ink: withAlpha("--ink"),
        muted: withAlpha("--muted"),
        accent: withAlpha("--accent"),
        "accent-hover": withAlpha("--accent-hover"),
        link: withAlpha("--link"),
        "link-hover": withAlpha("--link-hover"),
        root: withAlpha("--root"),
        line: withAlpha("--border"),
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
