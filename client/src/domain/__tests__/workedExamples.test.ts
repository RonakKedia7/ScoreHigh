import {
  batterStatusText,
  currentInnings,
  nextStep,
  resultText,
  targetFor,
  whyCannotBowl,
  type MatchEvent,
  type MatchRules,
  type MatchState,
} from "..";
import {
  bat,
  batterIn,
  body,
  bowled,
  caught,
  close,
  dot,
  four,
  noBall,
  noBallBody,
  over,
  p,
  penalty,
  play,
  replaceBowler,
  retire,
  runOut,
  six,
  start,
  times,
  wide,
} from "../testing/builders";

// The numbered examples in section 11 of docs/scoring-rules.md.

const summary = (state: MatchState) => {
  const innings = currentInnings(state)!;
  const batter = (id: string) => {
    const found = innings.batters.find(({ player }) => player.id === id);
    return found && `${found.runs} (${found.balls})`;
  };
  const bowler = innings.bowlers.find(({ player }) => player.id === "B")!;
  return {
    score: `${innings.runs}/${innings.wickets}`,
    S: batter("S"),
    fours: innings.batters.reduce((sum, { fours }) => sum + fours, 0),
    extras: innings.extras,
    conceded: bowler.runs,
    bowlerWickets: bowler.wickets,
    balls: innings.balls,
    faces: innings.strikerId,
  };
};

const NO_EXTRAS = { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalties: 0 };
const base = {
  score: "0/0",
  S: "0 (0)",
  fours: 0,
  extras: NO_EXTRAS,
  conceded: 0,
  bowlerWickets: 0,
  balls: 0,
  faces: "S",
};

const extras = (values: Partial<typeof NO_EXTRAS>) => ({
  ...NO_EXTRAS,
  ...values,
});

type Row = [string, MatchEvent[], Partial<typeof base>];

const examples: Row[] = [
  ["1 wide to the boundary", [wide(0, 4)],
    { score: "5/0", extras: extras({ wides: 5 }), conceded: 5 }],
  ["2 wide, ran 1", [wide(1)],
    { score: "2/0", extras: extras({ wides: 2 }), conceded: 2, faces: "N" }],
  ["3 no-ball hit for 4", [noBall(0, 4)],
    { score: "5/0", S: "4 (1)", fours: 1, extras: extras({ noBalls: 1 }), conceded: 5 }],
  ["4 no-ball, 2 leg byes", [noBallBody("legBye", 2)],
    { score: "3/0", S: "0 (1)", extras: extras({ noBalls: 1, legByes: 2 }), conceded: 1 }],
  ["5 overthrow to the boundary", [bat(1, 4)],
    { score: "5/0", S: "5 (1)", conceded: 5, balls: 1, faces: "N" }],
  ["6 all-run 4", [bat(4)],
    { score: "4/0", S: "4 (1)", conceded: 4, balls: 1 }],
  ["7 one short of 3", [bat(3, 0, { short: 1 })],
    { score: "2/0", S: "2 (1)", conceded: 2, balls: 1, faces: "N" }],
  ["8 caught", [caught(), batterIn()],
    { score: "0/1", S: "0 (1)", bowlerWickets: 1, balls: 1, faces: "X" }],
  ["9 run out on the second, not crossed",
    [bat(1, 0, { wicket: runOut("striker", false) }), batterIn()],
    { score: "1/1", S: "1 (1)", conceded: 1, balls: 1, faces: "N" }],
  ["10 run out on the second, crossed",
    [bat(1, 0, { wicket: runOut("striker", true) }), batterIn()],
    { score: "1/1", S: "1 (1)", conceded: 1, balls: 1, faces: "X" }],
  ["11 non-striker run out, crossed",
    [bat(0, 0, { wicket: runOut("nonStriker", true) }), batterIn()],
    { score: "0/1", S: "0 (1)", balls: 1, faces: "X" }],
  ["12 stumped off a wide",
    [{ type: "delivery", kind: "wide", runs: null, wicket: { how: "stumped", keeper: { ...p("K"), substitute: false } } }, batterIn()],
    { score: "1/1", extras: extras({ wides: 1 }), conceded: 1, bowlerWickets: 1, faces: "X" }],
  ["13 run out off a no-ball",
    [noBall(0, 0, { wicket: runOut("striker", false) }), batterIn()],
    { score: "1/1", S: "0 (1)", extras: extras({ noBalls: 1 }), conceded: 1, faces: "X" }],
  ["14 single off the last ball", [...times(5, dot), bat(1)],
    { score: "1/0", S: "1 (6)", conceded: 1, balls: 6 }],
  ["15 retired hurt", [four, six, retire("hurt"), batterIn()],
    { score: "10/0", S: "10 (2)", fours: 1, conceded: 10, balls: 2, faces: "X" }],
  ["16 penalty to the batting side", [penalty("teamA")],
    { score: "5/0", extras: extras({ penalties: 5 }) }],
];

