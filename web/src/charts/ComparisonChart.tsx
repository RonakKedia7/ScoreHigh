import { scoreAfter, type Innings, type MatchState } from "@scorehigh/engine";
import { latestOver } from "@scorehigh/engine/display";
import { useState } from "react";
import Section from "../components/Section";
import ChartFrame, { WicketKey } from "./ChartFrame";
import type { Side } from "./InningsCharts";

type ComparisonChartProps = {
  state: MatchState;
  /** One or two innings, in the order they were played. */
  innings: Innings[];
  sides: Side[];
};

/** Both totals as they grew, over by over. */
const ComparisonChart = ({ state, innings: played, sides }: ComparisonChartProps) => {
  const [picked, setPicked] = useState<number | null>(null);
  const lastOver = Math.max(...played.map(latestOver));
  // At first, the two sides at the same stage.
  const over = Math.min(lastOver, picked ?? latestOver(played.at(-1)!));
  const lines = played.map((innings, index) => {
    const { runs, wickets } = scoreAfter(innings, over);
    return {
      innings,
      side: sides[index],
      name: state.match.teams[innings.battingTeam].name,
      score: `${runs}/${wickets}`,
    };
  });
  const title = played.length > 1 ? "Run Comparison" : "Run Progress";

  return (
    <Section title={title}>
      <div className="mb-3">
        <div className="flex items-baseline justify-between gap-3">
          <p>Over {over}</p>
          {played.some(({ wickets }) => wickets > 0) ? <WicketKey /> : null}
        </div>
        {lines.map(({ name, score, side }, index) => (
          <p key={index} className="mt-1 flex items-center gap-2">
            <span className={`h-[3px] w-5 shrink-0 rounded-full ${side.background}`} />
            <span className="min-w-0 flex-1 break-words">{name}</span>
            <span className="font-semibold">{score}</span>
          </p>
        ))}
      </div>
      <ChartFrame
        label={title}
        overs={Math.max(...played.map(({ maxOvers }) => maxOvers))}
        maxRuns={Math.max(...played.map(({ runs }) => runs))}
        picked={over}
        lastOver={lastOver}
        onPick={setPicked}
        pickedText={`Over ${over}, ${lines
          .map(({ name, score }) => `${name} ${score}`)
          .join(", ")}`}
      >
        {({ x, y }) =>
          lines.map(({ innings, side }, index) => {
            const last = innings.timeline.at(-1)!;
            return (
              <g key={index}>
                <polyline
                  points={innings.timeline
                    .map(({ balls, runs }) => `${x(balls / 6)},${y(runs)}`)
                    .join(" ")}
                  className={`fill-none ${side.stroke}`}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <circle
                  cx={x(last.balls / 6)}
                  cy={y(last.runs)}
                  r={4}
                  strokeWidth={2}
                  className={`stroke-page ${side.fill}`}
                />
                {innings.fallOfWickets.map(({ balls, runs }, wicket) => (
                  <circle
                    key={wicket}
                    cx={x(balls / 6)}
                    cy={y(runs)}
                    r={4.5}
                    strokeWidth={1.5}
                    className="fill-danger stroke-page"
                  />
                ))}
              </g>
            );
          })
        }
      </ChartFrame>
    </Section>
  );
};

export default ComparisonChart;
