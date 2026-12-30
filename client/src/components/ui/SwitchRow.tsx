import { Colors } from "@/constants/colors";
import { Switch, View } from "react-native";
import Text from "./Text";

type SwitchRowProps = {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

const SwitchRow = ({ label, hint, value, onChange }: SwitchRowProps) => (
  <View className="min-h-[48px] flex-row items-center justify-between gap-3 py-1">
    <View className="flex-1">
      <Text className="text-base text-ink">{label}</Text>
      {hint ? <Text className="mt-0.5 text-sm text-muted">{hint}</Text> : null}
    </View>
    <Switch
      accessibilityLabel={label}
      accessibilityHint={hint}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: Colors.ruleDark, true: Colors.forest }}
      ios_backgroundColor={Colors.ruleDark}
      thumbColor={Colors.paper}
    />
  </View>
);

export default SwitchRow;
