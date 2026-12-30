import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import "@/global.css";

import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

import BrandSplash from "@/components/ui/BrandSplash";
import DialogHost from "@/components/ui/DialogHost";
import Theme from "@/components/ui/Theme";
import { FONTS } from "@/constants/fonts";
import { useColors } from "@/hooks/useTheme";
import { usePreferences } from "@/stores/usePreferences";
import { useSharing } from "@/stores/useSharing";
import { useFonts } from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { Appearance, AppState, Platform } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

SplashScreen.preventAutoHideAsync().catch(() => {});

// Shown in place of any screen that crashes.
export { default as ErrorBoundary } from "@/components/ui/CrashScreen";

export default function RootLayout() {
  const [loaded, error] = useFonts(FONTS);
  // If a font can't load, the phone's own font is good enough to score with.
  const ready = loaded || error !== null;

  const { page } = useColors();
  const appearance = usePreferences((s) => s.appearance);

  // The keyboard, the system bars and the window behind the screens match too.
  useEffect(() => {
    Appearance.setColorScheme(
      appearance === "system" ? "unspecified" : appearance,
    );
  }, [appearance]);
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(page).catch(() => {});
  }, [page]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Carries on with shared matches when the app opens or comes back.
  useEffect(() => {
    const { wake } = useSharing.getState();
    wake();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") wake();
    });
    return () => listener.remove();
  }, []);

  if (!ready) return null;

  return (
    <Theme>
      <StatusBar style="light" />
      <NavigationBar style="auto" />
      <KeyboardProvider>
        <ThemeProvider
          value={{
            ...DefaultTheme,
            colors: { ...DefaultTheme.colors, background: page },
          }}
        >
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: page },
              // Both slide and never fade: a fade shows the window through both
              // screens, which looks like a blink.
              animation: Platform.OS === "ios" ? "default" : "ios_from_right",
            }}
          />
        </ThemeProvider>
      </KeyboardProvider>
      <DialogHost />
      <BrandSplash />
    </Theme>
  );
}
