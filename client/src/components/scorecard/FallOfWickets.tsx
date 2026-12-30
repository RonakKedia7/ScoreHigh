import type { InningsScorecard } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const FallOfWickets = ({ card }: { card: InningsScorecard }) => {
  if (card.fallOfWickets.length === 0) return null;
  return (
    <CardFrame title="Fall of Wickets">
      <View className="px-5 py-2">
        {card.fallOfWickets.map((fall) => (
          <View key={fall.wicket} className="border-b border-rule py-3">
            <View className="flex-row items-center justify-between">
              <Text
                numberOfLines={1}
                className="flex-1 pr-3 text-sm font-semibold text-ink"
              >
                {fall.batter.name}
              </Text>
              <Text className="text-sm font-semibold text-muted">
                {fall.runs}/{fall.wicket}
              </Text>
            </View>
            <View className="mt-1 flex-row items-center justify-between">
              <Text className="text-xs text-muted">{fall.overs} ov</Text>
              <Text className="text-xs font-bold text-muted">
                Partnership {fall.partnership.runs} ({fall.partnership.balls})
              </Text>
            </View>
          </View>
        ))}
      </View>
    </CardFrame>
  );
};

export default FallOfWickets;
