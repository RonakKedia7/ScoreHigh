import { count } from "..";

// The batting and bowling figures, on every screen that has a table of them.

export const BATTING_COLUMNS = ["R", "B", "4s", "6s", "SR"];
export const BOWLING_COLUMNS = ["O", "M", "R", "W", "Econ"];
/** A strike rate, with a dash before there is one. */
export const rateText = (rate: number | null) => rate?.toFixed(1) ?? "-";
/** Economy is shown to two places, as on printed scorecards. */
export const economyText = (rate: number | null) => rate?.toFixed(2) ?? "-";

type BattingFigures = {
  player: { name: string };
  runs: number;
  balls: number;
};
type BowlingFigures = {
  player: { name: string };
  runs: number;
  wickets: number;
};

/** What a screen reader says for a row, instead of a list of bare numbers. */
export const batterLabel = (batter: BattingFigures, status: string) =>
  `${batter.player.name}, ${status}, ${count(batter.runs, "run")} from ${count(batter.balls, "ball")}`;
export const bowlerLabel = (bowler: BowlingFigures, overs: string) =>
  `${bowler.player.name}, ${count(bowler.wickets, "wicket")} for ${count(bowler.runs, "run")} in ${overs} overs`;
