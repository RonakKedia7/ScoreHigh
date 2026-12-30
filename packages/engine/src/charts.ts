import { inningsInRound } from "./progress";
import type { Innings, MatchState, Partnership } from "./state";

// Figures for the charts. Overs are numbered from 1.

export type OverFigures = { over: number; runs: number; wickets: number };

/**
 * Runs and wickets in each over. Penalty runs count in the over they were
 * awarded in, so the overs always add up to the total.
 */
export const runsPerOver = (innings: Innings): OverFigures[] => {
  let before = 0;
  return innings.overs
    .map((_, index) => {
      const { runs, wickets } = scoreAfter(innings, index + 1);
      const figures = {
        over: index + 1,
        runs: runs - before,
        wickets:
          wickets - innings.fallOfWickets.filter((w) => w.over <= index).length,
      };
      before = runs;
      return figures;
    })
    .filter(
      // An over that has only been given to a bowler hasn't happened yet.
      ({ runs, wickets }, index) =>
        runs > 0 || wickets > 0 || innings.overs[index].deliveries.length > 0,
    );
};

/** The score at the end of an over, or the latest one if it isn't over. */
export const scoreAfter = (innings: Innings, over: number) => ({
  runs: innings.timeline.findLast((point) => point.over <= over)?.runs ?? 0,
  wickets: innings.fallOfWickets.filter((fall) => fall.over <= over).length,
});

/** The innings to compare with this one: its own match or Super Over. */
export const inningsToCompare = (
  state: MatchState,
  innings: Innings,
): Innings[] => inningsInRound(state, innings.round);

export type PartnershipFigures = {
  /** 1 for the first wicket. */
  wicket: number;
  names: string[];
  runs: number;
  balls: number;
  unbroken: boolean;
};

/** Every partnership in order. One where nothing happened is left out. */
export const partnerships = (innings: Innings): PartnershipFigures[] => {
  const nameOf = (id: string) =>
    innings.batters.find(({ player }) => player.id === id)!.player.name;
  const figures = (
    { runs, balls, batterIds }: Partnership,
    index: number,
    unbroken: boolean,
  ) => ({
    wicket: index + 1,
    names: batterIds.map(nameOf),
    runs,
    balls,
    unbroken,
  });
  const { fallOfWickets, partnership } = innings;
  return [
    ...fallOfWickets.map((fall, index) =>
      figures(fall.partnership, index, false),
    ),
    figures(partnership, fallOfWickets.length, true),
  ].filter(({ runs, balls }) => runs > 0 || balls > 0);
};
