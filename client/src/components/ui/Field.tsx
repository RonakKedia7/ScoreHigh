import { SANS } from "@/constants/fonts";
import { useColors } from "@/hooks/useTheme";
import { useState } from "react";
import { TextInput, type TextInputProps } from "react-native";

type FieldProps = Omit<TextInputProps, "onFocus" | "onBlur" | "style">;

const Field = (props: FieldProps) => {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      // Once something is typed, the placeholder no longer names the field.
      accessibilityLabel={props.placeholder}
      placeholderTextColor={colors.muted}
      cursorColor={colors.leaf}
      selectionColor={colors.brass}
      className={`min-h-[52px] rounded-control border bg-paper px-4 py-3 text-ink ${
        focused ? "border-leaf" : "border-ruleDark"
      }`}
      style={{ fontFamily: SANS, fontSize: 16 }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    />
  );
};

export default Field;
