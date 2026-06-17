import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "360px",
        "3xl": "1920px",
        "4xl": "2560px",
        fold: { raw: "(max-width: 280px)" },
        tv: { raw: "(min-width: 3840px)" },
        touch: { raw: "(hover: none) and (pointer: coarse)" },
        stylus: { raw: "(hover: none) and (pointer: fine)" },
      },
      colors: {
        background: "var(--bg-primary)",
        surface: "var(--bg-secondary)",
        border: "var(--border)",
        foreground: "var(--text-primary)",
        muted: "var(--text-muted)",
        blueAccent: "var(--accent-primary)",
        indigoGlow: "var(--accent-glow)",
        greenAccent: "var(--accent-green)",
      },
      fontFamily: {
        sans: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        "blue-glow": "0 0 30px rgba(59, 130, 246, 0.12)",
        "green-glow": "0 0 28px rgba(16, 185, 129, 0.18)",
      },
      keyframes: {
        blink: {
          "0%, 45%": { opacity: "1" },
          "46%, 100%": { opacity: "0" },
        },
        "slow-pulse": {
          "0%, 100%": { opacity: "0.65" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        "slow-pulse": "slow-pulse 3s ease-in-out infinite",
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("light", ".light &");
    }),
  ],
};

export default config;
