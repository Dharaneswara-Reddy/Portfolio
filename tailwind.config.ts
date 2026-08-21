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
        fine: { raw: "(hover: hover) and (pointer: fine)" },
      },
      colors: {
        void: "var(--bg-void)",
        panel: "var(--bg-panel)",
        hairline: "var(--border-hairline)",
        foreground: "var(--text-primary)",
        muted: "var(--text-muted)",
        cyanAccent: "var(--accent-cyan)",
        indigoAccent: "var(--accent-indigo)",
        violetAccent: "var(--accent-violet)",
      },
      fontFamily: {
        sans: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      transitionDuration: {
        400: "400ms",
      },
      keyframes: {
        // Expanding ring on an interactive body's screen marker.
        "marker-ping": {
          "0%": { transform: "scale(1)", opacity: "0.7" },
          "70%": { transform: "scale(2.1)", opacity: "0" },
          "100%": { transform: "scale(2.1)", opacity: "0" },
        },
        // Travelling highlight down the scroll-hint rule.
        "scroll-hint": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(300%)" },
        },
      },
      animation: {
        "marker-ping": "marker-ping 2.6s cubic-bezier(0, 0, 0.2, 1) infinite",
        "scroll-hint": "scroll-hint 2.4s ease-in-out infinite",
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
