import {
  count,
  currentInnings,
  inningsEnd,
  nextStep,
  targetFor,
  tossText,
  type Innings,
  type InningsScorecard,
  type MatchState,
} from "@/domain";

// Wording for the scoring screens. It only describes what the engine says.

/** 1st, 2nd, 3rd, 11th, 21st */
export const ordinal = (value: number): string => {
  const teen = value % 100 >= 11 && value % 100 <= 13;
  const ending = teen ? "th" : (["th", "st", "nd", "rd"][value % 10] ?? "th");
  return `${value}${ending}`;
};

export const inningsTitle = (state: MatchState, innings: Innings): string =>
  innings.round > 0
    ? "Super Over"
    : `${ordinal(state.innings.indexOf(innings) + 1)} innings`;

export const overRuns = (over: Innings["overs"][number]): number =>
  over.deliveries.reduce((sum, { runs }) => sum + runs, 0);

/** "46* (34)", with the star for a batter who isn't out. */
export const battingText = ({
  runs,
  balls,
  status,
}: InningsScorecard["batting"][number]): string => {
  const isOut = status === "out" || status === "retiredOut";
  return `${runs}${isOut ? "" : "*"} (${balls})`;
};

export const topBatter = ({ batting }: InningsScorecard) =>
  [...batting].sort((a, b) => b.runs - a.runs || a.balls - b.balls).at(0);

export const bestBowler = ({ bowling }: InningsScorecard) =>
  [...bowling].sort((a, b) => b.wickets - a.wickets || a.runs - b.runs).at(0);

export const overText = (innings: Innings): string =>
  `${ordinal(innings.overs.length)} over: ${count(overRuns(innings.overs.at(-1)!), "run")}`;

/** What the side batting still needs, or null unless it is chasing. */
export const chaseOf = (state: MatchState, innings: Innings) => {
  const target = targetFor(state, innings);
  if (target === null || inningsEnd(state, innings)) return null;
  return {
    target,
    needed: target - innings.runs,
    ballsLeft: innings.maxOvers * 6 - innings.balls,
  };
};

/** Where an unfinished match stands, in one line. */
export const situationText = (state: MatchState): string => {
  const step = nextStep(state);
  if (step.type === "decideTie") return "Scores level";
  if (step.type === "startInnings" && state.innings.length > 0) {
    return step.round > 0 ? "Super Over" : "Innings break";
  }
  const innings = currentInnings(state);
  const chase = innings && chaseOf(state, innings);
  if (!chase) return tossText(state.match);
  const team = state.match.teams[innings.battingTeam].name;
  return `${team} need ${chase.needed} from ${count(chase.ballsLeft, "ball")}`;
};
