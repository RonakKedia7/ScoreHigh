import {
  currentInnings,
  matchResult,
  nextStep,
  replay,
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
} from "./builders";

/** Small seeded generator, so a failure can be repeated. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

/**
 * Plays a whole match with random rules and balls, the same for the same seed.
 * `onState` sees the match after every event.
 */
export const playRandomMatch = (
  seed: number,
  onState: (state: MatchState) => void = () => {},
) => {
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
      if (eligible.length === 0) throw new Error(`Seed ${seed}: nobody can bowl`);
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
    onState(state);
    if (events.length > 2000) throw new Error(`Seed ${seed} never ended`);
  }
  return { match, events, state };
};
