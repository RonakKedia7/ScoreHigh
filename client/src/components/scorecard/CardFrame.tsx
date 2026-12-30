import type { ReactNode } from "react";
import { Text, View } from "react-native";

type CardFrameProps = {
  title?: string;
  value?: string | number;
  children: ReactNode;
};

const CardFrame = ({ title, value, children }: CardFrameProps) => (
  <View className="mx-4 mt-4 overflow-hidden rounded-card border border-border-light bg-surface">
    {title ? (
      <View className="flex-row items-center justify-between border-b border-border-light bg-surfaceSecondary px-5 py-3">
        <Text className="text-[11px] font-black uppercase tracking-[1px] text-text-secondary">
          {title}
        </Text>
        {value !== undefined ? (
          <Text className="text-lg font-black text-text-primary">{value}</Text>
        ) : null}
      </View>
    ) : null}
    {children}
  </View>
);

export default CardFrame;
