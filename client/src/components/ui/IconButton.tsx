import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
};

const IconButton = ({
  icon,
  label,
  onPress,
  color = Colors.ivory,
}: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    className="active:opacity-60 size-11 items-center justify-center rounded-full"
  >
    <Ionicons name={icon} size={22} color={color} />
  </Pressable>
);

export default IconButton;
