import { LIGHT } from "@/constants/colors";
import { SANS } from "@/constants/fonts";
import { TIGHT_SCALE } from "@/constants/textScale";
import { useColors } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { TextInput, View } from "react-native";
import Plate from "./Plate";

type StepperProps = {
  label: string;
  /** Kept as text, because it can be typed as well. */
  value: string;
  onChange: (value: string) => void;
  /** What an empty value means. */
  placeholder: string;
  min: number;
  max: number;
  /** One step below the least number empties it. */
  canBeEmpty?: boolean;
};

/** A small whole number on a board plate, between a minus and a plus. */
const Stepper = ({
  label,
  value,
  onChange,
  placeholder,
  min,
  max,
  canBeEmpty = false,
}: StepperProps) => {
  const colors = useColors();
  const number = /^\d+$/.test(value.trim()) ? Number(value) : null;

  const step = (by: 1 | -1) => {
    if (number === null) return by === 1 ? onChange(String(min)) : undefined;
    if (by === -1 && number <= min && canBeEmpty) return onChange("");
    onChange(String(Math.min(max, Math.max(min, number + by))));
  };
  const button = (by: 1 | -1) => (
    <Plate
      accessibilityLabel={`${label}, one ${by === 1 ? "more" : "fewer"}`}
      onPress={() => step(by)}
      className="h-12 w-11"
    >
      <Ionicons
        name={by === 1 ? "add" : "remove"}
        size={22}
        color={colors.ink}
      />
    </Plate>
  );

  return (
    <View className="flex-row items-center gap-1.5">
      {button(-1)}
      <View className="h-12 w-[76px] justify-center rounded-plate border border-ruleDark bg-board">
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={LIGHT.brassLight}
          cursorColor={LIGHT.brassLight}
          selectionColor={LIGHT.brass}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={2}
          maxFontSizeMultiplier={TIGHT_SCALE}
          selectTextOnFocus
          className="h-full p-0 text-ivory"
          style={{
            fontFamily: SANS,
            textAlign: "center",
            fontWeight: value ? "700" : "400",
            fontSize: value ? 22 : 15,
          }}
        />
      </View>
      {button(1)}
    </View>
  );
};

export default Stepper;
