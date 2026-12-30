import {
  currentInnings,
  DEFAULT_RULES,
  inningsEnd,
  inningsScorecard,
  nextStep,
  resultText,
  tryEvent,
  whyRulesInvalid,
  type MatchEvent,
} from "..";
import {
  bat,
  batterIn,
  body,
  bowled,
  caught,
  close,
  dot,
  f,
  four,
  makeMatch,
  noBall,
  over,
  p,
  penalty,
  play,
  replaceBowler,
  retire,
  runOut,
  six,
  start,
  superOver,
  times,
  wide,
} from "../testing/builders";

const innings = (...args: Parameters<typeof play>) =>
  currentInnings(play(...args))!;
const step = (...args: Parameters<typeof play>) => nextStep(play(...args)).type;

const oneOver = { oversPerInnings: 1 };
const startB: MatchEvent = start("b1", "b2", "S");
/** Both sides score 0 in a one-over match. */
const tie = [start(), ...times(6, dot), startB, ...times(6, dot)];

describe("strike after a run out", () => {
  // [completed runs, crossed, who is out, who faces once X is in]
  test.each([
    [0, false, "striker", "X"],
    [0, true, "striker", "N"],
    [1, false, "striker", "N"],
    [1, true, "striker", "X"],
    [2, false, "striker", "X"],
    [2, true, "striker", "N"],
    [0, false, "nonStriker", "S"],
    [0, true, "nonStriker", "X"],
    [1, false, "nonStriker", "X"],
    [1, true, "nonStriker", "S"],
    [2, false, "nonStriker", "S"],
    [2, true, "nonStriker", "X"],
  ] as const)("%i ran, crossed %s, %s out", (ran, crossed, out, faces) => {
    const ball = bat(ran, 0, { wicket: runOut(out, crossed) });
    expect(innings([start(), ball, batterIn()]).strikerId).toBe(faces);
  });

  test("the over ending swaps strike after the wicket", () => {
    const ball = bat(0, 0, { wicket: runOut("striker", false) });
    const state = innings([start(), ...times(5, dot), ball, batterIn()]);
    expect(state.strikerId).toBe("N");
  });
});

test("obstructing a catch lets the captain choose who faces", () => {
  const ball = (nextToFace: "newBatter" | "notOutBatter"): MatchEvent => ({
    type: "delivery",
    kind: "fair",
    mustRebowl: false,
    runs: null,
    wicket: { how: "obstructedCatch", nextToFace },
  });
  expect(innings([start(), ball("newBatter"), batterIn()]).strikerId).toBe("X");
  const other = innings([start(), ball("notOutBatter"), batterIn()]);
  expect(other.strikerId).toBe("N");
  expect(other.bowlers[0].wickets).toBe(0);
});

describe("extras settings", () => {
  test("a wide worth nothing still isn't a ball by default", () => {
    const rules = { wide: { enabled: true, penaltyRuns: 0, countsAsBall: false } };
    expect(innings([start(), wide()], rules)).toMatchObject({ runs: 0, balls: 0 });
  });

  test("wides can count as a ball without being faced", () => {
    const rules = { wide: { enabled: true, penaltyRuns: 1, countsAsBall: true } };
    const state = innings([start(), ...times(6, wide())], rules);
    expect(state).toMatchObject({ runs: 6, balls: 6, strikerId: "N" });
    expect(state.batters[0].balls).toBe(0);
  });

  test("switched-off extras are refused", () => {
    const off = { enabled: false, penaltyRuns: 1, countsAsBall: false };
    expect(() => play([start(), wide()], { wide: off })).toThrow("switched off");
    expect(() => play([start(), noBall()], { noBall: off })).toThrow("switched off");
  });

  test("a bowler with only wides is on the card", () => {
    const state = play([start(), wide()]);
    expect(inningsScorecard(state, state.innings[0]).bowling).toEqual([
      { player: p("B"), overs: "0.0", maidens: 0, runs: 1, wickets: 0, economy: null },
    ]);
  });

  test("free hits can be switched off", () => {
    const rules = { freeHitAfterNoBall: false };
    expect(innings([start(), noBall(), bowled], rules).wickets).toBe(1);
  });
});

