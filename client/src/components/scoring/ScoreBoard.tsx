import Text from "@/components/ui/Text";
import NumberPlates from "@/components/ui/NumberPlates";
import { LIGHT } from "@/constants/colors";
import { LINE_SCALE } from "@/constants/textScale";
import {
  count,
  formatOvers,
  runRate,
  type Innings,
  type MatchState,
} from "@/domain";
import { chaseOf } from "@/utils/inningsText";
import { useWindowDimensions, View } from "react-native";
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

/** Room kept beside the score for the overs and run rates. */
const FIGURES_WIDTH = 118;

type ScoreBoardProps = {
  state: MatchState;
  innings: Innings;
  /** One line, to leave room for the keyboard. */
  compact?: boolean;
};

/** The match situation, on the green of the header. */
const ScoreBoard = ({ state, innings, compact = false }: ScoreBoardProps) => {
  const short = useShortScreen();
  const { width, fontScale } = useWindowDimensions();
  const figures = FIGURES_WIDTH * Math.min(Math.max(fontScale, 1), LINE_SCALE);
  const team = state.match.teams[innings.battingTeam].name;
  const { runs, wickets, balls, maxOvers } = innings;
  const spoken = `${runs} for ${wickets} after ${formatOvers(balls)} overs`;

  if (compact) {
    return (
      <View className="flex-row items-center justify-between gap-3 px-5 pb-3">
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="shrink text-lg text-ivory"
        >
          {team}
        </Text>
        <View className="flex-row items-center gap-2">
          <NumberPlates
            size="small"
            value={`${runs}/${wickets}`}
            label={spoken}
            slashColor={LIGHT.ivory}
          />
          <Text
            maxFontSizeMultiplier={LINE_SCALE}
            className="text-base text-brassLight"
          >
            ({formatOvers(balls)})
          </Text>
        </View>
      </View>
    );
  }

  const chase = chaseOf(state, innings);
  const overs = (
    <Figure label="Overs" value={`${formatOvers(balls)}/${maxOvers}`} />
  );

  return (
    <View className="px-5 pb-3">
      <View className="flex-row items-center justify-between gap-3">
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="shrink text-xl text-ivory"
        >
          {team}
        </Text>
        {/* A chase has one more figure, so the overs move up a line. */}
        {chase ? overs : null}
      </View>
      <View className="mt-1 flex-row items-center justify-between">
        <NumberPlates
          size={short ? "medium" : "large"}
          value={`${runs}/${wickets}`}
          label={spoken}
          maxWidth={width - 40 - figures}
          slashColor={LIGHT.ivory}
        />
        <View>
          {chase ? null : overs}
          <Figure label="CRR" value={rate(runs, balls)} />
          {chase ? (
            <Figure label="RRR" value={rate(chase.needed, chase.ballsLeft)} />
          ) : null}
        </View>
      </View>
      {chase ? (
        <View className="mt-2 flex-row justify-between gap-3 border-t border-brass pt-1.5">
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
