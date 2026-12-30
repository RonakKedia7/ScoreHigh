import palette from "./palette.json";

export type ThemeName = keyof typeof palette;

/** Every colour in both themes. Tailwind reads its names from the same file. */
export const PALETTES = palette;

/** What reads the same everywhere, such as print, is always light. */
export const LIGHT = palette.light;
