const { light } = require("./src/constants/palette.json");

// ui/Theme gives each name its light or dark value while the app runs.
const colors = Object.fromEntries(
  Object.keys(light).map((name) => [
    name,
    `rgb(var(--${name}) / <alpha-value>)`,
  ]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    // These replace Tailwind's own scales, so a value outside the design
    // system has no effect. See docs/design-system.md.
    colors: {
      transparent: "transparent",
      ...colors,
    },
    fontSize: {
      xs: ["13px", "18px"],
      sm: ["14px", "20px"],
      base: ["16px", "22px"],
      lg: ["18px", "24px"],
      xl: ["22px", "28px"],
      "2xl": ["32px", "38px"],
      key: ["26px", "32px"],
      "score-sm": ["48px", "54px"],
      score: ["64px", "70px"],
    },
    fontWeight: { normal: "400", semibold: "600", bold: "700" },
    borderRadius: {
      none: "0px",
      plate: "8px",
      control: "10px",
      card: "14px",
      full: "9999px",
    },
    boxShadow: { card: "0 6px 18px rgba(15, 46, 34, 0.14)", none: "none" },
  },
  plugins: [],
};
