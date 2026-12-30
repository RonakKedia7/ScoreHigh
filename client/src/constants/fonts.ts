import { BarlowSemiCondensed_600SemiBold } from "@expo-google-fonts/barlow-semi-condensed/600SemiBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";

export const SANS = "Inter";
/** Narrow, like a scoreboard, so long team names fit. */
export const HEADING = "Barlow Semi Condensed";

/** Bundled with the app, so they load without a connection. */
export const FONTS = [
  {
    fontFamily: SANS,
    fontDefinitions: [
      { path: Inter_400Regular, weight: 400 as const },
      { path: Inter_600SemiBold, weight: 600 as const },
      { path: Inter_700Bold, weight: 700 as const },
    ],
  },
  {
    fontFamily: HEADING,
    fontDefinitions: [
      { path: BarlowSemiCondensed_600SemiBold, weight: 600 as const },
    ],
  },
];
