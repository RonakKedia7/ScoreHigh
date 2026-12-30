import type { Fielder } from "./events";
import type { Match, PlayerRef } from "./match";
import { matchResult, targetFor } from "./progress";
import type {
  BatterInnings,
  Dismissal,
  FallOfWicket,
  Innings,
  MatchState,
  ScoredDelivery,
} from "./state";

// Turns match state into the figures and wording people read.

export const formatOvers = (balls: number): string =>
  `${Math.floor(balls / 6)}.${balls % 6}`;

/** Runs per 100 balls, or null before facing one. */
export const strikeRate = (runs: number, balls: number): number | null =>
  balls > 0 ? (runs * 100) / balls : null;

/** Runs per over, or null before a ball counts. */
export const runRate = (runs: number, balls: number): number | null =>
  balls > 0 ? (runs * 6) / balls : null;

const fielderName = ({ name, substitute }: Fielder) =>
  substitute ? `sub (${name})` : name;

const dismissalText = ({ how, bowler, fielders }: Dismissal): string => {
  switch (how) {
    case "bowled":
      return `b ${bowler.name}`;
    case "caught":
      return fielders[0].id === bowler.id
        ? `c & b ${bowler.name}`
        : `c ${fielderName(fielders[0])} b ${bowler.name}`;
    case "lbw":
      return `lbw b ${bowler.name}`;
    case "stumped":
      return `st ${fielderName(fielders[0])} b ${bowler.name}`;
    case "hitWicket":
      return `hit wicket b ${bowler.name}`;
    case "runOut":
      return fielders.length > 0
        ? `run out (${fielders.map(fielderName).join("/")})`
        : "run out";
    case "obstructingField":
      return "obstructing the field";
    case "hitBallTwice":
      return "hit the ball twice";
    case "timedOut":
      return "timed out";
  }
};

export const batterStatusText = (batter: BatterInnings): string => {
  if (batter.dismissal) return dismissalText(batter.dismissal);
  if (batter.status === "retiredHurt") return "retired not out";
  if (batter.status === "retiredOut") return "retired out";
  return "not out";
};

/** Short label for the ball-by-ball view, such as 4, W, 2wd or 5nb. */
export const ballLabel = ({ delivery, runs, wicket }: ScoredDelivery) => {
  const suffix = wicket ? "W" : "";
  if (delivery.kind === "wide") return `${runs}wd${suffix}`;
  if (delivery.kind === "noBall") return `${runs}nb${suffix}`;
  if ("runsFrom" in delivery && delivery.runsFrom !== "bat") {
    return `${runs}${delivery.runsFrom === "bye" ? "b" : "lb"}${suffix}`;
  }
  return wicket ? `${runs || ""}W` : `${runs}`;
};

export type InningsScorecard = {
  round: number;
  battingTeamName: string;
  bowlingTeamName: string;
  runs: number;
  wickets: number;
  overs: string;
  runRate: number | null;
  target: number | null;
  extras: Innings["extras"] & { total: number };
  batting: (Pick<
    BatterInnings,
    "player" | "runs" | "balls" | "fours" | "sixes" | "status"
  > & { strikeRate: number | null; statusText: string })[];
  /** Players named so far who haven't batted. */
  didNotBat: PlayerRef[];
  bowling: {
    player: PlayerRef;
    overs: string;
    maidens: number;
    runs: number;
    wickets: number;
    economy: number | null;
  }[];
  fallOfWickets: (FallOfWicket & { wicket: number; overs: string })[];
};

export const inningsScorecard = (
  state: MatchState,
  innings: Innings,
): InningsScorecard => {
  const { extras } = innings;
  const { teams } = state.match;
  const batted = new Set(innings.batters.map(({ player }) => player.id));

  return {
    round: innings.round,
    battingTeamName: teams[innings.battingTeam].name,
    bowlingTeamName: teams[innings.bowlingTeam].name,
    runs: innings.runs,
    wickets: innings.wickets,
    overs: formatOvers(innings.balls),
    runRate: runRate(innings.runs, innings.balls),
    target: targetFor(state, innings),
    extras: {
      ...extras,
      total:
        extras.wides +
        extras.noBalls +
        extras.byes +
        extras.legByes +
        extras.penalties,
    },
    batting: innings.batters.map((batter) => ({
      player: batter.player,
      runs: batter.runs,
      balls: batter.balls,
      fours: batter.fours,
      sixes: batter.sixes,
      status: batter.status,
      strikeRate: strikeRate(batter.runs, batter.balls),
      statusText: batterStatusText(batter),
    })),
    didNotBat: state.players[innings.battingTeam].filter(
      ({ id }) => !batted.has(id),
    ),
    bowling: innings.bowlers.map((bowler) => ({
      player: bowler.player,
      overs: formatOvers(bowler.balls),
      maidens: bowler.maidens,
      runs: bowler.runs,
      wickets: bowler.wickets,
      economy: runRate(bowler.runs, bowler.balls),
    })),
    fallOfWickets: innings.fallOfWickets.map((fall, index) => ({
      ...fall,
      wicket: index + 1,
      overs: formatOvers(fall.balls),
    })),
  };
};

/** "1 run", "2 runs" */
export const count = (value: number, noun: string) =>
  `${value} ${noun}${value === 1 ? "" : "s"}`;

/** Null while the match is still being played. */
export const resultText = (state: MatchState): string | null => {
  const result = matchResult(state);
  if (!result) return null;
  if (result.type === "tie") return "Match tied";
  if (result.type === "noResult") return "No result";

  const winner = state.match.teams[result.winner].name;
  switch (result.by) {
    case "runs":
      return `${winner} won by ${count(result.margin, "run")}`;
    case "wickets":
      return `${winner} won by ${count(result.margin, "wicket")}`;
    case "penaltyRuns":
      return `${winner} won by penalty runs`;
    case "superOver":
      return `Match tied, ${winner} won the Super Over`;
    case "conceded":
      return `${winner} won, match conceded`;
    case "awarded":
      return `${winner} won, match awarded`;
  }
};

export const tossText = ({ teams, toss }: Match): string =>
  `${teams[toss.wonBy].name} won the toss and chose to ${toss.decision}`;

/** Headline figures for the match list. */
export type MatchSummary = {
  finished: boolean;
  result: string | null;
  innings: {
    round: number;
    teamName: string;
    runs: number;
    wickets: number;
    overs: string;
  }[];
};

export const summarise = (state: MatchState): MatchSummary => {
  const result = resultText(state);
  return {
    finished: result !== null,
    result,
    innings: state.innings.map((innings) => ({
      round: innings.round,
      teamName: state.match.teams[innings.battingTeam].name,
      runs: innings.runs,
      wickets: innings.wickets,
      overs: formatOvers(innings.balls),
    })),
  };
};
