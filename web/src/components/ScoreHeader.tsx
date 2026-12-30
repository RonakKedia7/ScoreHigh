import {
  count,
  currentInnings,
  formatOvers,
  resultText,
  runRate,
  tossText,
  type Innings,
  type MatchState,
} from "@scorehigh/engine";
import { chaseOf, oversText, situationText } from "@scorehigh/engine/display";
import { useNow } from "../hooks/useNow";
import { freshness } from "../live/freshness";
import Brand from "./Brand";
import NumberPlates from "./NumberPlates";

const rate = (runs: number, balls: number) =>
  (runRate(runs, balls) ?? 0).toFixed(2);

const Figure = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-end gap-2">
    <dt className="text-sm text-brassLight">{label}</dt>
    <dd className="font-semibold text-ivory">{value}</dd>
  </div>
);

/** One line for an innings that isn't on the big board. */
const InningsLine = ({ state, innings }: { state: MatchState; innings: Innings }) => (
  <div className="flex items-baseline justify-between gap-3 text-ivory">
    <span className="min-w-0 break-words">
      {innings.round > 0 ? "Super Over: " : ""}
      {state.match.teams[innings.battingTeam].name}
    </span>
    <span className="shrink-0">
      <span className="font-semibold">
        {innings.runs}/{innings.wickets}
      </span>{" "}
      <span className="text-sm text-brassLight">
        ({oversText(formatOvers(innings.balls))})
      </span>
    </span>
  </div>
);

const Board = ({ state, innings }: { state: MatchState; innings: Innings }) => {
  const { runs, wickets, balls, maxOvers, battingTeam } = innings;
  const chase = chaseOf(state, innings);
  return (
    <>
      <h1 className="break-words font-heading text-xl font-semibold text-ivory">
        {state.match.teams[battingTeam].name}
      </h1>
      <div className="mt-1 flex items-center justify-between gap-4">
        <NumberPlates value={`${runs}/${wickets}`} />
        <dl>
          <Figure label="Overs" value={`${formatOvers(balls)}/${maxOvers}`} />
          <Figure label="CRR" value={rate(runs, balls)} />
          {chase ? (
            <Figure label="RRR" value={rate(chase.needed, chase.ballsLeft)} />
          ) : null}
        </dl>
      </div>
      {chase ? (
        <div className="mt-3 flex justify-between gap-3 border-t border-brass pt-2">
          <span className="font-semibold text-ivory">
            Need {chase.needed} from {count(chase.ballsLeft, "ball")}
          </span>
          <span className="text-brassLight">Target {chase.target}</span>
        </div>
      ) : null}
    </>
  );
};

type ScoreHeaderProps = {
  state: MatchState;
  updatedAt: string;
  connected: boolean | null;
  /** A made-up match, which is never called live. */
  demo?: boolean;
};

/** The match situation, on the green of the app's header. */
const ScoreHeader = ({
  state,
  updatedAt,
  connected,
  demo = false,
}: ScoreHeaderProps) => {
  const { teamA, teamB } = state.match.teams;
  const now = useNow();
  const updated = now === null ? null : freshness(updatedAt, now);
  const result = resultText(state);
  const innings = currentInnings(state);
  const others = result
    ? state.innings
    : state.innings.filter((other) => other !== innings);

  const status = result
    ? "Finished"
    : demo
      ? "Demo"
    : connected === null
      ? "Connecting"
      : !connected
        ? "Reconnecting"
        : updated?.quiet
          ? "Waiting for the scorer"
          : "Live";
  // Read out after each ball, instead of every figure that changed.
  const spoken =
    result ??
    (innings
      ? `${innings.runs} for ${innings.wickets} after ${formatOvers(innings.balls)} overs`
      : "");

  return (
    <header className="bg-pavilion">
      <div className="mx-auto max-w-2xl px-5 pb-5 pt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Brand />
          <div className="text-right">
            <p
              role="status"
              className="flex items-center justify-end gap-1.5 text-sm font-semibold text-ivory"
            >
              {status === "Live" ? (
                <span className="size-2.5 rounded-full border border-ivory bg-ball" />
              ) : null}
              {status}
            </p>
            {result || demo ? null : (
              <p className="min-h-[18px] text-xs text-brassLight">
                {updated?.text}
              </p>
            )}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {spoken}
        </p>
        {result || !innings ? (
          <h1 className="break-words font-heading text-xl font-semibold text-ivory">
            {result ?? `${teamA.name} vs ${teamB.name}`}
          </h1>
        ) : (
          <Board state={state} innings={innings} />
        )}
        {others.length > 0 ? (
          <div className="mt-3 space-y-1">
            {others.map((other) => (
              <InningsLine
                key={state.innings.indexOf(other)}
                state={state}
                innings={other}
              />
            ))}
          </div>
        ) : null}
        <p className="mt-2 text-sm text-brassLight">
          {result || (innings && chaseOf(state, innings))
            ? tossText(state.match)
            : situationText(state)}
        </p>
      </div>
    </header>
  );
};

export default ScoreHeader;
