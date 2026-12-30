import { useColors } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import Text from "./Text";

type ListRowProps = {
  label: string;
  hint?: string;
  /** Figures on the right, before the arrow. */
  value?: string;
  /** What a screen reader says, if the label isn't enough. */
  name?: string;
  danger?: boolean;
  onPress: () => void;
};

/** One line of a list that leads somewhere or does something. */
const ListRow = ({
  label,
  hint,
  value,
  name = label,
  danger = false,
  onPress,
}: ListRowProps) => {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={hint}
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 border-b border-rule py-2.5 active:bg-cream"
    >
      <View className="flex-1">
        <Text
          className={`text-base font-semibold ${danger ? "text-danger" : "text-ink"}`}
        >
          {label}
        </Text>
        {hint ? (
          <Text className="mt-0.5 text-sm text-muted">{hint}</Text>
        ) : null}
      </View>
      {value ? <Text className="text-base text-muted">{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
};

export default ListRow;
