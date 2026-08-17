import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "var(--canvas-bg)",
          deep: "var(--canvas-bg-deep)",
        },
        card: {
          DEFAULT: "var(--card-bg)",
          soft: "var(--card-bg-soft)",
        },
        ink: {
          DEFAULT: "var(--ink)",
          soft: "var(--ink-soft)",
        },
        dock: {
          DEFAULT: "var(--dock-bg)",
          ink: "var(--dock-ink)",
        },
        instructions: {
          DEFAULT: "var(--accent-instructions)",
          ink: "var(--accent-instructions-ink)",
        },
        behaviour: {
          DEFAULT: "var(--accent-behaviour)",
          ink: "var(--accent-behaviour-ink)",
        },
        volume: {
          DEFAULT: "var(--accent-volume)",
          ink: "var(--accent-volume-ink)",
        },
        finished: {
          DEFAULT: "var(--accent-finished)",
          ink: "var(--accent-finished-ink)",
        },
        timer: {
          DEFAULT: "var(--accent-timer)",
          ink: "var(--accent-timer-ink)",
        },
        star: {
          filled: "var(--star-filled)",
          empty: "var(--star-empty)",
        },
      },
      fontFamily: {
        display: ["Baloo 2", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "22px",
      },
      boxShadow: {
        card: "0 12px 30px -10px rgba(0,0,0,0.35), 0 2px 6px rgba(0,0,0,0.12)",
        dock: "0 10px 34px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
