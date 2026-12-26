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
        navy: {
          DEFAULT: "#101C35",
          light: "#192A4D",
          deep: "#0B1325",
          muted: "#26385E",
        },
        gold: {
          DEFAULT: "#C7A66A",
          light: "#DAC08E",
          dark: "#A78649",
          soft: "#F5EFE1",
        },
        ivory: {
          DEFAULT: "#FAF8F3",
          warm: "#F3EFE6",
        },
        turquoise: {
          DEFAULT: "#4BB8B5",
          dark: "#328E8C",
          soft: "#E9F6F5",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 20px 50px -20px rgba(16, 28, 53, 0.16)",
        card: "0 10px 30px -15px rgba(16, 28, 53, 0.10)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.65s ease-out both",
        "fade-in": "fade-in 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
