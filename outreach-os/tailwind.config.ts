import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // "Signal" palette — a control room for outreach, not a marketing page.
        ink: {
          950: "#0B0F14",
          900: "#10151C",
          800: "#161D27",
          700: "#1E2733",
          600: "#2B3644",
          500: "#3E4B5C",
        },
        mist: {
          400: "#8A97A8",
          300: "#AEB9C7",
          200: "#D3DAE3",
          100: "#EDF1F5",
        },
        signal: {
          DEFAULT: "#33E0A1", // status-green: "sent / live"
          dim: "#1F8F68",
        },
        amber: {
          DEFAULT: "#F5B942", // pending / attention
        },
        coral: {
          DEFAULT: "#FF6B5E", // errors / converted-highlight alt
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["'Inter'", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};

export default config;
