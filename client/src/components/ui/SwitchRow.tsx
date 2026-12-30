import { Colors } from "@/constants/colors";
import { Switch, Text, View } from "react-native";

type SwitchRowProps = {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

const SwitchRow = ({ label, hint, value, onChange }: SwitchRowProps) => (
  <View className="flex-row items-center justify-between gap-3 py-1">
    <View className="flex-1">
      <Text className="text-base font-medium text-text-primary">{label}</Text>
      {hint ? (
        <Text className="mt-0.5 text-xs text-text-secondary">{hint}</Text>
      ) : null}
    </View>
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{
        false: Colors.border.DEFAULT,
        true: Colors.primary.DEFAULT,
      }}
      thumbColor={Colors.text.primary}
    />
  </View>
);

export default SwitchRow;
