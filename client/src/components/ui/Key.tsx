import { TIGHT_SCALE } from "@/constants/textScale";
import { useColors } from "@/hooks/useTheme";
import { tapFeedback } from "@/utils/haptics";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import Plate, { type PlateLook } from "./Plate";
import Text from "./Text";

const STYLES: Record<string, { look: PlateLook; text: string }> = {
  run: { look: "paper", text: "text-key text-ink" },
  boundary: { look: "green", text: "text-key text-ivory" },
  wicket: { look: "red", text: "text-sm min-[340px]:text-base text-ivory" },
  extra: {
    look: "cream",
    text: "text-sm min-[340px]:text-base text-brassDark",
  },
};

type KeyProps = {
  label: string;
  /** What a screen reader says, and what tests look for. */
  name: string;
  onPress: () => void;
  variant?: "run" | "boundary" | "wicket" | "extra";
  /** Its size, such as h-16 flex-1. */
  className?: string;
};

/** A scoring key. */
const Key = ({
  label,
  name,
  onPress,
  variant = "run",
  className = "",
}: KeyProps) => (
  <Plate
    deep
    look={STYLES[variant].look}
    accessibilityLabel={name}
    onPress={onPress}
    className={className}
    faceClassName="px-0.5"
  >
    <Text
      maxFontSizeMultiplier={TIGHT_SCALE}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.8}
      className={`font-semibold ${STYLES[variant].text}`}
    >
      {label}
    </Text>
  </Plate>
);

type ToolKeyProps = Omit<KeyProps, "variant"> & {
  icon: keyof typeof Ionicons.glyphMap;
};

/** A key beside the scoring ones. It is flat, so the scoring keys stand out. */
export const ToolKey = ({
  label,
  name,
  icon,
  onPress,
  className = "",
}: ToolKeyProps) => {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPressIn={tapFeedback}
      onPress={onPress}
      className={`items-center justify-center rounded-plate active:bg-cream ${className}`}
    >
      <Ionicons name={icon} size={20} color={colors.ink} />
      <Text
        maxFontSizeMultiplier={TIGHT_SCALE}
        numberOfLines={1}
        className="text-xs font-semibold text-ink"
      >
        {label}
      </Text>
    </Pressable>
  );
};

export default Key;
