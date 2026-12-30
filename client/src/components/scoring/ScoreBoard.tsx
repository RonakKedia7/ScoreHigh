import Text from "@/components/ui/Text";
import { LINE_SCALE, TIGHT_SCALE } from "@/constants/textScale";
import {
  count,
  formatOvers,
  runRate,
  type Innings,
  type MatchState,
} from "@/domain";
import { chaseOf } from "@/utils/inningsText";
import { View } from "react-native";
import { useShortScreen } from "@/hooks/useShortScreen";

const rate = (runs: number, balls: number) =>
  (runRate(runs, balls) ?? 0).toFixed(2);

const Figure = ({ label, value }: { label: string; value: string }) => (
  <View accessible className="flex-row items-baseline justify-end gap-2">
    <Text
      maxFontSizeMultiplier={LINE_SCALE}
      className="text-sm text-brassLight"
    >
      {label}
    </Text>
    <Text
      maxFontSizeMultiplier={LINE_SCALE}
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
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="shrink text-lg text-ivory"
        >
          {team}
        </Text>
        <Text
          accessibilityLabel={spoken}
          maxFontSizeMultiplier={LINE_SCALE}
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

  const chase = chaseOf(state, innings);

  return (
    <View className="px-5 pb-3">
      <Text
        heading
        numberOfLines={1}
        maxFontSizeMultiplier={LINE_SCALE}
        className="text-xl text-ivory"
      >
        {team}
      </Text>
      <View className="flex-row items-center justify-between">
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={spoken}
        >
          <Text
            maxFontSizeMultiplier={TIGHT_SCALE}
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
          {chase ? (
            <Figure label="RRR" value={rate(chase.needed, chase.ballsLeft)} />
          ) : null}
        </View>
      </View>
      {chase ? (
        <View className="mt-1.5 flex-row justify-between gap-3 border-t border-brass pt-2">
          <Text
            maxFontSizeMultiplier={LINE_SCALE}
            className="shrink text-base font-semibold text-ivory"
          >
            Need {chase.needed} from {count(chase.ballsLeft, "ball")}
          </Text>
          <Text
            maxFontSizeMultiplier={LINE_SCALE}
            className="text-base text-brassLight"
          >
            Target {chase.target}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default ScoreBoard;
