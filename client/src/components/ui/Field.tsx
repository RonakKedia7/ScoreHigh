import { SANS } from "@/constants/fonts";
import { LINE_SCALE } from "@/constants/textScale";
import { useColors } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import Text from "./Text";

type FieldProps = Omit<TextInputProps, "onFocus" | "onBlur" | "style"> & {
  /** Stays in view on the left, unlike the placeholder. */
  label?: string;
};

/** A line of the scorebook to write on. */
const Field = ({ label, ...props }: FieldProps) => {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View
      className={`flex-row items-center border-b-2 ${focused ? "border-leaf" : "border-edge"}`}
    >
      {label ? (
        <Text
          maxFontSizeMultiplier={LINE_SCALE}
          className="w-[72px] text-sm text-muted"
        >
          {label}
        </Text>
      ) : null}
      <TextInput
        // Once something is typed, the placeholder no longer names the field.
        accessibilityLabel={label ?? props.placeholder}
        placeholderTextColor={colors.muted}
        cursorColor={colors.leaf}
        selectionColor={colors.brass}
        className="min-h-[50px] flex-1 px-1 py-3 text-ink"
        style={{ fontFamily: SANS, fontSize: 17 }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {props.value || focused ? null : (
        <View pointerEvents="none" className="absolute right-1">
          <Ionicons name="pencil" size={16} color={colors.muted} />
        </View>
      )}
    </View>
  );
};

export default Field;