describe("retirement", () => {
  test("retired hurt keeps the partnership and can resume", () => {
    const events = [start(), four, retire("hurt"), batterIn(), bat(2), bowled, batterIn("S"), six];
    const state = innings(events);
    expect(state.batters[0]).toMatchObject({ runs: 10, balls: 2, status: "batting" });
    expect(state.fallOfWickets[0].partnership).toEqual({ runs: 6, balls: 3, batterIds: ["S", "N", "X"] });
    expect(state.wickets).toBe(1);
  });

  test("a returning retired out batter cancels that wicket", () => {
    const events = [start(), four, retire("out"), batterIn(), bat(2), bowled];
    expect(innings(events).wickets).toBe(2);
    const state = innings([...events, batterIn("S")]);
    expect(state.wickets).toBe(1);
    expect(state.fallOfWickets).toHaveLength(1);
    expect(state.fallOfWickets[0].partnership).toEqual({ runs: 6, balls: 3, batterIds: ["S", "N", "X"] });
  });

  test("the non-striker can retire at the end of an over", () => {
    const events = [start(), ...times(6, dot), retire("hurt", "nonStriker"), batterIn()];
    expect(innings(events)).toMatchObject({ strikerId: "N", nonStrikerId: "X" });
    expect(step(events)).toBe("newOver");
  });
});

describe("wickets between balls", () => {
  test("non-striker run out by the bowler", () => {
    const events: MatchEvent[] = [
      start(),
      { type: "dismissedBetweenBalls", how: "runOutNonStriker" },
      batterIn(),
    ];
    expect(innings(events)).toMatchObject({ wickets: 1, balls: 0, strikerId: "S", nonStrikerId: "X" });
  });

  test("timed out", () => {
    const events: MatchEvent[] = [
      start(),
      bowled,
      { type: "dismissedBetweenBalls", how: "timedOut", batter: p("T") },
    ];
    expect(innings(events)).toMatchObject({ wickets: 2, balls: 1 });
    expect(innings(events).bowlers[0].wickets).toBe(1);
    expect(step(events)).toBe("newBatter");
  });
});

describe("end of an innings", () => {
  const three = { playersPerSide: 3 };

  test("all out needs no extra batter", () => {
    const events = [start(), bowled, batterIn(), bowled];
    const state = play(events, three);
    expect(inningsEnd(state, state.innings[0])).toBe("allOut");
    expect(nextStep(state)).toEqual({ type: "startInnings", battingTeam: "teamB", round: 0 });
    expect(() => play([...events, batterIn("Y")], three)).toThrow("Start the innings");
  });

  test("last man stands: the last batter always faces", () => {
    const rules = { ...three, lastManStands: true };
    const events = [start(), bowled, batterIn(), bowled, bat(1), bat(3), dot, dot];
    const state = innings(events, rules);
    expect(state).toMatchObject({ strikerId: "N", nonStrikerId: null, battingAlone: true, runs: 4 });
    expect(step(events, rules)).toBe("newOver");
    const out = play([...events, over("C"), bowled], rules);
    expect(inningsEnd(out, out.innings[0])).toBe("allOut");
  });

  test("last man stands carries on when a retired batter can't return", () => {
    const rules = { ...three, lastManStands: true };
    const events = [start(), retire("hurt"), batterIn(), bowled];
    expect(step(events, rules)).toBe("newBatter");
    const state = innings([...events, close("noBatterAvailable"), bat(1)], rules);
    expect(state).toMatchObject({ battingAlone: true, strikerId: "N", closed: null });
  });

  test("no batter available ends the innings", () => {
    const events = [start(), retire("hurt"), batterIn(), bowled, close("noBatterAvailable")];
    expect(step(events, three)).toBe("startInnings");
  });

  test("the bowling side's toss choice decides who bats", () => {
    const match = makeMatch();
    match.toss.decision = "bowl";
    const attempt = tryEvent(match, [], start());
    expect(attempt.ok && attempt.state.innings[0].battingTeam).toBe("teamB");
  });

  test("only the first innings can be declared", () => {
    expect(() => play([start(), close("declared"), startB, close("declared")])).toThrow("batting first");
  });
});

