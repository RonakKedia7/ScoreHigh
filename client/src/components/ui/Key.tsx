import { Pressable } from "react-native";
import { tapFeedback } from "@/utils/haptics";
import Text from "./Text";

const STYLES = {
  run: { box: "border-ruleDark bg-paper", text: "text-xl text-ink" },
  boundary: { box: "border-pavilion bg-forest", text: "text-xl text-ivory" },
  wicket: { box: "border-ballDark bg-ball", text: "text-base text-ivory" },
  extra: { box: "border-ruleDark bg-cream", text: "text-base text-brassDark" },
  tool: { box: "border-rule bg-ivory", text: "text-xs text-ink" },
};

type KeyProps = {
  label: string;
  /** What a screen reader says, and what tests look for. */
  name: string;
  onPress: () => void;
  variant?: keyof typeof STYLES;
  /** Its size, such as h-16 flex-1. */
  className?: string;
};

/** A scoring key. It sinks onto its lower edge and gives a light tap. */
const Key = ({
  label,
  name,
  onPress,
  variant = "run",
  className = "",
}: KeyProps) => (
  // The border shrinks by as much as the key moves, so nothing else shifts.
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={name}
    onPressIn={tapFeedback}
    onPress={onPress}
    className={`border-b-[3px] active:translate-y-[2px] active:border-b active:opacity-80 items-center justify-center rounded-control border ${STYLES[variant].box} ${className}`}
  >
    <Text
      maxFontSizeMultiplier={1.1}
      numberOfLines={1}
      className={`font-semibold ${STYLES[variant].text}`}
    >
      {label}
    </Text>
  </Pressable>
);

export default Key;
