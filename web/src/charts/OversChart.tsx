import { count, runsPerOver, type Innings } from "@scorehigh/engine";
import { barPath } from "@scorehigh/engine/display";
import { useState } from "react";
import Section from "../components/Section";
import ChartFrame, { WicketKey } from "./ChartFrame";
import type { Side } from "./InningsCharts";

/** Runs in each over, with a red dot for each wicket. */
const OversChart = ({ innings, side }: { innings: Innings; side: Side }) => {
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
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p>
          Over {shown.over}: <span className="font-semibold">{figures}</span>
        </p>
        {mostWickets > 0 ? <WicketKey /> : null}
      </div>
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
          return overs.map(({ over, runs, wickets }) => {
            const middle = x(over - 0.5);
            return (
              <g key={over}>
                {runs > 0 ? (
                  <path
                    d={barPath(middle - width / 2, y(runs), width, y(0) - y(runs))}
                    className={side.fill}
                  />
                ) : null}
                {Array.from({ length: wickets }, (_, index) => (
                  <circle
                    key={index}
                    cx={middle}
                    cy={y(runs) - 7 - index * 10}
                    r={Math.min(4, slot / 2 - 0.5)}
                    className="fill-danger"
                  />
                ))}
              </g>
            );
          });
        }}
      </ChartFrame>
    </Section>
  );
};

export default OversChart;
