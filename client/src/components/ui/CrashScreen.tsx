import { useMatchStore } from "@/stores/useMatchStore";
import type { ErrorBoundaryProps } from "expo-router";
import { View } from "react-native";
import Button from "./Button";
import Header from "./Header";
import Text from "./Text";
import Theme from "./Theme";

/** Replaces a crashed screen, so the scorer has a way back to the match. */
const CrashScreen = ({ error, retry }: ErrorBoundaryProps) => (
  <Theme>
    <View className="flex-1 bg-page">
      <Header title="Something went wrong" />
      <View className="flex-1 justify-center px-6">
        <Text className="text-lg text-ink">
          Your match is saved up to the last ball you recorded.
        </Text>
        <Text selectable className="mb-6 mt-3 text-sm text-muted">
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
    </View>
  </Theme>
);

export default CrashScreen;
