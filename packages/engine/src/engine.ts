import { applyEvent, ScoringError } from "./applyEvent";
import type { MatchEvent } from "./events";
import type { Match, MatchRules } from "./match";
import { createState, type MatchState } from "./state";

export const MAX_OVERS = 50;

/** The first problem with the settings, or null if a match can start. */
export const whyRulesInvalid = (rules: MatchRules): string | null => {
  const { oversPerInnings, playersPerSide, maxOversPerBowler } = rules;
  const inRange = (value: number, min: number, max: number) =>
    Number.isInteger(value) && value >= min && value <= max;

  if (!inRange(oversPerInnings, 1, MAX_OVERS)) {
    return `Overs must be a whole number from 1 to ${MAX_OVERS}.`;
  }
  if (!inRange(playersPerSide, 2, 15)) {
    return "Players per side must be from 2 to 15.";
  }
  if (!inRange(rules.wide.penaltyRuns, 0, 10)) {
    return "Runs for a wide must be from 0 to 10.";
  }
  if (!inRange(rules.noBall.penaltyRuns, 0, 10)) {
    return "Runs for a no-ball must be from 0 to 10.";
  }
  if (maxOversPerBowler !== null) {
    if (!inRange(maxOversPerBowler, 1, MAX_OVERS)) {
      return "Overs per bowler must be at least 1.";
    }
    if (maxOversPerBowler * playersPerSide < oversPerInnings) {
      return "There aren't enough bowlers to bowl all the overs.";
    }
  }
  return null;
};

/** Calculates the match from its events. Throws ScoringError if one is invalid. */
export const replay = (match: Match, events: MatchEvent[]): MatchState => {
  const problem = whyRulesInvalid(match.rules);
  if (problem) throw new ScoringError(problem);

  const state = createState(match);
  for (const event of events) applyEvent(state, event);
  return state;
};

export type RecordAttempt =
  | { ok: true; state: MatchState }
  | { ok: false; reason: string };

/** Checks an event before it is saved. `events` must already be valid. */
export const tryEvent = (
  match: Match,
  events: MatchEvent[],
  event: MatchEvent,
): RecordAttempt => {
  try {
    return { ok: true, state: replay(match, [...events, event]) };
  } catch (error) {
    if (error instanceof ScoringError) {
      return { ok: false, reason: error.message };
    }
    throw error;
  }
};
