import {
  DEFAULT_RULES,
  replay,
  type Delivery,
  type Match,
  type MatchEvent,
  type MatchRules,
  type MatchState,
  type PlayerRef,
  type RunningWicket,
} from "..";

export const p = (id: string): PlayerRef => ({ id, name: id });
export const f = (id: string, substitute = false) => ({ ...p(id), substitute });

/** Team A wins the toss and bats. */
export const makeMatch = (rules: Partial<MatchRules> = {}): Match => ({
  id: "m1",
  createdAt: "2026-01-01T00:00:00.000Z",
  teams: { teamA: { name: "A" }, teamB: { name: "B" } },
  toss: { wonBy: "teamA", decision: "bat" },
  rules: { ...DEFAULT_RULES, oversPerInnings: 20, ...rules },
});

export const start = (s = "S", n = "N", b = "B"): MatchEvent => ({
  type: "inningsStarted",
  striker: p(s),
  nonStriker: p(n),
  bowler: p(b),
});
export const batterIn = (id = "X"): MatchEvent => ({
  type: "batterIn",
  batter: p(id),
});
export const over = (id: string): MatchEvent => ({
  type: "overStarted",
  bowler: p(id),
});
export const replaceBowler = (id: string): MatchEvent => ({
  type: "bowlerReplaced",
  bowler: p(id),
  reason: "injured",
});
export const retire = (
  reason: "hurt" | "out",
  batter: "striker" | "nonStriker" = "striker",
): MatchEvent => ({ type: "batterRetired", batter, reason });
export const penalty = (to: "teamA" | "teamB"): MatchEvent => ({
  type: "penaltyAwarded",
  to,
});
export const close = (
  reason: "declared" | "noBatterAvailable",
): MatchEvent => ({ type: "inningsClosed", reason });
export const superOver: MatchEvent = {
  type: "tieDecided",
  decision: "superOver",
};

type Extra = { ran?: number; short?: number; wicket?: RunningWicket };
const count = ({ ran = 0, short = 0 }: Extra) => ({ ran, short });

const FAIR = { type: "delivery", kind: "fair", mustRebowl: false } as const;
const NO_BALL = { type: "delivery", kind: "noBall" } as const;

/** Runs off the bat. */
export const bat = (
  ran: number,
  boundary: 0 | 4 | 6 = 0,
  extra: Extra = {},
): Delivery => ({
  ...FAIR,
  runsFrom: "bat",
  runs: { ...count({ ...extra, ran }), boundary },
  wicket: extra.wicket ?? null,
});
export const dot = bat(0);
export const four = bat(0, 4);
export const six = bat(0, 6);
export const body = (runsFrom: "bye" | "legBye", ran: number): Delivery => ({
  ...FAIR,
  runsFrom,
  runs: { ran, short: 0, boundary: 0 },
  wicket: null,
});
export const wide = (
  ran = 0,
  boundary: 0 | 4 = 0,
  extra: Extra = {},
): Delivery => ({
  type: "delivery",
  kind: "wide",
  runs: { ...count({ ...extra, ran }), boundary },
  wicket: extra.wicket ?? null,
});
export const noBall = (
  ran = 0,
  boundary: 0 | 4 | 6 = 0,
  extra: Extra = {},
): Delivery => ({
  ...NO_BALL,
  runsFrom: "bat",
  runs: { ...count({ ...extra, ran }), boundary },
  wicket: extra.wicket ?? null,
});
export const noBallBody = (
  runsFrom: "bye" | "legBye",
  ran: number,
): Delivery => ({
  ...NO_BALL,
  runsFrom,
  runs: { ran, short: 0, boundary: 0 },
  wicket: null,
});
export const bowled: Delivery = {
  ...FAIR,
  runs: null,
  wicket: { how: "bowled" },
};
export const caught = (by = "F", substitute = false): Delivery => ({
  ...FAIR,
  runs: null,
  wicket: { how: "caught", fielder: f(by, substitute) },
});
export const runOut = (
  out: "striker" | "nonStriker",
  crossed: boolean,
  fielders = [f("F")],
): RunningWicket => ({ how: "runOut", out, crossed, fielders });

export const times = <T>(count: number, item: T): T[] =>
  Array.from({ length: count }, () => item);

export const play = (
  events: MatchEvent[],
  rules: Partial<MatchRules> = {},
): MatchState => replay(makeMatch(rules), events);
