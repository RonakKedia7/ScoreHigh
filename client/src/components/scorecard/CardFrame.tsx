import type { ReactNode } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type CardFrameProps = {
  title?: string;
  value?: string | number;
  children: ReactNode;
};

const CardFrame = ({ title, value, children }: CardFrameProps) => (
  <View className="mx-4 mt-4 overflow-hidden rounded-card border border-rule bg-paper">
    {title ? (
      <View className="flex-row items-center justify-between border-b border-rule bg-cream px-5 py-3">
        <Text className="text-xs font-semibold text-muted">{title}</Text>
        {value !== undefined ? (
          <Text className="text-lg font-semibold text-ink">{value}</Text>
        ) : null}
      </View>
    ) : null}
    {children}
  </View>
);

export default CardFrame;
