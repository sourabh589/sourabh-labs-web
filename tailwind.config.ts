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
        olive: {
          DEFAULT: "#606C38",
          50: "#F4F6EE",
          100: "#E6EBD7",
          200: "#CDD7B0",
          300: "#AEBD82",
          400: "#8EA358",
          500: "#606C38",
          600: "#4F5A2E",
          700: "#3E4724",
          800: "#2F361C",
          900: "#202513",
        },
        forest: {
          DEFAULT: "#283618",
          50: "#EEF2E9",
          100: "#D7E0CD",
          200: "#B2C49F",
          300: "#8AA66E",
          400: "#638444",
          500: "#46602D",
          600: "#354921",
          700: "#283618",
          800: "#1D2811",
          900: "#131B0B",
          950: "#0B1006",
        },
        cream: {
          DEFAULT: "#FEFAE0",
          50: "#FFFEF7",
          100: "#FEFAE0",
          200: "#FBF3C2",
          300: "#F5E79D",
          400: "#EBD573",
        },
        sand: {
          DEFAULT: "#DDA15E",
          50: "#FDF7EF",
          100: "#F9EBD9",
          200: "#F2D4B0",
          300: "#E9BA84",
          400: "#DDA15E",
          500: "#CB843B",
          600: "#A86222",
        },
        burnt: {
          DEFAULT: "#BC6C25",
          50: "#FCF4EC",
          100: "#F7E4D1",
          200: "#EFC59F",
          300: "#E4A068",
          400: "#D67E3B",
          500: "#BC6C25",
          600: "#9E561B",
          700: "#7F4315",
        },
        surface: "#FEFAE0",
        ink: "#283618",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        brand: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        glass: "1.25rem",
        "glass-lg": "1.75rem",
      },
      boxShadow: {
        "glass-light":
          "0 10px 34px rgba(40, 54, 24, 0.09), inset 0 1px 0 rgba(255, 254, 247, 0.85)",
        "glass-light-hover":
          "0 18px 46px rgba(40, 54, 24, 0.14), inset 0 1px 0 rgba(255, 254, 247, 0.95)",
        "glow-olive": "0 0 24px rgba(96, 108, 56, 0.32)",
        "glow-burnt": "0 0 24px rgba(188, 108, 37, 0.36)",
      },
      keyframes: {
        blobFloat: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(26px, -30px, 0) scale(1.06)" },
          "66%": { transform: "translate3d(-20px, 24px, 0) scale(0.95)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "blob-slow": "blobFloat 22s ease-in-out infinite",
        "blob-medium": "blobFloat 17s ease-in-out infinite reverse",
        shimmer: "shimmer 1.8s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
