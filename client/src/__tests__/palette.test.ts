import { Colors } from "@/constants/colors";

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

type Name = keyof typeof Colors;
const TEXT_ON: Partial<Record<Name, Name[]>> = {
  ivory: ["ink", "muted", "forest", "ball", "brassDark"],
  paper: ["ink", "muted", "forest", "ball", "brassDark"],
  cream: ["ink", "muted", "forest", "ball", "brassDark"],
  pavilion: ["ivory", "brassLight"],
  forest: ["ivory"],
  ball: ["ivory"],
};

test.each(
  Object.entries(TEXT_ON).flatMap(([ground, texts]) =>
    texts.map((text) => [text, ground as Name] as const),
  ),
)("%s text is readable on %s", (text, ground) => {
  expect(contrast(Colors[text], Colors[ground])).toBeGreaterThanOrEqual(4.5);
});
