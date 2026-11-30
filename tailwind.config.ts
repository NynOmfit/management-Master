import type { Config } from "tailwindcss";

// "Family ledger" palette: warm paper, forest and olive inks, terracotta accents.
// Text colours below meet WCAG AA (4.5:1) on both parchment and linen.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: "#F4EDE0", // page background
        linen: "#FBF7F0", // cards, inputs
        sand: { DEFAULT: "#E3D5BE", deep: "#D6C3A3" }, // borders, dividers
        walnut: "#3B2F2A", // main text
        bark: "#6E5F55", // secondary text
        forest: { DEFAULT: "#2F4A3A", dark: "#243A2D", tint: "#DCE7DC" }, // primary
        olive: { DEFAULT: "#5C6A3C", tint: "#E6E9D5" },
        terracotta: { DEFAULT: "#A0522D", dark: "#8A4424", tint: "#F6E3D6" }, // warm accent
        clay: { DEFAULT: "#7A4E1E", tint: "#F3E5CC" }, // "pending"
        rust: { DEFAULT: "#9C3D2E", tint: "#F4DCD6" }, // errors (used gently)
        brass: { DEFAULT: "#8A6A3A", light: "#B08D57" }, // rules and ornaments
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Tiro Devanagari Marathi"', "Georgia", "serif"],
        sans: ["Mukta", '"Noto Sans Devanagari"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(59,47,42,0.06), 0 2px 8px rgba(59,47,42,0.05)",
        lift: "0 2px 4px rgba(59,47,42,0.08), 0 8px 20px rgba(59,47,42,0.08)",
      },
      borderRadius: { xl: "0.875rem", "2xl": "1.125rem" },
    },
  },
  plugins: [],
};

export default config;
