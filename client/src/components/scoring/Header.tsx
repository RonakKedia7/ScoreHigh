import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  highlight?: boolean;
};

const IconButton = ({ icon, label, onPress, highlight }: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => ({
      opacity: pressed ? 0.8 : 1,
      transform: [{ scale: pressed ? 0.96 : 1 }],
    })}
    className={`size-11 items-center justify-center rounded-full ${
      highlight ? "bg-primary-500" : ""
    }`}
  >
    <Ionicons
      name={icon}
      size={highlight ? 18 : 22}
      color={highlight ? Colors.text.inverse : Colors.text.primary}
    />
  </Pressable>
);

const Header = () => {
  const router = useRouter();
  return (
    <View className="flex-row items-center border border-border-light bg-surface px-4 py-3">
      <IconButton
        icon="arrow-back"
        label="Back to matches"
        onPress={() => router.dismissTo("/")}
      />
      <View className="flex-1" />
      <IconButton
        icon="ellipsis-horizontal"
        label="More options"
        onPress={() => router.push("/match-options")}
      />
      <View className="w-3" />
      <IconButton
        icon="stats-chart"
        label="Scorecard"
        highlight
        onPress={() => router.push("/scorecard")}
      />
    </View>
  );
};

export default Header;
