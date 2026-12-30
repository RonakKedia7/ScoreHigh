import { PALETTES } from "@/constants/colors";
import { useTheme } from "@/hooks/useTheme";
import { vars } from "nativewind";
import type { ReactNode } from "react";
import { View } from "react-native";

/** "#0F2E22" as "15 46 34", so that classes can add their own opacity. */
const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ");

const variablesOf = (palette: (typeof PALETTES)["light"]) =>
  vars(
    Object.fromEntries(
      Object.entries(palette).map(([name, hex]) => [
        `--${name}`,
        channels(hex),
      ]),
    ),
  );

const THEMES = {
  light: variablesOf(PALETTES.light),
  dark: variablesOf(PALETTES.dark),
};

/** Gives every colour class below it the light or dark value. */
const Theme = ({ children }: { children: ReactNode }) => (
  <View style={[{ flex: 1 }, THEMES[useTheme()]]}>{children}</View>
);

export default Theme;
