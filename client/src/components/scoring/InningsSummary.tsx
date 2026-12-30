import { LINE_SCALE } from "@/constants/textScale";
import Text from "@/components/ui/Text";
import { inningsScorecard, type Innings, type MatchState } from "@/domain";
import { battingText, bestBowler, topBatter } from "@/utils/inningsText";
import { View } from "react-native";

type InningsSummaryProps = { state: MatchState; innings: Innings };

/** A finished innings in three lines: the total, top batter and best bowler. */
const InningsSummary = ({ state, innings }: InningsSummaryProps) => {
  const card = inningsScorecard(state, innings);
  const batter = topBatter(card);
  const bowler = bestBowler(card);
  const best = [
    batter && { name: batter.player.name, figures: battingText(batter) },
    bowler && {
      name: bowler.player.name,
      figures: `${bowler.wickets}/${bowler.runs} (${bowler.overs})`,
    },
  ].filter((line) => line !== undefined);

  return (
    <View className="border-b border-rule py-3">
      <View className="flex-row items-baseline justify-between gap-3">
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="shrink text-lg text-ink"
        >
          {card.battingTeamName}
          {card.round > 0 ? " (Super Over)" : ""}
        </Text>
        <Text
          maxFontSizeMultiplier={LINE_SCALE}
          className="text-lg font-semibold text-ink"
        >
          {card.runs}/{card.wickets}
          <Text className="text-sm font-normal text-muted">
            {" "}
            ({card.overs})
          </Text>
        </Text>
      </View>
      {best.map(({ name, figures }, index) => (
        <View key={index} className="mt-1 flex-row justify-between gap-3">
          <Text numberOfLines={1} className="shrink text-sm text-muted">
            {name}
          </Text>
          <Text className="text-sm text-ink">{figures}</Text>
        </View>
      ))}
    </View>
  );
};

export default InningsSummary;
