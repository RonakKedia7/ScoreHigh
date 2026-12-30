import { PALETTES, type ThemeName } from "@/constants/colors";
import { usePreferences } from "@/stores/usePreferences";
import { useColorScheme } from "react-native";

/** The theme to draw with: the one picked in Settings, or else the phone's. */
export const useTheme = (): ThemeName => {
  const phone = useColorScheme();
  const appearance = usePreferences((s) => s.appearance);
  if (appearance !== "system") return appearance;
  return phone === "dark" ? "dark" : "light";
};

/** Colours for props that can't take a class name, such as an icon's. */
export const useColors = () => PALETTES[useTheme()];
