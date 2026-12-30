import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import Text from "./Text";

const ErrorBanner = ({ message }: { message: string | null }) =>
  message ? (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      className="mb-3 flex-row items-center gap-3 rounded-control border border-ball bg-paper px-4 py-3"
    >
      <Ionicons name="alert-circle" size={22} color={Colors.ball} />
      <Text className="flex-1 text-sm font-semibold text-ink">{message}</Text>
    </View>
  ) : null;

export default ErrorBanner;
