import Text from "@/components/ui/Text";
import {
  count,
  formatOvers,
  inningsEnd,
  runRate,
  targetFor,
  type Innings,
  type MatchState,
} from "@/domain";
import { View } from "react-native";
import { useShortScreen } from "@/hooks/useShortScreen";
import { MAX_FONT_SCALE } from "./StatRow";

const rate = (runs: number, balls: number) =>
  (runRate(runs, balls) ?? 0).toFixed(2);

const Figure = ({ label, value }: { label: string; value: string }) => (
  <View accessible className="flex-row items-baseline justify-end gap-2">
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      className="text-sm text-brassLight"
    >
      {label}
    </Text>
    <Text
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      className="text-base font-semibold text-ivory"
    >
      {value}
    </Text>
  </View>
);

type ScoreBoardProps = {
  state: MatchState;
  innings: Innings;
  /** One line, to leave room for the keyboard. */
  compact?: boolean;
};

/** The match situation, on the green of the header. */
const ScoreBoard = ({ state, innings, compact = false }: ScoreBoardProps) => {
  const short = useShortScreen();
  const team = state.match.teams[innings.battingTeam].name;
  const { runs, wickets, balls, maxOvers } = innings;
  const spoken = `${runs} for ${wickets} after ${formatOvers(balls)} overs`;

  if (compact) {
    return (
      <View className="flex-row items-baseline justify-between gap-3 px-5 pb-3">
        <Text serif numberOfLines={1} className="shrink text-lg text-ivory">
          {team}
        </Text>
        <Text
          accessibilityLabel={spoken}
          className="text-xl font-semibold text-ivory"
        >
          {runs}/{wickets}
          <Text className="text-base text-brassLight">
            {" "}
            ({formatOvers(balls)})
          </Text>
        </Text>
      </View>
    );
  }

  const target = targetFor(state, innings);
  const chasing = target !== null && !inningsEnd(state, innings);
  const needed = (target ?? 0) - runs;
  const ballsLeft = maxOvers * 6 - balls;

  return (
    <View className="px-5 pb-3">
      <Text serif numberOfLines={1} className="text-xl text-ivory">
        {team}
      </Text>
      <View className="flex-row items-center justify-between">
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={spoken}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            className={`font-semibold text-ivory ${
              short ? "text-score-sm" : "text-score"
            }`}
          >
            {runs}/{wickets}
          </Text>
        </View>
        <View>
          <Figure label="Overs" value={`${formatOvers(balls)}/${maxOvers}`} />
          <Figure label="CRR" value={rate(runs, balls)} />
          {chasing ? (
            <Figure label="RRR" value={rate(needed, ballsLeft)} />
          ) : null}
        </View>
      </View>
      {chasing ? (
        <View className="mt-1.5 flex-row justify-between border-t border-brass pt-2">
          <Text className="text-base font-semibold text-ivory">
            Need {needed} from {count(ballsLeft, "ball")}
          </Text>
          <Text className="text-base text-brassLight">Target {target}</Text>
        </View>
      ) : null}
    </View>
  );
};

export default ScoreBoard;