describe("bowlers", () => {
  test("nobody bowls two overs in a row", () => {
    expect(() => play([start(), ...times(6, dot), over("B")])).toThrow("last over");
  });

  test("the limit is enforced, and part of an over counts", () => {
    const rules = { maxOversPerBowler: 1 };
    const events = [start(), dot, replaceBowler("C"), ...times(5, dot), over("D"), ...times(6, dot)];
    expect(() => play([...events, over("B")], { ...rules, oversPerInnings: 11 })).toThrow("maximum of 1");
    expect(() => play([...events, over("C")], { ...rules, oversPerInnings: 11 })).toThrow("maximum of 1");
  });

  test("a bowler replaced before bowling isn't on the card", () => {
    const state = innings([start(), replaceBowler("C"), ...times(6, dot)]);
    expect(state.bowlers).toMatchObject([{ player: p("C"), balls: 6, maidens: 1, oversTowardsLimit: 1 }]);
  });

  test("the limit is lifted when it would leave nobody", () => {
    const rules = { playersPerSide: 2, oversPerInnings: 4, maxOversPerBowler: 2 };
    const events = [
      start(), ...times(6, dot), over("C"), dot, replaceBowler("B"), ...times(5, dot),
    ];
    expect(step([...events, over("C")], rules)).toBe("ball");
  });

  test("cutting the overs cuts the limit in proportion", () => {
    const state = play([start(), { type: "oversReduced", overs: 11 }], { maxOversPerBowler: 4 });
    expect(state.maxOversPerBowler).toBe(3);
  });
});

describe("results", () => {
  test("won by runs", () => {
    expect(resultText(play([start(), six, ...times(5, dot), startB, ...times(6, dot)], oneOver)))
      .toBe("A won by 6 runs");
  });

  test("nothing more can be scored after the result", () => {
    const events = [start(), ...times(6, dot), startB, bat(1)];
    expect(resultText(play(events, oneOver))).toBe("B won by 10 wickets");
    expect(() => play([...events, dot], oneOver)).toThrow("The match is over");
  });

  test("a wicket after the winning run doesn't count", () => {
    const winning = bat(1, 0, { wicket: runOut("striker", true) });
    const state = play([start(), ...times(6, dot), startB, winning], oneOver);
    expect(state.innings[1].wickets).toBe(0);
  });

  test("a tie can be accepted", () => {
    expect(step(tie, oneOver)).toBe("decideTie");
    const accepted: MatchEvent = { type: "tieDecided", decision: "acceptTie" };
    expect(resultText(play([...tie, accepted], oneOver))).toBe("Match tied");
  });

  test("a late penalty can decide the match", () => {
    expect(resultText(play([...tie, penalty("teamB")], oneOver))).toBe("B won by penalty runs");
    expect(resultText(play([...tie, penalty("teamA")], oneOver))).toBe("A won by 5 runs");
  });

  test("a late penalty can reopen a won chase", () => {
    const events = [start(), ...times(6, dot), startB, bat(1), penalty("teamA")];
    expect(step(events, oneOver)).toBe("ball");
  });
});

