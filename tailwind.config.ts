import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0A0D12",
          900: "#0F1319",
          850: "#131820",
          800: "#181F29",
          700: "#212A37",
          600: "#2C3847",
          500: "#42536A",
          400: "#647389",
          300: "#8B96A7",
          200: "#B7BFC9",
          100: "#E4E7EC",
        },
        signal: {
          DEFAULT: "#4C8DFF",
          dim: "#3A6FCC",
          bright: "#7BAAFF",
        },
        status: {
          safe: "#3FB68B",
          warning: "#E0A93E",
          critical: "#E0585E",
          cancelled: "#6B7688",
          pending: "#C99A3F",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jbmono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "10px",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 1px 2px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
