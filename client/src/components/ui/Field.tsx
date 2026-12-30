import { SANS } from "@/constants/fonts";
import { useColors } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";

type FieldProps = Omit<TextInputProps, "onFocus" | "onBlur" | "style">;

/** A line of the scorebook to write on. */
const Field = (props: FieldProps) => {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View
      className={`flex-row items-center border-b-2 ${focused ? "border-leaf" : "border-edge"}`}
    >
      <TextInput
        // Once something is typed, the placeholder no longer names the field.
        accessibilityLabel={props.placeholder}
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
