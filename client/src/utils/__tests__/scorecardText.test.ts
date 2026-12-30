import {
  DEFAULT_RULES,
  inningsScorecard,
  replay,
  type MatchEvent,
  type MatchRules,
} from "@/domain";
import * as b from "@/domain/testing/builders";
import {
  bowlerExtras,
  bowlerExtrasText,
  didNotBatLabel,
  extrasText,
  overBowlers,
  oversText,
  wicketLines,
} from "../scorecardText";

const play = (events: MatchEvent[], rules: Partial<MatchRules> = {}) => {
  const state = replay(b.makeMatch({ oversPerInnings: 2, ...rules }), events);
  const innings = state.innings.at(-1)!;
  return { state, innings, card: inningsScorecard(state, innings) };
};
/** Bowlers' wides and no-balls, added up. */
const sums = ({ state, innings }: ReturnType<typeof play>) =>
  innings.bowlers
    .map(({ player }) => bowlerExtras(state, innings, player.id))
    .reduce((a, c) => ({
      wides: a.wides + c.wides,
      noBalls: a.noBalls + c.noBalls,
    }));

test("bowlers' wides and no-balls add up to the innings extras", () => {
  const match = play(
    [
      b.start(),
      b.wide(0, 4),
      b.noBall(0, 4),
      b.wide(1),
      b.replaceBowler("C"),
      b.wide(0),
      b.noBall(0),
      ...b.times(6, b.dot),
      b.over("D"),
      b.wide(2),
    ],
    { noBall: { ...DEFAULT_RULES.noBall, penaltyRuns: 2 } },
  );
  const { state, innings, card } = match;
  expect(sums(match)).toEqual({
    wides: card.extras.wides,
    noBalls: card.extras.noBalls,
  });
  expect(bowlerExtrasText(state, innings, "B")).toBe("7 wd, 2 nb");
  expect(bowlerExtrasText(state, innings, "D")).toBe("3 wd");
  expect(extrasText(card.extras)).toBe("w 11, nb 4");
  expect(overBowlers(innings, innings.overs[0])).toBe("B, C");
});

test.each([
  ["wide", b.wide(0, 4)],
  ["no-ball", b.noBall(0, 4)],
])("they still add up when a %s wins the match", (_, winner) => {
  const match = play([
    b.start(),
    ...b.times(6, b.dot),
    b.over("C"),
    ...b.times(6, b.dot),
    b.start("B", "C", "S"),
    winner,
  ]);
  expect(match.innings.runs).toBe(1);
  expect(sums(match)).toEqual({
    wides: match.card.extras.wides,
    noBalls: match.card.extras.noBalls,
  });
});

test("fall of wickets ends with the unbroken partnership", () => {
  const { state, innings, card } = play([
    b.start(),
    b.four,
    b.caught("F"),
    b.batterIn("X"),
    b.six,
  ]);
  expect(wicketLines(innings, card)).toMatchObject([
    {
      score: "1-4",
      batter: "S",
      overs: "0.2",
      partnership: { runs: 4, balls: 2 },
    },
    {
      score: "10",
      batter: null,
      overs: "0.3",
      partnership: { runs: 6, balls: 1 },
    },
  ]);
  expect(didNotBatLabel(state, innings)).toBe("Yet to bat");
});

test("batters are out of time once the innings is over", () => {
  const { state, innings } = play([
    b.start(),
    ...b.times(6, b.dot),
    b.over("C"),
    ...b.times(6, b.dot),
  ]);
  expect(didNotBatLabel(state, innings)).toBe("Did not bat");
});

test("overs read as they do on a printed card", () => {
  expect(["20.0", "1.0", "18.2"].map(oversText)).toEqual([
    "20 overs",
    "1 over",
    "18.2 overs",
  ]);
});
