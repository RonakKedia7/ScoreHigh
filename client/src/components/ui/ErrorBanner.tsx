import { Text, View } from "react-native";

const ErrorBanner = ({ message }: { message: string | null }) =>
  message ? (
    <View
      accessibilityRole="alert"
      className="mb-4 flex-row items-center gap-3 rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3"
    >
      <Text className="text-lg font-black text-danger">!</Text>
      <Text className="flex-1 text-sm font-semibold text-text-primary">
        {message}
      </Text>
    </View>
  ) : null;

export default ErrorBanner;
