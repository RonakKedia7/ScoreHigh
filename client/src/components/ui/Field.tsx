import { Colors } from "@/constants/colors";
import { TextInput, type TextInputProps } from "react-native";

const Field = (props: TextInputProps) => (
  <TextInput
    placeholderTextColor={Colors.placeholder}
    cursorColor={Colors.primary.DEFAULT}
    selectionColor={Colors.primary.DEFAULT}
    className="rounded-2xl border border-border-light bg-background px-4 py-3 text-base text-text-primary"
    style={{ fontSize: 16 }}
    {...props}
  />
);

export default Field;
