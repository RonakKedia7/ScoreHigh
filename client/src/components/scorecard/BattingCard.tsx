import {
  batterLabel,
  BATTING_COLUMNS,
  rateText,
  StatHeader,
  StatValues,
} from "@/components/scoring/StatRow";
import type { InningsScorecard } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const BattingCard = ({ card }: { card: InningsScorecard }) => (
  <CardFrame>
    <StatHeader
      title="Batting"
      columns={BATTING_COLUMNS}
      className="border-b border-rule bg-cream px-5 py-3"
    />
    {card.batting.map((batter) => {
      const isOut = batter.status === "out" || batter.status === "retiredOut";
      return (
        <View
          key={batter.player.id}
          accessible
          accessibilityLabel={batterLabel(batter, batter.statusText)}
          className={`flex-row items-center border-b border-rule px-5 py-4 ${
            isOut ? "bg-cream/40" : ""
          }`}
        >
          <View className="flex-1 pr-3">
            <Text
              numberOfLines={1}
              className={`text-base font-bold ${
                isOut ? "text-muted" : "text-ink"
              }`}
            >
              {batter.player.name}
            </Text>
            <Text
              numberOfLines={2}
              className={`mt-1 text-xs ${isOut ? "text-muted" : "text-forest"}`}
            >
              {batter.statusText}
            </Text>
          </View>
          <StatValues
            values={[
              batter.runs,
              batter.balls,
              batter.fours,
              batter.sixes,
              rateText(batter.strikeRate),
            ]}
          />
        </View>
      );
    })}
    {card.didNotBat.length > 0 ? (
      <Text className="px-5 py-3 text-xs text-muted">
        Did not bat: {card.didNotBat.map(({ name }) => name).join(", ")}
      </Text>
    ) : null}
  </CardFrame>
);

export default BattingCard;
