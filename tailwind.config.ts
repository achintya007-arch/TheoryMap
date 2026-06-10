import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#15110D",
        card: "#211A14",
        "card-hover": "#2A2118",
        ink: "#E8E0D2",
        muted: "#A89A87",
        accent: "#C47A2C",
        "accent-hover": "#E0954A",
        line: "#3B2F25",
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
