import type { ReactNode } from "react";
import { Text, View } from "react-native";

const Card = ({ title, children }: { title?: string; children: ReactNode }) => (
  <View className="mb-4 rounded-3xl border border-border-light bg-surface px-4 py-4">
    {title ? (
      <Text
        accessibilityRole="header"
        className="mb-4 text-lg font-black text-text-primary"
      >
        {title}
      </Text>
    ) : null}
    {children}
  </View>
);

export default Card;
