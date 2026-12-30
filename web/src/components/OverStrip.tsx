import type { Innings } from "@scorehigh/engine";
import { latestMilestone, overRuns, overText } from "@scorehigh/engine/display";
import Ball from "./Ball";

const Badge = ({ children }: { children: string }) => (
  <span className="rounded-plate border border-b-2 border-brass bg-paper px-3 py-0.5 text-xs font-semibold text-brassDark">
    {children}
  </span>
);

/** The latest over, with an empty box for each ball still to come. */
const OverStrip = ({ innings }: { innings: Innings }) => {
  const over = innings.overs.at(-1);
  if (!over) return null;
  const earlier = innings.overs.slice(0, -1).slice(-3).map(overRuns);
  const milestone = latestMilestone(innings);
  const toCome = Math.max(0, 6 - over.balls);
  return (
    <section
      aria-label="This over"
      className="mt-4 border-y border-rule bg-cream px-5 py-3 sm:rounded-card sm:border-x lg:rounded-none lg:border-x-0 lg:border-b-0"
    >
      <div className="mb-2 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {milestone ? (
          <Badge>{`${milestone.title} for ${milestone.name}`}</Badge>
        ) : (
          <span className="text-sm font-semibold">{overText(innings)}</span>
        )}
        {innings.freeHit ? (
          <Badge>Free hit</Badge>
        ) : earlier.length > 0 ? (
          <span className="text-sm text-muted">Before: {earlier.join(", ")}</span>
        ) : null}
      </div>
      <ol className="flex flex-wrap gap-y-1.5 pl-px">
        {over.deliveries.map((ball, index) => (
          <Ball key={`${innings.overs.length}-${index}`} ball={ball} wide />
        ))}
        {Array.from({ length: toCome }, (_, index) => (
          <li
            key={`to-come-${index}`}
            aria-hidden
            className="-ml-px h-10 min-w-10 flex-1 border border-ruleDark"
          />
        ))}
      </ol>
    </section>
  );
};

export default OverStrip;
