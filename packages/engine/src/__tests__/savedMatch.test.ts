import {
  inningsScorecard,
  replay,
  resultText,
  type Match,
  type MatchEvent,
} from "..";
import saved from "./fixtures/savedMatchV1.json";

// A match exactly as version 1.0 saved it. If this fails, an update would
// change or break matches already on people's phones. Fix the code, and don't
// edit the saved match.

const EVERY_EVENT: Record<MatchEvent["type"], true> = {
  inningsStarted: true,
  delivery: true,
  batterIn: true,
  overStarted: true,
  bowlerReplaced: true,
  batterRetired: true,
  dismissedBetweenBalls: true,
  penaltyAwarded: true,
  strikeCorrected: true,
  inningsClosed: true,
  oversReduced: true,
  tieDecided: true,
  matchEndedEarly: true,
};

test("a match saved by version 1.0 opens with the same figures", () => {
  const { match, events } = saved as { match: Match; events: MatchEvent[] };
  expect(new Set(events.map(({ type }) => type))).toEqual(
    new Set(Object.keys(EVERY_EVENT)),
  );
  const state = replay(match, events);
  const cards = state.innings.map((innings) => inningsScorecard(state, innings));
  expect({ result: resultText(state), cards }).toMatchSnapshot();
});
