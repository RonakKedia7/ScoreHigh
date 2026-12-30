import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { LibreCaslonText_400Regular } from "@expo-google-fonts/libre-caslon-text/400Regular";

export const SANS = "Inter";
export const SERIF = "Libre Caslon Text";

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
    fontFamily: SERIF,
    fontDefinitions: [
      { path: LibreCaslonText_400Regular, weight: 400 as const },
    ],
  },
];
