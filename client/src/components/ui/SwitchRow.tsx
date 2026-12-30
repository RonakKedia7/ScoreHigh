import { TIGHT_SCALE } from "@/constants/textScale";
import { tapFeedback } from "@/utils/haptics";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import Text from "./Text";

type SwitchRowProps = {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** How far the plate slides: half the slot. */
const TRAVEL = 44;

/** A setting that is on or off, shown by a plate that slides in its slot. */
const SwitchRow = ({ label, hint, value, onChange }: SwitchRowProps) => {
  const slide = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: withTiming(value ? TRAVEL : 0, { duration: 130 }) },
      ],
    }),
    [value],
  );
  return (
    // The whole row can be pressed, so the thumb needs no aim.
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      onPressIn={tapFeedback}
      onPress={() => onChange(!value)}
      className="min-h-[56px] flex-row items-center justify-between gap-3 border-b border-rule py-2 active:opacity-80"
    >
      <View className="flex-1">
        <Text className="text-base text-ink">{label}</Text>
        {hint ? (
          <Text className="mt-0.5 text-sm text-muted">{hint}</Text>
        ) : null}
      </View>
      <View className="h-11 w-[96px] rounded-control border border-rule border-t-[3px] border-t-ruleDark bg-tray p-[2px]">
        <Animated.View style={[{ width: 46, height: 36 }, slide]}>
          <View
            className={`absolute inset-x-0 bottom-0 top-2 rounded-plate ${value ? "bg-forestEdge" : "bg-edge"}`}
          />
          <View
            className={`h-[33px] items-center justify-center rounded-plate border ${
              value ? "border-forestEdge bg-forest" : "border-ruleDark bg-paper"
            }`}
          >
            <Text
              maxFontSizeMultiplier={TIGHT_SCALE}
              className={`text-sm font-semibold ${value ? "text-ivory" : "text-muted"}`}
            >
              {value ? "On" : "Off"}
            </Text>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  );
};

export default SwitchRow;
