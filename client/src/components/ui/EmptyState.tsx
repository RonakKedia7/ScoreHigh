import { View } from "react-native";
import Text from "./Text";

type EmptyStateProps = { title: string; message: string };

const EmptyState = ({ title, message }: EmptyStateProps) => (
  <View className="items-center px-6 py-14">
    {/* Three stumps and their bails. */}
    <View className="mb-6 items-center">
      <View className="mb-0.5 h-1 w-9 rounded-full bg-brass" />
      <View className="flex-row gap-2.5">
        {[0, 1, 2].map((stump) => (
          <View key={stump} className="h-12 w-1.5 rounded-full bg-forest" />
        ))}
      </View>
      <View className="h-px w-24 bg-ruleDark" />
    </View>
    <Text serif className="text-center text-xl text-ink">
      {title}
    </Text>
    <Text className="mt-2 text-center text-base text-muted">{message}</Text>
  </View>
);

export default EmptyState;
