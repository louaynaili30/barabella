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
        blush: {
          50: "#FFF2F5",
          100: "#FDE2E9",
          200: "#FAC6D5",
          300: "#F5A0B8",
          400: "#EB7598",
          500: "#DC4E78",
          600: "#BD355E",
          700: "#9A274A",
        },
        nude: {
          50: "#FDF8FA",
          100: "#F8ECEF",
          200: "#EEDCE1",
          300: "#DFC3CB",
        },
        gold: {
          300: "#E8D09A",
          400: "#D4B06A",
          500: "#B88E42",
          600: "#96702D",
        },
        cocoa: {
          700: "#5E4348",
          800: "#412A2F",
          900: "#28171B",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 32px -10px rgba(220, 78, 120, 0.22)",
        rose: "0 14px 34px -8px rgba(220, 78, 120, 0.30)",
        gold: "0 8px 24px -8px rgba(184, 142, 66, 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
