import { View } from "react-native";
import Field from "./Field";
import Text from "./Text";

type NumberRowProps = {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

/** A setting with a small number, in line with the switches. */
const NumberRow = ({
  label,
  hint,
  value,
  onChange,
  placeholder,
}: NumberRowProps) => (
  <View className="flex-row items-center justify-between gap-3 py-1">
    <View className="flex-1">
      <Text className="text-base text-ink">{label}</Text>
      {hint ? <Text className="mt-0.5 text-sm text-muted">{hint}</Text> : null}
    </View>
    <View className="w-[104px]">
      <Field
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        keyboardType="number-pad"
        returnKeyType="done"
        maxLength={2}
        textAlign="center"
        selectTextOnFocus
      />
    </View>
  </View>
);

export default NumberRow;
