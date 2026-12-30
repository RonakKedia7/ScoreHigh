import { LINE_SCALE } from "@/constants/textScale";
import { View } from "react-native";
import Text from "./Text";

/** A short state worth noticing, such as a free hit. */
const Badge = ({ label }: { label: string }) => (
  <View
    accessible
    accessibilityLiveRegion="polite"
    className="rounded-plate border border-b-2 border-brass bg-paper px-3 py-0.5"
  >
    <Text
      maxFontSizeMultiplier={LINE_SCALE}
      className="text-xs font-semibold text-brassDark"
    >
      {label}
    </Text>
  </View>
);

export default Badge;
