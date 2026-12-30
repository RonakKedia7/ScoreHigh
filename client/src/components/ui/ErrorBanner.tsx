import { useColors } from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import Text from "./Text";

const ErrorBanner = ({ message }: { message: string | null }) => {
  const colors = useColors();
  return message ? (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      className="mb-3 flex-row items-center gap-3 rounded-plate border border-b-4 border-danger bg-paper px-4 py-3"
    >
      <Ionicons name="alert-circle" size={22} color={colors.danger} />
      <Text className="flex-1 text-sm font-semibold text-ink">{message}</Text>
    </View>
  ) : null;
};

export default ErrorBanner;
