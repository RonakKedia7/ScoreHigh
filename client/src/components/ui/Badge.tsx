import { View } from "react-native";
import Text from "./Text";

/** A short state worth noticing, such as a free hit. */
const Badge = ({ label }: { label: string }) => (
  <View className="rounded-full border border-brass bg-cream px-3 py-0.5">
    <Text className="text-xs font-semibold text-brassDark">{label}</Text>
  </View>
);

export default Badge;
