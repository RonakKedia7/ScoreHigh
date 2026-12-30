import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "@/global.css";

import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

import { Colors } from "@/constants/colors";
import { View } from "react-native";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// Shown in place of any screen that crashes.
export { default as ErrorBoundary } from "@/components/ui/CrashScreen";

export default function RootLayout() {
  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: Colors.background,
          },
          animation: "none",
        }}
      />
    </View>
  );
}
