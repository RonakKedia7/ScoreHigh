import plugin from "tailwindcss/plugin";
import app from "../client/tailwind.config.js";
import palette from "../client/src/constants/palette.json" with { type: "json" };

// The app's own colours, sizes and corners. See docs/design-system.md.

/** "#0F2E22" as "15 46 34", so that Tailwind can add an opacity. */
const channels = (hex) =>
  hex.match(/[0-9A-F]{2}/gi).map((pair) => parseInt(pair, 16)).join(" ");
const variables = (colors) =>
  Object.fromEntries(
    Object.entries(colors).map(([name, hex]) => [`--${name}`, channels(hex)]),
  );

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.tsx"],
  theme: {
    ...app.theme,
    fontFamily: {
      sans: ["Inter", "system-ui", "sans-serif"],
      // Digits come from Inter in headings too, as in the app.
      heading: ["Inter Digits", "Barlow Semi Condensed", "Inter", "sans-serif"],
    },
    extend: {
      keyframes: {
        drop: { from: { transform: "translateY(-60%)", opacity: 0 } },
        pop: { from: { transform: "scale(0.4)", opacity: 0 } },
      },
      animation: { drop: "drop 160ms ease-out", pop: "pop 140ms ease-out" },
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ":root": variables(palette.light),
        "@media (prefers-color-scheme: dark)": {
          ":root": variables(palette.dark),
        },
      }),
    ),
  ],
};
