import {
  currentInnings,
  DEFAULT_RULES,
  nextStep,
  replay,
  whyCannotBowl,
  type Delivery,
  type Match,
  type MatchEvent,
  type MatchState,
  type PlayerRef,
  type TeamId,
} from "@scorehigh/engine";

// A made-up match for the demo. The balls are picked with fixed chances and a
// fixed seed, so it is the same match every time. The engine does the rest.

const MATCH: Match = {
  id: "demo",
  createdAt: "2026-01-01T10:00:00.000Z",
  teams: {
    teamA: { name: "Riverside Falcons" },
    teamB: { name: "Hill Road Strikers" },
  },
  toss: { wonBy: "teamA", decision: "bat" },
  rules: { ...DEFAULT_RULES, oversPerInnings: 10, maxOversPerBowler: 2 },
};

const NAMES: Record<TeamId, string[]> = {
  teamA: [
    "Arjun", "Sam", "Imran", "Leo", "Kabir", "Tom", "Dev", "Noor", "Eli",
    "Yash", "Max",
  ],
  teamB: [
    "Rohan", "Ben", "Zaid", "Neel", "Oscar", "Vikram", "Jon", "Farhan",
    "Aditya", "Luke", "Omar",
  ],
};
const squad = (team: TeamId): PlayerRef[] =>
  NAMES[team].map((name, index) => ({ id: `${team}-${index}`, name }));

/** Small seeded generator, the same in every browser. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const FAIR = { type: "delivery", kind: "fair", mustRebowl: false } as const;
const offBat = (ran: number, boundary: 0 | 4 | 6 = 0): Delivery => ({
  ...FAIR,
  runsFrom: "bat",
  runs: { ran, short: 0, boundary },
  wicket: null,
});

/** How often each kind of ball comes up. The chances add up to 1. */
const randomBall = (roll: number, fielder: PlayerRef, freeHit: boolean): Delivery => {
  const kinds: [number, Delivery][] = [
    [0.28, offBat(0)],
    [0.33, offBat(1)],
    [0.08, offBat(2)],
    [0.12, offBat(0, 4)],
    [0.05, offBat(0, 6)],
    [0.04, { type: "delivery", kind: "wide", runs: { ran: 0, short: 0, boundary: 0 }, wicket: null }],
    [0.01, { type: "delivery", kind: "noBall", runsFrom: "bat", runs: { ran: 1, short: 0, boundary: 0 }, wicket: null }],
    [0.02, { ...FAIR, runsFrom: "legBye", runs: { ran: 1, short: 0, boundary: 0 }, wicket: null }],
    [0.03, { ...FAIR, runs: null, wicket: { how: "bowled" } }],
    [0.04, { ...FAIR, runs: null, wicket: { how: "caught", fielder: { ...fielder, substitute: false } } }],
  ];
  let left = roll;
  for (const [chance, ball] of kinds) {
    left -= chance;
    // Nobody can be bowled or caught off a free hit.
    if (left < 0) return freeHit && ball.runs === null ? offBat(0) : ball;
  }
  return offBat(0);
};

const nextEvent = (state: MatchState, random: () => number): MatchEvent | null => {
  const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];
  const step = nextStep(state);
  const innings = currentInnings(state);
  if (step.type === "startInnings") {
    const batting = squad(step.battingTeam);
    const bowling = squad(step.battingTeam === "teamA" ? "teamB" : "teamA");
    return {
      type: "inningsStarted",
      striker: batting[0],
      nonStriker: batting[1],
      bowler: bowling[10],
    };
  }
  if (!innings) return null;
  if (step.type === "newBatter") {
    return {
      type: "batterIn",
      batter: squad(innings.battingTeam)[innings.batters.length],
    };
  }
  // The last six are the bowlers.
  const { bowlingTeam, overs, round } = innings;
  if (step.type === "newOver") {
    const free = squad(bowlingTeam)
      .slice(5)
      .filter((bowler) => !whyCannotBowl(state, bowlingTeam, round, innings, overs.length, bowler));
    return { type: "overStarted", bowler: pick(free) };
  }
  if (step.type !== "ball") return null;
  const bowlerId = overs.at(-1)?.bowlerIds.at(-1);
  const fielders = squad(bowlingTeam).filter(({ id }) => id !== bowlerId);
  return randomBall(random(), pick(fielders), innings.freeHit);
};

/** Picked for its finish: a boundary off the last ball wins it. */
const SEED = 3822;

export type Demo = {
  match: Match;
  events: MatchEvent[];
  /** Where the demo starts: a few overs into the chase. */
  from: number;
};

export const createDemo = (seed = SEED): Demo => {
  const random = seeded(seed);
  const events: MatchEvent[] = [];
  let from = 0;
  for (;;) {
    const state = replay(MATCH, events);
    const chase = state.innings.at(1);
    if (from === 0 && chase && chase.balls >= 24) from = events.length;
    const event = nextEvent(state, random);
    if (!event) return { match: MATCH, events, from };
    events.push(event);
  }
};

