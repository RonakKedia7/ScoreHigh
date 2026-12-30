import type { TeamId } from "./match";
import { otherTeam, type Innings, type MatchState } from "./state";

// Questions about where the match is up to. All are worked out from the state
// each time, so a late penalty can reopen or change a result (Law 41.17.2).

export type InningsEnd =
  | "targetReached"
  | "allOut"
  | "oversBowled"
  | "noBatterAvailable"
  | "declared";

export type NextStep =
  | { type: "startInnings"; battingTeam: TeamId; round: number }
  | { type: "newBatter" }
  | { type: "newOver" }
  | { type: "ball" }
  | { type: "decideTie" }
  | { type: "finished" };

export type Result =
  | { type: "won"; winner: TeamId; by: "runs" | "wickets"; margin: number }
  | {
      type: "won";
      winner: TeamId;
      by: "penaltyRuns" | "superOver" | "conceded" | "awarded";
    }
  | { type: "tie" }
  | { type: "noResult"; note: string };

export const currentRound = (state: MatchState): number => state.superOvers;

export const inningsInRound = (state: MatchState, round: number): Innings[] =>
  state.innings.filter((innings) => innings.round === round);

export const currentInnings = (state: MatchState): Innings | null =>
  state.innings.at(-1) ?? null;

/** Runs needed to win, or null in the innings that sets the target. */
export const targetFor = (
  state: MatchState,
  innings: Innings,
): number | null => {
  const first = inningsInRound(state, innings.round)[0];
  return first && first !== innings ? first.runs + 1 : null;
};

/** Why the innings is over, ignoring the target. */
const inningsCompleted = (innings: Innings): InningsEnd | null => {
  if (innings.closed) return innings.closed;
  if (innings.wickets >= innings.maxWickets) return "allOut";
  if (innings.balls >= innings.maxOvers * 6) return "oversBowled";
  return null;
};

export const inningsEnd = (
  state: MatchState,
  innings: Innings,
): InningsEnd | null => {
  const target = targetFor(state, innings);
  if (target !== null && innings.runs >= target) return "targetReached";
  return inningsCompleted(innings);
};

const firstToBat = (state: MatchState, round: number): TeamId => {
  if (round > 0) {
    // Whoever batted second last time bats first in the Super Over.
    return inningsInRound(state, round - 1)[1].battingTeam;
  }
  const { wonBy, decision } = state.match.toss;
  return decision === "bat" ? wonBy : otherTeam(wonBy);
};

/** Null while the round is still being played. */
const roundOutcome = (state: MatchState, round: number): Result | null => {
  const [first, second] = inningsInRound(state, round);
  if (!first || !second || !inningsEnd(state, second)) return null;
  if (first.runs === second.runs) return { type: "tie" };

  const winner = first.runs > second.runs ? first : second;
  if (round > 0) {
    return { type: "won", winner: winner.battingTeam, by: "superOver" };
  }
  if (winner === first) {
    const margin = first.runs - second.runs;
    return { type: "won", winner: first.battingTeam, by: "runs", margin };
  }
  const neededPenalty =
    inningsCompleted(second) !== null &&
    second.runs - second.penaltiesAfterEnd <= first.runs;
  if (neededPenalty) {
    return { type: "won", winner: second.battingTeam, by: "penaltyRuns" };
  }
  const margin = second.maxWickets - second.wickets;
  return { type: "won", winner: second.battingTeam, by: "wickets", margin };
};

export const matchResult = (state: MatchState): Result | null => {
  const early = state.endedEarly;
  if (early) {
    return early.how === "noResult"
      ? { type: "noResult", note: early.note }
      : { type: "won", winner: early.winner, by: early.how };
  }
  const outcome = roundOutcome(state, currentRound(state));
  if (outcome?.type === "tie" && !state.tieAccepted) return null;
  return outcome;
};

export const nextStep = (state: MatchState): NextStep => {
  if (matchResult(state)) return { type: "finished" };

  const round = currentRound(state);
  if (roundOutcome(state, round)) return { type: "decideTie" };

  const innings = currentInnings(state);
  if (!innings || innings.round !== round) {
    return { type: "startInnings", battingTeam: firstToBat(state, round), round };
  }
  if (inningsEnd(state, innings)) {
    return { type: "startInnings", battingTeam: innings.bowlingTeam, round };
  }
  const batterMissing =
    innings.strikerId === null ||
    (innings.nonStrikerId === null && !innings.battingAlone);
  if (batterMissing) return { type: "newBatter" };
  if (innings.overs.at(-1)!.balls >= 6) return { type: "newOver" };
  return { type: "ball" };
};

/** The innings being played, or null between innings and after the match. */
export const inningsInPlay = (state: MatchState): Innings | null => {
  const { type } = nextStep(state);
  return type === "newBatter" || type === "newOver" || type === "ball"
    ? currentInnings(state)
    : null;
};

/** Only the side batting first can declare (Law 15.1). */
export const canDeclare = (state: MatchState): boolean =>
  state.innings.length === 1 && inningsInPlay(state) !== null;

/** Overs can be cut only until the first innings ends. */
export const canReduceOvers = (state: MatchState): boolean =>
  state.oversPerInnings > 1 &&
  (canDeclare(state) ||
    (state.innings.length === 0 && nextStep(state).type === "startInnings"));
