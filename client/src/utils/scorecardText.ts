import {
  nextStep,
  type Innings,
  type InningsScorecard,
  type MatchState,
} from "@/domain";

// What the scorecard screen and the PDF both show. It only describes what the
// engine has counted.

/** Scorecards print a whole number of overs as 20, not 20.0. */
export const plainOvers = (overs: string): string => overs.replace(/\.0$/, "");

/** "20 overs", "1 over", "18.2 overs" */
export const oversText = (overs: string): string => {
  const plain = plainOvers(overs);
  return `${plain} ${plain === "1" ? "over" : "overs"}`;
};

/** With no wickets down there is only a partnership to show. */
export const wicketsTitle = (card: InningsScorecard): string =>
  card.fallOfWickets.length > 0 ? "Fall of Wickets" : "Partnership";

const joinCounts = (parts: [string, number][], write: "before" | "after") =>
  parts
    .filter(([, runs]) => runs > 0)
    .map(([name, runs]) =>
      write === "before" ? `${name} ${runs}` : `${runs} ${name}`,
    )
    .join(", ");

/** "b 2, lb 3, w 4, nb 1", leaving out what didn't happen. */
export const extrasText = (extras: InningsScorecard["extras"]): string =>
  joinCounts(
    [
      ["b", extras.byes],
      ["lb", extras.legByes],
      ["w", extras.wides],
      ["nb", extras.noBalls],
      ["pen", extras.penalties],
    ],
    "before",
  );

/**
 * Runs a bowler gave away in wides and no-balls. Runs hit off a no-ball belong
 * to the batter, so the bowlers' figures add up to the innings extras.
 */
export const bowlerExtras = (
  state: MatchState,
  innings: Innings,
  bowlerId: string,
) => {
  const balls = innings.overs
    .flatMap(({ deliveries }) => deliveries)
    .filter((ball) => ball.bowlerId === bowlerId);
  const noBalls = balls.filter(({ delivery }) => delivery.kind === "noBall");
  return {
    wides: balls
      .filter(({ delivery }) => delivery.kind === "wide")
      .reduce((sum, { runs }) => sum + runs, 0),
    noBalls: noBalls.length * state.match.rules.noBall.penaltyRuns,
  };
};

/** "3 wd, 1 nb", or nothing for a bowler without any. */
export const bowlerExtrasText = (
  ...args: Parameters<typeof bowlerExtras>
): string => {
  const { wides, noBalls } = bowlerExtras(...args);
  return joinCounts(
    [
      ["wd", wides],
      ["nb", noBalls],
    ],
    "after",
  );
};

export type WicketLine = {
  /** "3-84", or the total for a partnership that wasn't broken. */
  score: string;
  /** Null when no wicket ended the partnership. */
  batter: string | null;
  overs: string;
  partnership: { runs: number; balls: number };
};

/** Each wicket and the partnership it ended, then the unbroken one. */
export const wicketLines = (
  innings: Innings,
  card: InningsScorecard,
): WicketLine[] => {
  const lines: WicketLine[] = card.fallOfWickets.map((fall) => ({
    score: `${fall.wicket}-${fall.runs}`,
    batter: fall.batter.name,
    overs: fall.overs,
    partnership: fall.partnership,
  }));
  const { partnership } = innings;
  if (partnership.runs > 0 || partnership.balls > 0) {
    lines.push({
      score: `${card.runs}`,
      batter: null,
      overs: card.overs,
      partnership,
    });
  }
  return lines;
};

/** Players named so far may still bat while the innings is on. */
export const didNotBatLabel = (state: MatchState, innings: Innings): string => {
  const { type } = nextStep(state);
  const playing = type === "ball" || type === "newBatter" || type === "newOver";
  return playing && innings === state.innings.at(-1)
    ? "Yet to bat"
    : "Did not bat";
};

/** Usually one name. Two if a bowler was replaced during the over. */
export const overBowlers = (
  innings: Innings,
  over: Innings["overs"][number],
): string =>
  over.bowlerIds
    .map((id) => innings.bowlers.find(({ player }) => player.id === id))
    .flatMap((bowler) => bowler?.player.name ?? [])
    .join(", ");
