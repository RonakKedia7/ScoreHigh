import BallMarker from "@/components/ui/BallMarker";
import type { Innings } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const BallTimeline = ({ innings }: { innings: Innings }) => {
  const latestFirst = innings.overs
    .map((over, index) => ({ over, number: index + 1 }))
    .reverse();
  return (
    <CardFrame title="Ball Timeline">
      <View className="p-4">
        {latestFirst.map(({ over, number }) => (
          <View key={number} className="mb-4 border-b border-rule/40 pb-4">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-ink">
                Over {number}
              </Text>
              <Text className="text-xs text-muted">
                {over.deliveries.reduce((sum, { runs }) => sum + runs, 0)} runs
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {over.deliveries.map((ball, index) => (
                <BallMarker key={index} ball={ball} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </CardFrame>
  );
};

export default BallTimeline;
