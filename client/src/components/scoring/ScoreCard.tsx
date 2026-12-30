import {
  formatOvers,
  inningsEnd,
  runRate,
  targetFor,
  type Innings,
  type MatchState,
} from "@/domain";
import Badge from "@/components/ui/Badge";
import Text from "@/components/ui/Text";
import { ScrollView, View } from "react-native";
import BallMarker from "@/components/ui/BallMarker";
import { MAX_FONT_SCALE } from "./StatRow";

const chaseText = (state: MatchState, innings: Innings): string | null => {
  const target = targetFor(state, innings);
  if (target === null) return null;
  if (inningsEnd(state, innings)) return `Target ${target}`;
  const needed = target - innings.runs;
  const balls = innings.maxOvers * 6 - innings.balls;
  const required = runRate(needed, balls)?.toFixed(2);
  return `Target ${target} · Need ${needed} from ${balls} balls · RRR ${required}`;
};

type ScoreCardProps = { state: MatchState; innings: Innings };

const ScoreCard = ({ state, innings }: ScoreCardProps) => {
  const chase = chaseText(state, innings);
  const inningsNumber = innings.round > 0 ? "Super Over" : "Innings";
  const sameRound = state.innings.filter(
    ({ round }) => round === innings.round,
  );

  return (
    <View className="mx-4 overflow-hidden rounded-b-card border border-t-0 border-rule bg-paper">
      {/* TOP */}
      <View className="p-5">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-xs font-bold text-muted">
              {inningsNumber} {sameRound.indexOf(innings) + 1}
            </Text>
            <Text serif numberOfLines={1} className="mt-1 text-2xl text-ink">
              {state.match.teams[innings.battingTeam].name}
            </Text>
          </View>
          <View className="items-center rounded-card bg-paper px-4 py-3">
            <Text className="text-xs font-bold text-muted">Run rate</Text>
            <Text className="mt-0.5 text-lg font-semibold text-ink">
              {(runRate(innings.runs, innings.balls) ?? 0).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* SCORE */}
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${innings.runs} for ${innings.wickets} after ${formatOvers(innings.balls)} overs`}
          className="mt-2 flex-row items-end"
        >
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="text-score font-semibold text-ink"
          >
            {innings.runs}
          </Text>
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="ml-1 text-2xl font-semibold text-ball"
          >
            /{innings.wickets}
          </Text>
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="mb-2 ml-4 text-lg font-bold text-muted"
          >
            ({formatOvers(innings.balls)}/{innings.maxOvers})
          </Text>
        </View>
        {chase ? (
          <Text className="mt-1 text-sm font-bold text-forest">{chase}</Text>
        ) : null}
      </View>

      {/* THIS OVER */}
      <View className="border-t border-rule bg-cream px-5 py-4">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-ink">This over</Text>
          {innings.freeHit && !inningsEnd(state, innings) ? (
            <Badge label="Free hit" />
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="h-9"
          contentContainerStyle={{ gap: 8 }}
        >
          {innings.overs.at(-1)!.deliveries.map((ball, index) => (
            <BallMarker key={index} ball={ball} />
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default ScoreCard;
