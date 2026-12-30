import type { Delivery } from "../events";
import { DEFAULT_RULES, defaultMinOversForDlsResult } from "../match";

// The event types should make impossible deliveries impossible to write.
// `bun run typecheck` enforces this: an unused @ts-expect-error is an error.

const fielder = { id: "f1", name: "Fielder", substitute: false };
const noRuns = { ran: 0, short: 0, boundary: 0 } as const;

export const possible: Delivery[] = [
  // Run out going for a second run off a wide.
  {
    type: "delivery",
    kind: "wide",
    runs: { ran: 1, short: 0, boundary: 0 },
    wicket: { how: "runOut", out: "striker", crossed: false, fielders: [] },
  },
  { type: "delivery", kind: "wide", runs: null, wicket: { how: "stumped", keeper: fielder } },
  // Leg byes off a no-ball.
  {
    type: "delivery",
    kind: "noBall",
    runsFrom: "legBye",
    runs: { ran: 0, short: 0, boundary: 4 },
    wicket: null,
  },
];

export const impossible: Delivery[] = [
  // @ts-expect-error Caught is not possible off a no-ball (21.17).
  { type: "delivery", kind: "noBall", runs: null, wicket: { how: "caught", fielder } },
  // @ts-expect-error Bowled is not possible off a wide (22.9).
  { type: "delivery", kind: "wide", runs: null, wicket: { how: "bowled" } },
  // @ts-expect-error Runs do not count when a batter is bowled (18.8).
  { type: "delivery", kind: "fair", mustRebowl: false, runsFrom: "bat", runs: noRuns, wicket: { how: "bowled" } },
  // @ts-expect-error A boundary 6 must come off the bat (19.7.1).
  { type: "delivery", kind: "fair", mustRebowl: false, runsFrom: "bye", runs: { ran: 0, short: 0, boundary: 6 }, wicket: null },
  // @ts-expect-error Runs off a wide are never off the bat (22.7).
  { type: "delivery", kind: "wide", runsFrom: "bat", runs: noRuns, wicket: null },
];

test("defaults follow the Laws, with free hits on", () => {
  expect(DEFAULT_RULES).toEqual({
    playersPerSide: 11,
    wide: { enabled: true, penaltyRuns: 1, countsAsBall: false },
    noBall: { enabled: true, penaltyRuns: 1, countsAsBall: false },
    freeHitAfterNoBall: true,
    lastManStands: false,
    maxOversPerBowler: null,
    dlsAverageScore: 200,
  });
});

test.each([
  [6, 2],
  [10, 3],
  [20, 5],
  [50, 20],
])("a %i-over match needs %i overs for a DLS result", (overs, minimum) => {
  expect(defaultMinOversForDlsResult(overs)).toBe(minimum);
});