describe("Super Over", () => {
  const first = [...tie, superOver];
  const bBats = start("b1", "b2", "S");
  const aBats = start("S", "N", "b1");

  test("batting order, two-wicket limit and result", () => {
    expect(nextStep(play(first, oneOver))).toEqual({ type: "startInnings", battingTeam: "teamB", round: 1 });
    const events = [...first, bBats, bowled, batterIn("b3"), bowled];
    expect(nextStep(play(events, oneOver))).toEqual({ type: "startInnings", battingTeam: "teamA", round: 1 });
    const state = play([...events, aBats, bat(1)], oneOver);
    expect(resultText(state)).toBe("Match tied, A won the Super Over");
    expect(state.innings.slice(0, 2).map(({ runs }) => runs)).toEqual([0, 0]);
  });

  test("a second one bars earlier dismissals and bowlers", () => {
    const events = [...first, bBats, bowled, batterIn("b3"), ...times(5, dot), aBats, ...times(6, dot), superOver];
    expect(nextStep(play(events, oneOver))).toEqual({ type: "startInnings", battingTeam: "teamA", round: 2 });
    expect(() => play([...events, aBats], oneOver)).toThrow("bowled the last Super Over");
    const next = [...events, start("S", "N", "b2"), ...times(6, dot)];
    expect(() => play([...next, start("b1", "b2", "N")], oneOver)).toThrow("earlier Super Over");
  });
});

describe("invalid events", () => {
  test.each<[string, MatchEvent[], string]>([
    ["ball before the innings", [dot], "Start the innings"],
    ["ball without a batter", [start(), bowled, dot], "next batter"],
    ["ball without a bowler", [start(), ...times(6, dot), dot], "next bowler"],
    ["same batter twice", [start("S", "S")], "already batting"],
    ["dismissed batter returns", [start(), bowled, batterIn("S")], "already out"],
    ["batter bowls", [start("S", "N", "S")], "other team"],
    ["blank name", [start(" ")], "Enter a player name"],
    ["more short than ran", [start(), bat(1, 0, { short: 2 })], "Short runs"],
  ])("%s", (_name, events, message) => {
    const attempt = tryEvent(makeMatch(), events.slice(0, -1), events.at(-1)!);
    expect(attempt).toEqual({ ok: false, reason: expect.stringContaining(message) });
  });

  test("too many players", () => {
    const rules = { playersPerSide: 2 };
    expect(() => play([start(), retire("hurt"), batterIn()], rules)).toThrow("already has 2");
  });

  test("substitute fielders don't use up a place", () => {
    const rules = { playersPerSide: 3 };
    const state = play([start(), caught("Sub", true), batterIn()], rules);
    expect(state.players.teamB).toEqual([p("B")]);
  });

  test("settings", () => {
    const check = (rules: object) => whyRulesInvalid({ ...DEFAULT_RULES, oversPerInnings: 20, ...rules });
    expect(check({})).toBeNull();
    expect(check({ oversPerInnings: 0 })).toMatch("Overs");
    expect(check({ playersPerSide: 16 })).toMatch("Players");
    expect(check({ maxOversPerBowler: 1 })).toMatch("enough bowlers");
  });
});

test("scorecard wording", () => {
  const keeper = f("K");
  const stumped: MatchEvent = {
    type: "delivery", kind: "fair", mustRebowl: false, runs: null, wicket: { how: "stumped", keeper },
  };
  const direct = (how: "lbw" | "hitWicket" | "hitBallTwice"): MatchEvent => ({
    type: "delivery", kind: "fair", mustRebowl: false, runs: null, wicket: { how },
  });
  const balls = [
    bowled, caught("F"), caught("B"), caught("Z", true), stumped, direct("lbw"),
  ];
  const second = [
    direct("hitWicket"), direct("hitBallTwice"),
    bat(0, 0, { wicket: runOut("striker", false, [f("F"), keeper]) }),
  ];
  const events = [
    start(),
    ...balls.flatMap((ball, i) => [ball, batterIn(`X${i}`)]),
    over("C"),
    body("bye", 1),
    ...second.flatMap((ball, i) => [ball, batterIn(`Y${i}`)]),
  ];
  const state = play(events);
  const card = inningsScorecard(state, state.innings[0]);
  expect(card.batting.map(({ statusText }) => statusText).sort()).toEqual([
    "b B", "c & b B", "c F b B", "c sub (Z) b B", "hit the ball twice", "hit wicket b C",
    "lbw b B", "not out", "not out", "run out (F/K)", "st K b B",
  ]);
  expect(card).toMatchObject({ runs: 1, wickets: 9, overs: "1.4", extras: { total: 1 } });
});
