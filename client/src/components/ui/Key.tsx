import { useColors } from "@/hooks/useTheme";
import { tapFeedback } from "@/utils/haptics";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { TIGHT_SCALE } from "@/constants/textScale";
import Text from "./Text";

const STYLES = {
  run: { box: "border-ruleDark bg-paper", text: "text-key text-ink" },
  boundary: { box: "border-pavilion bg-forest", text: "text-key text-ivory" },
  wicket: {
    box: "border-ballDark bg-ball",
    text: "text-sm min-[340px]:text-base text-ivory",
  },
  extra: {
    box: "border-ruleDark bg-cream",
    text: "text-sm min-[340px]:text-base text-brassDark",
  },
  tool: { box: "border-transparent", text: "text-xs text-ink" },
};

type KeyProps = {
  label: string;
  /** What a screen reader says, and what tests look for. */
  name: string;
  onPress: () => void;
  variant?: keyof typeof STYLES;
  /** Shown above the label. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Its size, such as h-16 flex-1. */
  className?: string;
};

/** A scoring key. It sinks onto its lower edge and gives a light tap. */
const Key = ({
  label,
  name,
  onPress,
  variant = "run",
  icon,
  className = "",
}: KeyProps) => {
  const colors = useColors();
  return (
    // The border shrinks by as much as the key moves, so nothing else shifts.
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPressIn={tapFeedback}
      onPress={onPress}
      className={`items-center justify-center rounded-control border border-b-[3px] px-0.5 active:translate-y-[2px] active:border-b active:opacity-80 ${STYLES[variant].box} ${className}`}
    >
      {icon ? <Ionicons name={icon} size={20} color={colors.ink} /> : null}
      <Text
        maxFontSizeMultiplier={TIGHT_SCALE}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        className={`font-semibold ${STYLES[variant].text}`}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export default Key;
