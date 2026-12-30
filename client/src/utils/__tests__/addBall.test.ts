import { useScoringStore } from "@/stores/useScoringStore";

// Baseline for behaviour of the existing engine that is already correct.
// It guards the SDK upgrade. Known scoring defects are covered in Phase 2.

const store = () => useScoringStore.getState();
const score = (...balls: string[]) =>
  balls.forEach((ball) => store().addBall(ball));
const playerNamed = (name: string) =>
  Object.values(store().players).find((player) => player.name === name)!;
const strikerName = () => store().players[store().innings1.strikerId!].name;

beforeEach(() => {
  store().resetScoringStore();
  store().initializeMatch({
    teamAName: "Alpha",
    teamBName: "Beta",
    battingTeam: "teamA",
    strikerName: "Striker",
    nonStrikerName: "NonStriker",
    bowlerName: "Bowler",
    matchRules: {
      playersPerTeam: "11",
      noBall: { enabled: true, reBall: true, runs: "1" },
      wide: { enabled: true, reBall: true, runs: "1" },
    },
    maxOvers: 20,
  });
});

test("scores an over and rotates strike", () => {
  score("1", "4", "6", "0", "2", "3");

  expect(store().innings1).toMatchObject({
    totalRuns: 16,
    overs: 1,
    ballsInOver: 0,
  });
  expect(playerNamed("Striker").stats.batting).toMatchObject({
    runs: 1,
    balls: 1,
  });
  expect(playerNamed("NonStriker").stats.batting).toMatchObject({
    runs: 15,
    balls: 5,
    fours: 1,
    sixes: 1,
  });
  expect(playerNamed("Bowler").stats.bowling).toMatchObject({
    overs: 1,
    runs: 16,
  });
  // Three changes ends, then the end of the over changes them back.
  expect(strikerName()).toBe("NonStriker");
});

test("credits bat runs off a no-ball to the batter and does not count the ball", () => {
  score("4nb");

  expect(store().innings1).toMatchObject({ totalRuns: 5, ballsInOver: 0 });
  expect(store().innings1.extras.noBalls).toBe(1);
  expect(playerNamed("Striker").stats.batting).toMatchObject({
    runs: 4,
    balls: 1,
  });
});

test("does not charge leg byes to the bowler, so the over is a maiden", () => {
  score("0", "0", "1lb", "0", "0", "0");

  expect(store().innings1.extras.legByes).toBe(1);
  expect(playerNamed("Bowler").stats.bowling).toMatchObject({
    runs: 0,
    maidens: 1,
  });
});

test("undo restores the state before the last ball", () => {
  score("1", "4");
  store().undo();

  expect(store().innings1).toMatchObject({ totalRuns: 1, ballsInOver: 1 });
  expect(strikerName()).toBe("NonStriker");
});
