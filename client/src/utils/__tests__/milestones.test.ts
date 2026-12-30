import { replay, type MatchEvent } from "@scorehigh/engine";
import * as b from "@scorehigh/engine/testing";
import { latestMilestone } from "../milestones";

const after = (...events: MatchEvent[]) =>
  latestMilestone(
    replay(b.makeMatch(), [b.start(), ...events]).innings.at(-1)!,
  );
/** 48 for S, all from an over of no-balls hit for six. */
const fortyEight = b.times(8, b.noBall(0, 6));

test("a fifty shows only on the ball that brings it up", () => {
  expect(after(...fortyEight)).toBeNull();
  expect(after(...fortyEight, b.bat(2))).toMatchObject({
    batterId: "S",
    title: "Fifty",
  });
  expect(after(...fortyEight, b.bat(2), b.dot)).toBeNull();
});

test("runs that aren't the batter's don't bring one up", () => {
  expect(after(...fortyEight, b.wide(0, 4))).toBeNull();
  expect(after(...fortyEight, b.body("bye", 2))).toBeNull();
  // One off the bat makes 49, and the no-ball's own run is an extra.
  expect(after(...fortyEight, b.noBall(1))).toBeNull();
});

test("a hundred is named, even when a six takes the batter past it", () => {
  expect(after(...b.times(17, b.noBall(0, 6)))?.title).toBe("Hundred");
});

test("a milestone goes when the next over starts", () => {
  const last = [...fortyEight, ...b.times(5, b.dot), b.four];
  expect(after(...last)?.title).toBe("Fifty");
  expect(after(...last, b.over("C"))).toBeNull();
});
