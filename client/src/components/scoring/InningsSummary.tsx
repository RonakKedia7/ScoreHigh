import { LINE_SCALE } from "@/constants/textScale";
import NumberPlates from "@/components/ui/NumberPlates";
import Text from "@/components/ui/Text";
import { inningsScorecard, type Innings, type MatchState } from "@/domain";
import { useColors } from "@/hooks/useTheme";
import { battingText, bestBowler, topBatter } from "@/utils/inningsText";
import { View } from "react-native";

type InningsSummaryProps = { state: MatchState; innings: Innings };

/** A finished innings in three lines: the total, top batter and best bowler. */
const InningsSummary = ({ state, innings }: InningsSummaryProps) => {
  const colors = useColors();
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
      <View className="mb-1 flex-row items-center justify-between gap-3">
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="shrink text-lg text-ink"
        >
          {card.battingTeamName}
          {card.round > 0 ? " (Super Over)" : ""}
        </Text>
        <View className="flex-row items-center gap-2">
          <NumberPlates
            size="small"
            value={`${card.runs}/${card.wickets}`}
            label={`${card.runs} for ${card.wickets} in ${card.overs} overs`}
            slashColor={colors.ink}
          />
          <Text
            maxFontSizeMultiplier={LINE_SCALE}
            className="text-sm text-muted"
          >
            ({card.overs})
          </Text>
        </View>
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
