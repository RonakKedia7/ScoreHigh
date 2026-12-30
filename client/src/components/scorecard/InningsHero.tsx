import type { InningsScorecard } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const InningsHero = ({ card }: { card: InningsScorecard }) => (
  <CardFrame>
    <View className="p-5">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-xs font-bold text-muted">
            {card.round > 0 ? "Super Over" : "Innings"}
          </Text>
          <Text serif numberOfLines={1} className="mt-1 text-2xl text-ink">
            {card.battingTeamName}
          </Text>
        </View>
        <View className="items-center rounded-card bg-cream px-4 py-3">
          <Text className="text-xs font-bold text-muted">Run rate</Text>
          <Text className="mt-0.5 text-lg font-semibold text-ink">
            {(card.runRate ?? 0).toFixed(2)}
          </Text>
        </View>
      </View>
      <View className="mt-2 flex-row items-end">
        <Text className="text-score font-semibold text-ink">{card.runs}</Text>
        <Text className="ml-1 text-2xl font-semibold text-ball">
          /{card.wickets}
        </Text>
        <Text className="mb-2 ml-4 text-lg font-bold text-muted">
          ({card.overs})
        </Text>
      </View>
    </View>
  </CardFrame>
);

export default InningsHero;