test.each(examples)("%s", (_name, events, expected) => {
  expect(summary(play([start(), ...events]))).toEqual({ ...base, ...expected });
});

test("15 retired hurt reads as not out", () => {
  const state = play([start(), retire("hurt"), batterIn()]);
  expect(batterStatusText(state.innings[0].batters[0])).toBe("retired not out");
});

test("17 penalty to a side that hasn't batted starts its innings on 5", () => {
  const state = play([
    start(), penalty("teamB"), close("declared"), start("B", "B2", "S"),
  ]);
  expect(state.innings[0].runs).toBe(0);
  expect(state.innings[1]).toMatchObject({ runs: 5, extras: { penalties: 5 } });
});

/** Team A makes `runs` in one over, then team B starts its chase. */
const chase = (runs: number, rules: Partial<MatchRules> = {}) => {
  const first = [bat(runs), ...times(5, dot)];
  return (events: MatchEvent[]) =>
    play([start(), ...first, start("S2", "N2", "S"), ...events], {
      oversPerInnings: 1,
      ...rules,
    });
};

test("18 penalty to the fielding side raises the target", () => {
  const state = chase(2)([penalty("teamA")]);
  expect(targetFor(state, state.innings[1])).toBe(8);
  expect(state.innings[1].runs).toBe(0);
});

test.each([
  ["19 only the winning run counts", bat(2), 1, 0],
  ["20 a winning boundary counts in full", four, 4, 0],
  ["21 the no-ball wins it before the six", noBall(0, 6), 0, 1],
])("%s", (_name, ball, batterRuns, noBalls) => {
  const state = chase(0)([ball]);
  const innings = state.innings[1];
  expect(innings.batters[0].runs).toBe(batterRuns);
  expect(innings.extras.noBalls).toBe(noBalls);
  expect(innings.runs).toBe(batterRuns + noBalls);
  expect(resultText(state)).toBe("B won by 10 wickets");
});

test("22 the free hit carries over a wide", () => {
  const events = [start(), noBall(), wide()];
  expect(currentInnings(play(events))).toMatchObject({ runs: 2, freeHit: true });
  expect(() => play([...events, bowled])).toThrow("free hit");
  expect(currentInnings(play([...events, dot]))!.freeHit).toBe(false);
});

test("23 a leg bye doesn't spoil a maiden", () => {
  const state = play([start(), ...times(5, dot), body("legBye", 1)]);
  expect(summary(state)).toMatchObject({ score: "1/0", faces: "S" });
  expect(state.innings[0].bowlers[0].maidens).toBe(1);
});

test("24 bowler injured mid-over", () => {
  const state = play([start(), dot, dot, dot, replaceBowler("C"), dot, dot, dot]);
  const [innings] = state.innings;
  expect(innings.bowlers.map(({ maidens }) => maidens)).toEqual([0, 0]);
  expect(innings.strikerId).toBe("N");
  for (const id of ["B", "C"]) {
    expect(whyCannotBowl(state, "teamB", 0, innings, 1, p(id))).toMatch("last over");
  }
  expect(nextStep(state).type).toBe("newOver");
});

const overs = (count: number) =>
  Array.from({ length: count }, (_, i) => [
    ...(i > 0 ? [over(i % 2 ? "C" : "B")] : []),
    ...times(6, dot),
  ]).flat();

test("25 declaring leaves the other side its full overs", () => {
  const wickets = ["X1", "X2", "X3", "X4"].flatMap((id) => [bowled, batterIn(id)]);
  const state = play([
    start(), ...times(6, six), over("C"), ...times(6, six),
    over("B"), ...times(6, six), over("C"), ...times(6, six),
    over("B"), six, ...wickets, dot, over("C"), ...times(6, dot),
    close("declared"), start("B", "C", "S"),
  ]);
  const [first, second] = state.innings;
  expect(`${first.runs}/${first.wickets}`).toBe("150/4");
  expect(targetFor(state, second)).toBe(151);
  expect(second.maxOvers).toBe(20);
});

test("26 rain during the first innings cuts both sides", () => {
  const reduced: MatchEvent = { type: "oversReduced", overs: 12 };
  const state = play([start(), ...overs(8), reduced, over("B"), ...overs(4), start("B", "C", "S")]);
  expect(state.innings.map(({ maxOvers, balls }) => [maxOvers, balls])).toEqual([[12, 72], [12, 0]]);
  expect(() => play([start(), ...overs(8), { ...reduced, overs: 7 }])).toThrow("8 overs");
});

test("27 play stops for good", () => {
  const state = chase(5)([{ type: "matchEndedEarly", how: "noResult", note: "Rain" }]);
  expect(resultText(state)).toBe("No result");
});

test("28 the chasing side gives up", () => {
  const state = chase(5)([{ type: "matchEndedEarly", how: "conceded", by: "teamB" }]);
  expect(resultText(state)).toBe("A won, match conceded");
});
