import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { runsPerOver, scoreAfter, type Innings, type MatchState } from "@scorehigh/engine";
import { useColors } from "@/hooks/useTheme";
import { useState } from "react";
import { View } from "react-native";
import { Circle, G, Path } from "react-native-svg";
import ChartFrame, { KeyDot } from "./ChartFrame";

type ComparisonChartProps = {
  state: MatchState;
  /** One or two innings, in the order they were played. */
  innings: Innings[];
  /** The line for each of them. */
  colors: string[];
};

/** The latest over with a ball in it, as in the chart of overs. */
const latestOver = (innings: Innings) =>
  runsPerOver(innings).at(-1)?.over ?? 1;

/** Both totals as they grew, over by over. */
const ComparisonChart = ({
  state,
  innings: played,
  colors: lines,
}: ComparisonChartProps) => {
  const colors = useColors();
  const [picked, setPicked] = useState<number | null>(null);

  const lastOver = Math.max(...played.map(latestOver));
  // At first, the two sides at the same stage.
  const over = Math.min(lastOver, picked ?? latestOver(played.at(-1)!));
  const sides = played.map((innings, index) => {
    const { runs, wickets } = scoreAfter(innings, over);
    return {
      innings,
      color: lines[index],
      name: state.match.teams[innings.battingTeam].name,
      score: `${runs}/${wickets}`,
    };
  });
  const anyWicket = played.some(({ wickets }) => wickets > 0);

  return (
    <Section title={played.length > 1 ? "Run Comparison" : "Run Progress"}>
      <View className="mb-3">
        <View className="flex-row items-baseline justify-between gap-3">
          <Text className="text-base text-ink">Over {over}</Text>
          {anyWicket ? <KeyDot color={colors.danger} label="Wicket" /> : null}
        </View>
        {sides.map(({ name, score, color }, index) => (
          <View key={index} className="mt-1 flex-row items-center gap-2">
            <View
              className="h-[3px] w-5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <Text className="flex-1 text-base text-ink">{name}</Text>
            <Text className="text-base font-semibold text-ink">{score}</Text>
          </View>
        ))}
      </View>
      <ChartFrame
        label={played.length > 1 ? "Run comparison" : "Run progress"}
        overs={Math.max(...played.map(({ maxOvers }) => maxOvers))}
        maxRuns={Math.max(...played.map(({ runs }) => runs))}
        picked={over}
        lastOver={lastOver}
        onPick={setPicked}
        pickedText={`Over ${over}, ${sides
          .map(({ name, score }) => `${name} ${score}`)
          .join(", ")}`}
      >
        {({ x, y }) =>
          sides.map(({ innings, color }, index) => {
            const last = innings.timeline.at(-1)!;
            return (
              <G key={index}>
                <Path
                  d={innings.timeline
                    .map(
                      ({ balls, runs }, point) =>
                        `${point === 0 ? "M" : "L"}${x(balls / 6)},${y(runs)}`,
                    )
                    .join("")}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <Circle
                  cx={x(last.balls / 6)}
                  cy={y(last.runs)}
                  r={4}
                  fill={color}
                  stroke={colors.page}
                  strokeWidth={2}
                />
                {innings.fallOfWickets.map(({ balls, runs }, wicket) => (
                  <Circle
                    key={wicket}
                    cx={x(balls / 6)}
                    cy={y(runs)}
                    r={4.5}
                    fill={colors.danger}
                    stroke={colors.page}
                    strokeWidth={1.5}
                  />
                ))}
              </G>
            );
          })
        }
      </ChartFrame>
    </Section>
  );
};

export default ComparisonChart;
