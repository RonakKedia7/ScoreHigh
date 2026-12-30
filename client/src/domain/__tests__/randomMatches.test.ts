import {
  currentInnings,
  matchResult,
  nextStep,
  partnerships,
  replay,
  runsPerOver,
  scoreAfter,
  targetFor,
  tryEvent,
  whyCannotBat,
  whyCannotBowl,
  type Delivery,
  type MatchEvent,
  type MatchRules,
  type MatchState,
  type TeamId,
} from "..";
import {
  bat, body, bowled, caught, f, makeMatch, noBall, noBallBody, p, penalty, retire, runOut, wide,
} from "../testing/builders";

// Plays whole random matches and checks that the figures always agree.

/** Small seeded generator, so a failure can be repeated. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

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

const playRandomMatch = (seed: number) => {
  const random = seeded(seed);
  const int = (n: number) => Math.floor(random() * n);
  const pick = <T>(items: T[]): T => items[int(items.length)];
  const chance = (probability: number) => random() < probability;

  const rules: Partial<MatchRules> = {
    oversPerInnings: 1 + int(6),
    playersPerSide: 2 + int(10),
    lastManStands: chance(0.4),
    freeHitAfterNoBall: chance(0.7),
    wide: { enabled: true, penaltyRuns: int(3), countsAsBall: chance(0.2) },
    noBall: { enabled: true, penaltyRuns: int(3), countsAsBall: chance(0.2) },
  };
  if (chance(0.5)) {
    rules.maxOversPerBowler = Math.ceil(rules.oversPerInnings! / rules.playersPerSide!) + int(2);
  }
  const match = makeMatch(rules);
  const squad = (team: TeamId) =>
    Array.from({ length: rules.playersPerSide! }, (_, i) => p(`${team}-${i}`));

  const randomBall = (state: MatchState): Delivery => {
    const innings = currentInnings(state)!;
    const fielder = pick(squad(innings.bowlingTeam)).id;
    const out = innings.battingAlone || chance(0.5) ? "striker" : "nonStriker";
    const wicket = chance(0.06) ? runOut(out, chance(0.5), [f(fielder)]) : undefined;
    const ran = pick([0, 0, 1, 1, 2, 3, 4]);
    const roll = random();
    if (roll < 0.1) return wide(ran, wicket || chance(0.8) ? 0 : 4, { wicket });
    if (roll < 0.18) return chance(0.3) ? noBallBody("bye", ran) : noBall(ran, 0, { wicket });
    if (roll < 0.25) return body(pick(["bye", "legBye"]), ran);
    if (roll < 0.38 && !innings.freeHit) return pick([bowled, caught(fielder)]);
    if (roll < 0.5) return bat(0, pick([4, 6]));
    return bat(ran, 0, { wicket });
  };

  const nextEvent = (state: MatchState): MatchEvent => {
    const step = nextStep(state);
    const round = state.superOvers;
    if (step.type === "startInnings") {
      const batting = step.battingTeam;
      const bowling = batting === "teamA" ? "teamB" : "teamA";
      const [striker, nonStriker] = squad(batting).filter((x) => !whyCannotBat(state, batting, round, null, x));
      const bowler = pick(squad(bowling).filter((x) => !whyCannotBowl(state, bowling, round, null, 0, x)));
      return { type: "inningsStarted", striker, nonStriker, bowler };
    }
    if (step.type === "decideTie") {
      return { type: "tieDecided", decision: round < 3 ? "superOver" : "acceptTie" };
    }
    const innings = currentInnings(state)!;
    if (chance(0.01)) return penalty(pick(["teamA", "teamB"]));
    if (step.type === "newBatter") {
      const available = squad(innings.battingTeam).filter(
        (x) => !whyCannotBat(state, innings.battingTeam, round, innings, x),
      );
      return available.length === 0
        ? { type: "inningsClosed", reason: "noBatterAvailable" }
        : { type: "batterIn", batter: pick(available) };
    }
    const bowlerFor = (over: number) =>
      squad(innings.bowlingTeam).filter(
        (x) => !whyCannotBowl(state, innings.bowlingTeam, round, innings, over, x),
      );
    if (step.type === "newOver") {
      const eligible = bowlerFor(innings.overs.length);
      expect(eligible).not.toHaveLength(0); // the match must never get stuck
      return { type: "overStarted", bowler: pick(eligible) };
    }
    if (chance(0.02)) return retire(pick(["hurt", "out"]));
    if (chance(0.02)) {
      const eligible = bowlerFor(innings.overs.length - 1);
      if (eligible.length > 0) {
        return { type: "bowlerReplaced", bowler: pick(eligible), reason: "injured" };
      }
    }
    return randomBall(state);
  };

  const events: MatchEvent[] = [];
  let state = replay(match, events);
  while (!matchResult(state)) {
    const event = nextEvent(state);
    const attempt = tryEvent(match, events, event);
    if (!attempt.ok) {
      throw new Error(`Seed ${seed}: ${attempt.reason} ${JSON.stringify(event)}`);
    }
    events.push(event);
    state = attempt.state;
    checkFigures(state);
    if (events.length > 2000) throw new Error(`Seed ${seed} never ended`);
  }
  return { match, events, state };
};

test("300 random matches finish with figures that agree", () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const { match, events, state } = playRandomMatch(seed);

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
