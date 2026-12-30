import { LOGO_SVG } from "@/constants/logo";
import { readFileSync } from "fs";
import { LIGHT, PALETTES } from "@/constants/colors";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

type Name = keyof typeof LIGHT;
const ON_PAGE: Name[] = ["ink", "muted", "leaf", "danger", "brassDark"];
const TEXT_ON: Partial<Record<Name, Name[]>> = {
  page: ON_PAGE,
  sheet: ON_PAGE,
  paper: ON_PAGE,
  cream: ON_PAGE,
  pavilion: ["ivory", "brassLight"],
  forest: ["ivory"],
  ball: ["ivory"],
  board: ["ivory", "brassLight"],
};
const PAIRS = Object.entries(TEXT_ON).flatMap(([ground, texts]) =>
  texts.map((text) => [text, ground as Name] as const),
);

describe.each(["light", "dark"] as const)("%s theme", (theme) => {
  const colors = PALETTES[theme];
  test.each(PAIRS)("%s text is readable on %s", (text, ground) => {
    expect(contrast(colors[text], colors[ground])).toBeGreaterThanOrEqual(4.5);
  });
});

test("both themes have the same colours", () => {
  expect(Object.keys(PALETTES.dark)).toEqual(Object.keys(LIGHT));
});

test("the logo in the app is the one in the brand folder", () => {
  expect(readFileSync("assets/brand/mark.svg", "utf8").trim()).toBe(LOGO_SVG);
});
