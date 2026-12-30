import type { InningsScorecard } from "@/domain";
import { Text, View } from "react-native";
import CardFrame from "./CardFrame";

const InningsHero = ({ card }: { card: InningsScorecard }) => (
  <CardFrame>
    <View className="p-card">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-[11px] font-bold tracking-[2px] text-text-tertiary">
            {card.round > 0 ? "SUPER OVER" : "INNINGS"}
          </Text>
          <Text
            numberOfLines={1}
            className="mt-1 text-3xl font-black text-text-primary"
          >
            {card.battingTeamName}
          </Text>
        </View>
        <View className="items-center rounded-card bg-surfaceSecondary px-4 py-3">
          <Text className="text-[10px] font-bold text-text-tertiary">
            RUN RATE
          </Text>
          <Text className="mt-0.5 text-xl font-black text-text-primary">
            {(card.runRate ?? 0).toFixed(2)}
          </Text>
        </View>
      </View>
      <View className="mt-2 flex-row items-end">
        <Text className="text-[58px] font-black leading-[62px] text-text-primary">
          {card.runs}
        </Text>
        <Text className="ml-1 text-[38px] font-black leading-[44px] text-danger">
          /{card.wickets}
        </Text>
        <Text className="mb-2 ml-4 text-xl font-bold text-text-secondary">
          ({card.overs})
        </Text>
      </View>
    </View>
  </CardFrame>
);

export default InningsHero;
