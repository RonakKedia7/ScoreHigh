import { partnerships, replay, runsPerOver, scoreAfter, type MatchEvent } from "..";
import {
  bat, batterIn, bowled, makeMatch, over, penalty, retire, start, wide,
} from "../testing/builders";

const one = bat(1);
const dot = bat(0);
const innings = (events: MatchEvent[]) =>
  replay(makeMatch({ oversPerInnings: 5 }), events).innings[0];

test("runs per over count wides, penalties and wickets where they happened", () => {
  const state = innings([
    start(),
    one, dot, dot, dot, dot, bowled, // S and N changed ends, so N is out
    batterIn("X"),
    penalty("teamA"), // between the overs
    over("C"),
    wide(),
    bat(0, 4),
  ]);
  expect(runsPerOver(state)).toEqual([
    { over: 1, runs: 6, wickets: 1 },
    { over: 2, runs: 5, wickets: 0 },
  ]);
  expect(scoreAfter(state, 1)).toEqual({ runs: 6, wickets: 1 });
  expect(scoreAfter(state, 5)).toEqual({ runs: 11, wickets: 1 });
});

test("penalty runs from before the innings are in its first over", () => {
  const state = innings([penalty("teamA"), start(), one]);
  expect(runsPerOver(state)).toEqual([{ over: 1, runs: 6, wickets: 0 }]);
  expect(partnerships(state)).toMatchObject([{ runs: 1 }]);
});

test("an over nobody has bowled in yet isn't shown", () => {
  expect(runsPerOver(innings([start()]))).toEqual([]);
});

test("partnerships name everyone who was in", () => {
  const state = innings([
    start(),
    bat(0, 4),
    retire("hurt"), // S
    batterIn("X"),
    one,
    bowled, // N, after the single
    batterIn("Y"),
    dot,
  ]);
  expect(partnerships(state)).toEqual([
    { wicket: 1, names: ["S", "N", "X"], runs: 5, balls: 3, unbroken: false },
    { wicket: 2, names: ["X", "Y"], runs: 0, balls: 1, unbroken: true },
  ]);
});

test("a batter who retires before a partnership starts isn't in it", () => {
  const state = innings([start(), bowled, batterIn("X"), retire("hurt"), batterIn("Y"), one]);
  expect(partnerships(state).at(-1)!.names).toEqual(["N", "Y"]);
});
