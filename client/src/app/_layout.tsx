import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import "@/global.css";

import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

import DialogHost from "@/components/ui/DialogHost";
import { Colors } from "@/constants/colors";
import { FONTS } from "@/constants/fonts";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { Platform, View } from "react-native";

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

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <View className="flex-1 bg-ivory">
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.ivory },
          // iOS keeps its own slide, which follows the swipe back.
          animation: Platform.OS === "ios" ? "default" : "fade",
        }}
      />
      <DialogHost />
    </View>
  );
}
