import { Colors } from "@/constants/colors";
import { SANS } from "@/constants/fonts";
import { useState } from "react";
import { TextInput, type TextInputProps } from "react-native";

type FieldProps = Omit<TextInputProps, "onFocus" | "onBlur" | "style">;

const Field = (props: FieldProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      // Once something is typed, the placeholder no longer names the field.
      accessibilityLabel={props.placeholder}
      placeholderTextColor={Colors.muted}
      cursorColor={Colors.forest}
      selectionColor={Colors.brass}
      className={`min-h-[52px] rounded-control border bg-paper px-4 py-3 text-ink ${
        focused ? "border-forest" : "border-ruleDark"
      }`}
      style={{ fontFamily: SANS, fontSize: 16 }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    />
  );
};

export default Field;
