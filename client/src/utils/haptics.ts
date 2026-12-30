import { usePreferences } from "@/stores/usePreferences";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/** A light tap for anything that clicks, unless it's switched off in Settings. */
export const tapFeedback = () => {
  if (!usePreferences.getState().vibration) return;
  // The Android call needs no vibration permission, which the app blocks.
  const tap =
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Keyboard_Tap)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  tap.catch(() => {});
};
