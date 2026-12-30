import { partnerships, type Innings } from "@scorehigh/engine";
import { ordinal, together } from "@scorehigh/engine/display";
import Section from "../components/Section";
import type { Side } from "./InningsCharts";

/** A bar for each partnership, in the order they were made. */
const PartnershipChart = ({ innings, side }: { innings: Innings; side: Side }) => {
  const stands = partnerships(innings);
  if (stands.length === 0) return null;
  const longest = Math.max(1, ...stands.map(({ runs }) => runs));
  return (
    <Section title="Partnerships">
      <ol className="space-y-4">
        {stands.map(({ wicket, names, runs, balls, unbroken }) => (
          <li key={wicket}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 break-words">{together(names)}</span>
              <span className="shrink-0 text-sm text-muted">
                <span className="text-base font-semibold text-ink">
                  {runs}
                  {unbroken ? "*" : ""}
                </span>{" "}
                ({balls})
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <span className="w-8 shrink-0 text-sm text-muted">
                {ordinal(wicket)}
              </span>
              <div className="h-3 flex-1">
                <div
                  className={`h-full rounded-r-[4px] ${side.background}`}
                  style={{ width: `${(runs / longest) * 100}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default PartnershipChart;
