import type { Config } from "tailwindcss";

// Colours are stored as RGB channels in app/globals.css so that opacity
// modifiers (bg-fg/5, border-fg/15) resolve against the active theme.
const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "400px",
      },
      colors: {
        bg: channel("bg"),
        surface: channel("surface"),
        fg: channel("fg"),
        muted: channel("muted"),
        subtle: channel("subtle"),
        accent: {
          DEFAULT: channel("accent"),
          text: channel("accent-text"),
        },
        ok: channel("ok"),
      },
      borderColor: {
        DEFAULT: "rgb(var(--fg) / 0.1)",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
      },
      maxWidth: {
        page: "74rem",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
      },
    },
  },
};

export default config;
