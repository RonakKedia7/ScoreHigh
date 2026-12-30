import {
  matchResult,
  partnerships,
  replay,
  runsPerOver,
  scoreAfter,
  targetFor,
  type MatchEvent,
  type MatchState,
} from "..";
import { playRandomMatch } from "../testing";

// Plays whole random matches and checks that the figures always agree.

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

const checkFigures = (state: MatchState) => {
  for (const innings of state.innings) {
    const { extras, batters, bowlers, overs, fallOfWickets, partnership } = innings;
    const offBowlers = extras.byes + extras.legByes + extras.penalties;
    const allExtras = offBowlers + extras.wides + extras.noBalls;
    expect(sum(batters.map(({ runs }) => runs)) + allExtras).toBe(innings.runs);
    expect(sum(bowlers.map(({ runs }) => runs)) + offBowlers).toBe(innings.runs);
    expect(sum(bowlers.map(({ balls }) => balls))).toBe(innings.balls);
    expect(sum(overs.map(({ balls }) => balls))).toBe(innings.balls);
    expect(overs.slice(0, -1).every(({ balls }) => balls === 6)).toBe(true);
    expect(innings.balls).toBeLessThanOrEqual(innings.maxOvers * 6);
    expect(innings.wickets).toBe(fallOfWickets.length);
    expect(innings.wickets).toBeLessThanOrEqual(innings.maxWickets);
    const out = batters.filter(({ status }) => status === "out" || status === "retiredOut");
    expect(out).toHaveLength(innings.wickets);
    const atCrease = batters.filter(({ status }) => status === "batting").map(({ player }) => player.id);
    const ends = [innings.strikerId, innings.nonStrikerId].filter((id) => id !== null);
    expect(ends.sort()).toEqual(atCrease.sort());
    const partnershipBalls = sum(fallOfWickets.map((w) => w.partnership.balls)) + partnership.balls;
    expect(partnershipBalls).toBe(innings.balls);

    // The charts show the same innings.
    const chart = runsPerOver(innings);
    expect(sum(chart.map(({ runs }) => runs))).toBe(innings.runs);
    expect(sum(chart.map((over) => over.wickets))).toBe(innings.wickets);
    expect(scoreAfter(innings, overs.length)).toEqual({ runs: innings.runs, wickets: innings.wickets });
    const latest = innings.timeline.at(-1)!;
    expect([latest.runs, latest.balls]).toEqual([innings.runs, innings.balls]);
    // Penalty runs before or after the innings belong to no partnership.
    const outsidePlay = innings.timeline[0].runs + innings.penaltiesAfterEnd;
    const stands = partnerships(innings);
    expect(sum(stands.map(({ runs }) => runs)) + outsidePlay).toBe(innings.runs);
    expect(stands.every(({ names }) => names.length > 0)).toBe(true);
  }
};

test("300 random matches finish with figures that agree", () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const { match, events, state } = playRandomMatch(seed, checkFigures);

    // A match survives being saved and loaded, and undo then redo changes nothing.
    const saved = JSON.parse(JSON.stringify(events)) as MatchEvent[];
    expect(replay(match, saved)).toEqual(state);
    const undone = saved.slice(0, -1);
    expect(matchResult(replay(match, undone))).toBeNull();

    const last = state.innings.at(-1)!;
    const result = matchResult(state)!;
    if (result.type === "won" && result.by === "wickets") {
      expect(last.runs).toBeGreaterThanOrEqual(targetFor(state, last)!);
    }
  }
}, 60_000);
