import {
  count,
  inningsScorecard,
  type Innings,
  type InningsScorecard,
  type MatchState,
} from "@scorehigh/engine";
import {
  BATTING_COLUMNS,
  bowlerExtrasText,
  BOWLING_COLUMNS,
  didNotBatLabel,
  economyText,
  extrasText,
  overBowlers,
  overRuns,
  oversText,
  plainOvers,
  rateText,
  wicketLines,
  wicketsTitle,
} from "@scorehigh/engine/display";
import { useState } from "react";
import Ball from "./Ball";
import NumberPlates from "./NumberPlates";
import Section from "./Section";
import StatTable from "./StatTable";

type CardProps = { state: MatchState; innings: Innings; card: InningsScorecard };

const Batting = ({ state, innings, card }: CardProps) => {
  const { batting, extras, didNotBat, target } = card;
  const breakdown = extrasText(extras);
  return (
    <div className="mb-7">
      <StatTable
        title="Batting"
        heading
        columns={BATTING_COLUMNS}
        rows={batting.map((batter) => {
          const isOut = batter.status === "out" || batter.status === "retiredOut";
          return {
            key: batter.player.id,
            name: (
              <>
                <span className="block font-semibold">{batter.player.name}</span>
                <span className={`block text-xs ${isOut ? "text-muted" : "text-leaf"}`}>
                  {batter.statusText}
                </span>
              </>
            ),
            values: [
              batter.runs,
              batter.balls,
              batter.fours,
              batter.sixes,
              rateText(batter.strikeRate),
            ],
          };
        })}
      />
      <p className="flex items-baseline justify-between gap-3 py-2.5">
        <span>
          Extras{" "}
          {breakdown ? (
            <span className="text-sm text-muted">({breakdown})</span>
          ) : null}
        </span>
        <span className="font-semibold">{extras.total}</span>
      </p>
      <div className="flex items-center justify-between gap-3 border-b-2 border-t border-ink py-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">Total</h2>
          <p className="text-sm text-muted">
            {oversText(card.overs)}, run rate {(card.runRate ?? 0).toFixed(2)}
          </p>
          {target !== null ? (
            <p className="text-sm text-muted">Target {target}</p>
          ) : null}
        </div>
        <NumberPlates small value={`${card.runs}/${card.wickets}`} />
      </div>
      {didNotBat.length > 0 ? (
        <p className="pt-2.5 text-sm">
          <span className="text-muted">{didNotBatLabel(state, innings)}:</span>{" "}
          {didNotBat.map(({ name }) => name).join(", ")}
        </p>
      ) : null}
    </div>
  );
};

const Bowling = ({ state, innings, card }: CardProps) => (
  <div className="mb-7">
    <StatTable
      title="Bowling"
      heading
      columns={BOWLING_COLUMNS}
      strong={3}
      rows={card.bowling.map((bowler) => ({
        key: bowler.player.id,
        name: (
          <>
            <span className="block font-semibold">{bowler.player.name}</span>
            <span className="block text-xs text-muted">
              {bowlerExtrasText(state, innings, bowler.player.id)}
            </span>
          </>
        ),
        values: [
          plainOvers(bowler.overs),
          bowler.maidens,
          bowler.runs,
          bowler.wickets,
          economyText(bowler.economy),
        ],
      }))}
    />
  </div>
);

/** Each wicket, with a bar for the partnership it ended. */
const FallOfWickets = ({ innings, card }: Omit<CardProps, "state">) => {
  const lines = wicketLines(innings, card);
  if (lines.length === 0) return null;
  const longest = Math.max(1, ...lines.map((line) => line.partnership.runs));
  return (
    <Section title={wicketsTitle(card)}>
      <ol>
        {lines.map(({ score, batter, overs, partnership }) => (
          <li key={score} className="flex border-b border-rule">
            <span className="w-[60px] shrink-0 border-r border-rule py-2.5 font-semibold">
              {batter ? score : "–"}
            </span>
            <div className="min-w-0 flex-1 py-2.5 pl-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 break-words">{batter ?? "Unbroken"}</span>
                <span className="shrink-0 text-sm text-muted">{overs} ov</span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-2 flex-1 bg-cream">
                  <div
                    className={`h-full ${batter ? "bg-leaf" : "bg-brass"}`}
                    style={{ width: `${(partnership.runs / longest) * 100}%` }}
                  />
                </div>
                <span className="min-w-[64px] text-right text-sm text-muted">
                  <span className="sr-only">Partnership </span>
                  <span className="font-semibold text-ink">{partnership.runs}</span>{" "}
                  ({partnership.balls})
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
};

/** Every ball, latest over first. Closed until asked for, as it is long. */
const BallByBall = ({ innings }: { innings: Innings }) => {
  const [open, setOpen] = useState(false);
  const latestFirst = innings.overs
    .map((over, index) => ({ over, number: index + 1 }))
    .filter(({ over }) => over.deliveries.length > 0)
    .reverse();
  if (latestFirst.length === 0) return null;
  return (
    <>
      {open ? (
        <Section title="Ball by Ball">
          <ol>
            {latestFirst.map(({ over, number }) => (
              <li key={number} className="flex border-b border-rule">
                <span className="w-9 shrink-0 border-r border-rule py-2.5 font-semibold">
                  <span className="sr-only">Over </span>
                  {number}
                </span>
                <div className="min-w-0 flex-1 py-2.5 pl-2.5">
                  <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 break-words text-muted">
                      {overBowlers(innings, over)}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {count(overRuns(over), "run")}
                    </span>
                  </div>
                  <ol className="flex flex-wrap gap-y-1.5 pl-px">
                    {over.deliveries.map((ball, index) => (
                      <Ball key={index} ball={ball} />
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-12 w-full rounded-control border border-b-4 border-edge bg-paper font-semibold"
      >
        {open ? "Hide" : "Show"} Ball by Ball
      </button>
    </>
  );
};

const Scorecard = ({ state, innings }: Omit<CardProps, "card">) => {
  const card = inningsScorecard(state, innings);
  return (
    <>
      <Batting state={state} innings={innings} card={card} />
      <Bowling state={state} innings={innings} card={card} />
      <FallOfWickets innings={innings} card={card} />
      <BallByBall innings={innings} />
    </>
  );
};

export default Scorecard;
