import {
  formatOvers,
  inningsEnd,
  runRate,
  targetFor,
  type Innings,
  type MatchState,
} from "@/domain";
import { ScrollView, Text, View } from "react-native";
import BallCircle from "./BallCircle";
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
  const inningsNumber = innings.round > 0 ? "SUPER OVER" : "INNINGS";
  const sameRound = state.innings.filter(({ round }) => round === innings.round);

  return (
    <View className="mx-4 overflow-hidden rounded-b-card border border-t-0 border-border-light bg-surface shadow-card-md">
      {/* TOP */}
      <View className="p-card">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-[11px] font-bold tracking-[2px] text-text-tertiary">
              {inningsNumber} {sameRound.indexOf(innings) + 1}
            </Text>
            <Text
              numberOfLines={1}
              className="mt-1 text-3xl font-black text-text-primary"
            >
              {state.match.teams[innings.battingTeam].name}
            </Text>
          </View>
          <View className="items-center rounded-card bg-surface px-4 py-3">
            <Text className="text-[10px] font-bold text-text-tertiary">
              CURRENT RR
            </Text>
            <Text className="mt-0.5 text-xl font-black text-text-primary">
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
            className="text-[58px] font-black leading-[62px] text-text-primary"
          >
            {innings.runs}
          </Text>
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="ml-1 text-[38px] font-black leading-[44px] text-danger"
          >
            /{innings.wickets}
          </Text>
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            className="mb-2 ml-4 text-xl font-bold text-text-secondary"
          >
            ({formatOvers(innings.balls)}/{innings.maxOvers})
          </Text>
        </View>
        {chase ? (
          <Text className="mt-1 text-sm font-bold text-primary">{chase}</Text>
        ) : null}
      </View>

      {/* THIS OVER */}
      <View className="border-t border-border-light bg-surfaceSecondary px-5 py-4">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm font-black tracking-wide text-text-primary">
            THIS OVER
          </Text>
          {innings.freeHit && !inningsEnd(state, innings) ? (
            <Text className="text-sm font-black tracking-wide text-warning">
              FREE HIT
            </Text>
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="h-[46px]"
          contentContainerStyle={{ gap: 12 }}
        >
          {innings.overs.at(-1)!.deliveries.map((ball, index) => (
            <BallCircle key={index} ball={ball} />
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default ScoreCard;
