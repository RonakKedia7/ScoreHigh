import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { count, runsPerOver, type Innings } from "@scorehigh/engine";
import { useColors } from "@/hooks/useTheme";
import { useState } from "react";
import { View } from "react-native";
import { Circle, G, Path } from "react-native-svg";
import ChartFrame, { KeyDot } from "./ChartFrame";

/** A bar with a rounded top, standing square on the line. */
const barPath = (x: number, y: number, width: number, height: number) => {
  const r = Math.min(4, width / 2, height);
  return `M${x},${y + height}v${r - height}q0,${-r} ${r},${-r}h${width - 2 * r}q${r},0 ${r},${r}v${height - r}z`;
};

type OversChartProps = { innings: Innings; color: string };

/** Runs in each over, with a red dot for each wicket. */
const OversChart = ({ innings, color }: OversChartProps) => {
  const colors = useColors();
  const [picked, setPicked] = useState<number | null>(null);
  const overs = runsPerOver(innings);
  // One bar says nothing that the score doesn't.
  if (innings.maxOvers < 2 || overs.length === 0) return null;

  const mostWickets = Math.max(...overs.map(({ wickets }) => wickets));
  const shown = overs.find(({ over }) => over === picked) ?? overs.at(-1)!;
  const figures = [
    count(shown.runs, "run"),
    shown.wickets > 0 && count(shown.wickets, "wicket"),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Section title="Runs per Over">
      <View className="mb-3 flex-row items-baseline justify-between gap-3">
        <Text className="text-base text-ink">
          Over {shown.over}: <Text className="font-semibold">{figures}</Text>
        </Text>
        {mostWickets > 0 ? (
          <KeyDot color={colors.danger} label="Wicket" />
        ) : null}
      </View>
      <ChartFrame
        label="Runs per over"
        overs={innings.maxOvers}
        maxRuns={Math.max(...overs.map(({ runs }) => runs))}
        headroom={8 + mostWickets * 10}
        picked={shown.over}
        lastOver={overs.at(-1)!.over}
        onPick={setPicked}
        pickedText={`Over ${shown.over}, ${figures}`}
      >
        {({ x, y, slot }) => {
          const width = Math.min(24, Math.max(2, slot - 2));
          const dot = Math.min(4, slot / 2 - 0.5);
          return overs.map(({ over, runs, wickets }) => {
            const middle = x(over - 0.5);
            return (
              <G key={over}>
                {runs > 0 ? (
                  <Path
                    d={barPath(middle - width / 2, y(runs), width, y(0) - y(runs))}
                    fill={color}
                  />
                ) : null}
                {Array.from({ length: wickets }, (_, index) => (
                  <Circle
                    key={index}
                    cx={middle}
                    cy={y(runs) - 7 - index * 10}
                    r={dot}
                    fill={colors.danger}
                  />
                ))}
              </G>
            );
          });
        }}
      </ChartFrame>
    </Section>
  );
};

export default OversChart;
