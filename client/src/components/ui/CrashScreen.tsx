import { useMatchStore } from "@/stores/useMatchStore";
import type { ErrorBoundaryProps } from "expo-router";
import { Text, View } from "react-native";
import Button from "./Button";

/** Replaces a crashed screen, so the scorer has a way back to the match. */
const CrashScreen = ({ error, retry }: ErrorBoundaryProps) => (
  <View className="flex-1 justify-center bg-background px-6">
    <Text
      accessibilityRole="header"
      className="text-2xl font-black text-text-primary"
    >
      Something went wrong
    </Text>
    <Text className="mt-3 text-base text-text-secondary">
      Your match is saved up to the last ball you recorded.
    </Text>
    <Text selectable className="mb-6 mt-3 text-xs text-text-tertiary">
      {error.message}
    </Text>
    <View className="gap-3">
      <Button label="Try Again" onPress={retry} />
      <Button
        label="Back to Matches"
        variant="plain"
        onPress={() => {
          // With no match open, every match screen goes back to the list.
          useMatchStore.getState().closeMatch();
          retry();
        }}
      />
    </View>
  </View>
);

export default CrashScreen;
