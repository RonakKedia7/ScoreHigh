import { scoreDelivery, whyDeliveryInvalid } from "./delivery";
import { canSendBatter, whyCannotBat, whyCannotBowl, whyNotInTeam } from "./eligibility";
import type {
  Delivery,
  DismissedBetweenBalls,
  Fielder,
  InningsStarted,
  MatchEvent,
  NoRunWicket,
  OutBatter,
  RecordedDismissal,
  RunningWicket,
} from "./events";
import type { PlayerRef, TeamId } from "./match";
import {
  currentInnings,
  currentRound,
  inningsEnd,
  inningsInRound,
  matchResult,
  nextStep,
  targetFor,
  type NextStep,
} from "./progress";
import {
  otherTeam,
  type BatterInnings,
  type BowlerInnings,
  type Innings,
  type MatchState,
  type Partnership,
} from "./state";

/** The event isn't allowed now. The message is written for the scorer. */
export class ScoringError extends Error {
  name = "ScoringError";
}

const PENALTY_RUNS = 5;

const refuse = (reason: string | null) => {
  if (reason) throw new ScoringError(reason);
};

const STEP_MESSAGES: Record<NextStep["type"], string> = {
  startInnings: "Start the innings first.",
  newBatter: "Choose the next batter first.",
  newOver: "Choose the next bowler first.",
  ball: "The over is still in progress.",
  decideTie: "The match is tied. Choose a Super Over or accept the tie.",
  finished: "The match is over.",
};

/** Applies one event to `state`, or throws ScoringError and must be discarded. */
export const applyEvent = (state: MatchState, event: MatchEvent): void => {
  // Penalty runs can be awarded even after the result (Law 41.17.2).
  if (event.type === "penaltyAwarded") return awardPenalty(state, event.to);
  if (matchResult(state)) refuse(STEP_MESSAGES.finished);

  switch (event.type) {
    case "inningsStarted":
      return startInnings(state, event);
    case "delivery":
      expectStep(state, "ball");
      return bowlDelivery(state, inningsInProgress(state), event);
    case "batterIn":
      expectStep(state, "newBatter");
      putBatterIn(state, inningsInProgress(state), event.batter);
      return continueAlone(state, inningsInProgress(state));
    case "overStarted": {
      expectStep(state, "newOver");
      const innings = inningsInProgress(state);
      return startOver(state, innings, event.bowler);
    }
    case "bowlerReplaced":
      expectStep(state, "ball");
      return replaceBowler(state, inningsInProgress(state), event.bowler);
    case "batterRetired":
      return retireBatter(
        inningsInProgress(state),
        event.batter,
        event.reason,
      );
    case "dismissedBetweenBalls":
      return dismissBetweenBalls(state, inningsInProgress(state), event);
    case "strikeCorrected": {
      const innings = inningsInProgress(state);
      if (innings.battingAlone) refuse("Only one batter is left.");
      return changeEnds(innings);
    }
    case "inningsClosed":
      return closeInnings(state, inningsInProgress(state), event.reason);
    case "oversReduced":
      return reduceOvers(state, event.overs);
    case "tieDecided":
      expectStep(state, "decideTie");
      if (event.decision === "acceptTie") state.tieAccepted = true;
      else state.superOvers += 1;
      return;
    case "matchEndedEarly":
      state.endedEarly =
        event.how === "noResult"
          ? { how: "noResult", note: event.note }
          : event.how === "conceded"
            ? { how: "conceded", winner: otherTeam(event.by) }
            : { how: "awarded", winner: event.to };
      return;
  }
};

// ---------- Guards ----------

const expectStep = (state: MatchState, expected: NextStep["type"]) => {
  const { type } = nextStep(state);
  if (type !== expected) refuse(STEP_MESSAGES[type]);
};

const inningsInProgress = (state: MatchState): Innings => {
  const innings = currentInnings(state);
  const active =
    innings &&
    innings.round === currentRound(state) &&
    !inningsEnd(state, innings);
  if (!active) throw new ScoringError(STEP_MESSAGES[nextStep(state).type]);
  return innings;
};

// ---------- Players ----------

const joinTeam = (state: MatchState, team: TeamId, player: PlayerRef) => {
  refuse(whyNotInTeam(state, team, player));
  if (!state.players[team].some(({ id }) => id === player.id)) {
    state.players[team].push({ id: player.id, name: player.name.trim() });
  }
};

const joinFielders = (
  state: MatchState,
  innings: Innings,
  fielders: Fielder[],
) => {
  for (const fielder of fielders) {
    if (!fielder.substitute) joinTeam(state, innings.bowlingTeam, fielder);
  }
};

const batterById = (innings: Innings, id: string): BatterInnings =>
  innings.batters.find(({ player }) => player.id === id)!;

const bowlerNow = (innings: Innings): BowlerInnings => {
  const id = innings.overs.at(-1)!.bowlerIds.at(-1);
  return innings.bowlers.find(({ player }) => player.id === id)!;
};

const batterAt = (innings: Innings, position: OutBatter): BatterInnings => {
  const id =
    position === "striker" ? innings.strikerId : innings.nonStrikerId;
  if (id === null) throw new ScoringError("There is no batter at that end.");
  return batterById(innings, id);
};

// ---------- Innings and overs ----------

const startInnings = (state: MatchState, event: InningsStarted) => {
  const step = nextStep(state);
  if (step.type !== "startInnings") {
    throw new ScoringError("An innings can't start now.");
  }
  const { round, battingTeam } = step;
  const bowlingTeam = otherTeam(battingTeam);
  const { playersPerSide, lastManStands } = state.match.rules;
  const allOut = lastManStands ? playersPerSide : playersPerSide - 1;

  const innings: Innings = {
    round,
    battingTeam,
    bowlingTeam,
    maxOvers: round > 0 ? 1 : state.oversPerInnings,
    maxWickets: round > 0 ? Math.min(2, allOut) : allOut,
    runs: state.pendingPenalties[battingTeam],
    wickets: 0,
    balls: 0,
    extras: {
      wides: 0,
      noBalls: 0,
      byes: 0,
      legByes: 0,
      penalties: state.pendingPenalties[battingTeam],
    },
    batters: [],
    bowlers: [],
    overs: [],
    fallOfWickets: [],
    partnership: { runs: 0, balls: 0, batterIds: [] },
    timeline: [],
    strikerId: null,
    nonStrikerId: null,
    battingAlone: false,
    freeHit: false,
    closed: null,
    penaltiesAfterEnd: 0,
  };
  state.pendingPenalties[battingTeam] = 0;
  state.innings.push(innings);

  putBatterIn(state, innings, event.striker);
  putBatterIn(state, innings, event.nonStriker);
  startOver(state, innings, event.bowler);
  addToTimeline(innings);
};

const addToTimeline = (innings: Innings) =>
  innings.timeline.push({
    over: innings.overs.length,
    balls: innings.balls,
    runs: innings.runs,
  });

const startOver = (state: MatchState, innings: Innings, bowler: PlayerRef) => {
  const overIndex = innings.overs.length;
  const { bowlingTeam, round } = innings;
  refuse(whyCannotBowl(state, bowlingTeam, round, innings, overIndex, bowler));
  joinTeam(state, bowlingTeam, bowler);
  innings.overs.push({
    bowlerIds: [bowler.id],
    balls: 0,
    bowlerRuns: 0,
    deliveries: [],
  });
  addToBowlers(innings, bowler);
};

const addToBowlers = (innings: Innings, player: PlayerRef) => {
  const existing = innings.bowlers.find(({ player: p }) => p.id === player.id);
  if (existing) {
    existing.oversTowardsLimit += 1;
    return;
  }
  innings.bowlers.push({
    player: { id: player.id, name: player.name.trim() },
    balls: 0,
    runs: 0,
    wickets: 0,
    maidens: 0,
    oversTowardsLimit: 1,
  });
};

const replaceBowler = (
  state: MatchState,
  innings: Innings,
  bowler: PlayerRef,
) => {
  const overIndex = innings.overs.length - 1;
  const over = innings.overs[overIndex];
  const { bowlingTeam, round } = innings;
  refuse(whyCannotBowl(state, bowlingTeam, round, innings, overIndex, bowler));
  joinTeam(state, bowlingTeam, bowler);

  // Someone replaced before bowling a ball hasn't bowled in this over.
  const outgoing = bowlerNow(innings);
  const bowledInOver = over.deliveries.some(
    ({ bowlerId }) => bowlerId === outgoing.player.id,
  );
  if (!bowledInOver) {
    over.bowlerIds.pop();
    outgoing.oversTowardsLimit -= 1;
    if (outgoing.oversTowardsLimit === 0) {
      innings.bowlers.splice(innings.bowlers.indexOf(outgoing), 1);
    }
  }
  over.bowlerIds.push(bowler.id);
  addToBowlers(innings, bowler);
};

const closeInnings = (
  state: MatchState,
  innings: Innings,
  reason: "noBatterAvailable" | "declared",
) => {
  if (reason === "noBatterAvailable") {
    expectStep(state, "newBatter");
    // With last man stands, a batter who is still in carries on alone.
    const remaining = innings.strikerId ?? innings.nonStrikerId;
    if (state.match.rules.lastManStands && remaining !== null) {
      return batAlone(innings, remaining);
    }
  } else if (innings.round > 0 || targetFor(state, innings) !== null) {
    refuse("Only the side batting first can declare.");
  }
  innings.closed = reason;
};

const reduceOvers = (state: MatchState, overs: number) => {
  const innings = currentInnings(state);
  const tooLate =
    state.innings.length > 1 || (innings && inningsEnd(state, innings));
  if (tooLate) refuse("Overs can only be cut before the first innings ends.");
  if (!Number.isInteger(overs) || overs < 1 || overs >= state.oversPerInnings) {
    refuse(`Enter fewer than ${state.oversPerInnings} overs.`);
  }
  const started = innings?.overs.filter((over) => over.deliveries.length > 0);
  if (started && overs < started.length) {
    refuse(`${started.length} overs have already been started.`);
  }
  if (state.maxOversPerBowler !== null) {
    state.maxOversPerBowler = Math.ceil(
      (state.maxOversPerBowler * overs) / state.oversPerInnings,
    );
  }
  state.oversPerInnings = overs;
  if (innings) innings.maxOvers = overs;
};

const changeEnds = (innings: Innings) => {
  [innings.strikerId, innings.nonStrikerId] = [
    innings.nonStrikerId,
    innings.strikerId,
  ];
};

// ---------- Batters coming and going ----------

const putBatterIn = (
  state: MatchState,
  innings: Innings,
  player: PlayerRef,
) => {
  const { battingTeam, round } = innings;
  refuse(whyCannotBat(state, battingTeam, round, innings, player));
  joinTeam(state, battingTeam, player);

  const returning = innings.batters.find(({ player: p }) => p.id === player.id);
  if (returning) {
    if (returning.status === "retiredOut") cancelRetiredOut(innings, returning);
    returning.status = "batting";
  } else {
    innings.batters.push({
      player: { id: player.id, name: player.name.trim() },
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      status: "batting",
      dismissal: null,
    });
  }
  if (innings.strikerId === null) innings.strikerId = player.id;
  else innings.nonStrikerId = player.id;
  addPartners(innings.partnership, [player.id]);
};

const addPartners = (partnership: Partnership, ids: string[]) => {
  for (const id of ids) {
    if (!partnership.batterIds.includes(id)) partnership.batterIds.push(id);
  }
};

/** A returning batter is no longer out, so that wicket never fell. */
const cancelRetiredOut = (innings: Innings, batter: BatterInnings) => {
  const index = innings.fallOfWickets.findIndex(
    (wicket) => wicket.batter.id === batter.player.id,
  );
  const [removed] = innings.fallOfWickets.splice(index, 1);
  const next = innings.fallOfWickets[index]?.partnership ?? innings.partnership;
  const { runs, balls, batterIds } = removed.partnership;
  next.runs += runs;
  next.balls += balls;
  const joinedLater = next.batterIds;
  next.batterIds = [...batterIds];
  addPartners(next, joinedLater);
  innings.wickets -= 1;
};

const wicketFalls = (innings: Innings, batter: BatterInnings) => {
  innings.wickets += 1;
  innings.fallOfWickets.push({
    batter: batter.player,
    runs: innings.runs,
    balls: innings.balls,
    over: innings.overs.length,
    partnership: innings.partnership,
  });
  const stillIn = [innings.strikerId, innings.nonStrikerId].filter(
    (id) => id !== null && id !== batter.player.id,
  ) as string[];
  innings.partnership = { runs: 0, balls: 0, batterIds: stillIn };
};

const BOWLER_CREDITED: RecordedDismissal[] = [
  "bowled",
  "caught",
  "lbw",
  "stumped",
  "hitWicket",
];

const dismiss = (
  innings: Innings,
  batter: BatterInnings,
  how: RecordedDismissal,
  fielders: Fielder[],
) => {
  const bowler = bowlerNow(innings);
  batter.status = "out";
  batter.dismissal = { how, bowler: bowler.player, fielders };
  if (BOWLER_CREDITED.includes(how)) bowler.wickets += 1;
  wicketFalls(innings, batter);
};

const leaveCrease = (innings: Innings, batter: BatterInnings) => {
  if (innings.strikerId === batter.player.id) innings.strikerId = null;
  else innings.nonStrikerId = null;
};

const batAlone = (innings: Innings, batterId: string) => {
  innings.battingAlone = true;
  innings.strikerId = batterId;
  innings.nonStrikerId = null;
};

/** Last man stands: once nobody else can come in, the batter left faces. */
const continueAlone = (state: MatchState, innings: Innings) => {
  const { strikerId, nonStrikerId } = innings;
  if (!state.match.rules.lastManStands || (strikerId && nonStrikerId)) return;
  const remaining = strikerId ?? nonStrikerId;
  if (remaining !== null && !canSendBatter(state, innings)) {
    batAlone(innings, remaining);
  }
};

const retireBatter = (
  innings: Innings,
  position: OutBatter,
  reason: "hurt" | "out",
) => {
  const batter = batterAt(innings, position);
  batter.status = reason === "hurt" ? "retiredHurt" : "retiredOut";
  const { partnership } = innings;
  if (reason === "out") wicketFalls(innings, batter);
  else if (partnership.runs === 0 && partnership.balls === 0) {
    // They left before anything happened, so they had no part in it.
    partnership.batterIds = partnership.batterIds.filter(
      (id) => id !== batter.player.id,
    );
  }
  leaveCrease(innings, batter);
};

const dismissBetweenBalls = (
  state: MatchState,
  innings: Innings,
  event: DismissedBetweenBalls,
) => {
  if (event.how === "runOutNonStriker") {
    expectStep(state, "ball");
    const batter = batterAt(innings, "nonStriker");
    const bowler = bowlerNow(innings).player;
    dismiss(innings, batter, "runOut", [{ ...bowler, substitute: false }]);
    leaveCrease(innings, batter);
  } else {
    expectStep(state, "newBatter");
    putBatterIn(state, innings, event.batter);
    const batter = batterById(innings, event.batter.id);
    dismiss(innings, batter, "timedOut", []);
    leaveCrease(innings, batter);
  }
  continueAlone(state, innings);
};

// ---------- Deliveries ----------

const bowlDelivery = (
  state: MatchState,
  innings: Innings,
  delivery: Delivery,
) => {
  const { rules } = state.match;
  refuse(whyDeliveryInvalid(delivery, rules, innings.freeHit));

  const target = targetFor(state, innings);
  const outcome = scoreDelivery(
    delivery,
    rules,
    target === null ? null : target - innings.runs,
  );
  const { wicket } = outcome;
  const total = outcome.penalty + outcome.runs;
  const striker = batterAt(innings, "striker");
  const bowler = bowlerNow(innings);
  const over = innings.overs.at(-1)!;
  const { extras } = innings;

  // Runs
  innings.runs += total;
  innings.partnership.runs += total;
  if (delivery.kind === "wide") extras.wides += outcome.penalty;
  if (delivery.kind === "noBall") extras.noBalls += outcome.penalty;
  if (outcome.runsTo === "batter") striker.runs += outcome.runs;
  else extras[outcome.runsTo] += outcome.runs;

  if (outcome.runsTo === "batter" && outcome.boundary === 4) striker.fours += 1;
  if (outcome.runsTo === "batter" && outcome.boundary === 6) striker.sixes += 1;

  const chargedToBowler =
    outcome.runsTo === "byes" || outcome.runsTo === "legByes"
      ? outcome.penalty
      : total;
  bowler.runs += chargedToBowler;
  over.bowlerRuns += chargedToBowler;

  // Balls
  if (outcome.ballFaced) striker.balls += 1;
  if (outcome.countsInOver) {
    innings.balls += 1;
    innings.partnership.balls += 1;
    over.balls += 1;
    bowler.balls += 1;
  }
  over.deliveries.push({
    delivery,
    bowlerId: bowler.player.id,
    strikerId: striker.player.id,
    runs: total,
    countedInOver: outcome.countsInOver,
    wicket: wicket !== null,
    freeHit: innings.freeHit,
  });
  addToTimeline(innings);
  innings.freeHit =
    rules.freeHitAfterNoBall &&
    (delivery.kind === "noBall" ||
      (innings.freeHit && delivery.kind === "wide"));

  // Wicket, then who faces next
  if (wicket) takeWicket(state, innings, wicket, outcome.changedEnds);
  else if (outcome.changedEnds && !innings.battingAlone) changeEnds(innings);

  if (outcome.countsInOver && over.balls === 6) {
    if (over.bowlerIds.length === 1 && over.bowlerRuns === 0) {
      bowler.maidens += 1;
    }
    if (!innings.battingAlone) changeEnds(innings);
  }
  if (wicket) continueAlone(state, innings);
};

const isRunningWicket = (
  wicket: NoRunWicket | RunningWicket,
): wicket is RunningWicket =>
  wicket.how === "runOut" || wicket.how === "obstructingField";

const takeWicket = (
  state: MatchState,
  innings: Innings,
  wicket: NoRunWicket | RunningWicket,
  changedEnds: boolean,
) => {
  if (isRunningWicket(wicket)) {
    const batter = batterAt(innings, wicket.out);
    const fielders = wicket.how === "runOut" ? wicket.fielders : [];
    joinFielders(state, innings, fielders);
    dismiss(innings, batter, wicket.how, fielders);
    leaveCrease(innings, batter);
    // Completed runs plus the unfinished one, if they had crossed (18.12.1).
    if (changedEnds !== wicket.crossed) changeEnds(innings);
    return;
  }

  // The striker is out, and the not-out batter returns to their original end
  // even if they crossed (18.11.1).
  const fielders =
    wicket.how === "caught"
      ? [wicket.fielder]
      : wicket.how === "stumped"
        ? [wicket.keeper]
        : [];
  joinFielders(state, innings, fielders);
  const striker = batterAt(innings, "striker");
  const how =
    wicket.how === "obstructedCatch" ? "obstructingField" : wicket.how;
  dismiss(innings, striker, how, fielders);
  leaveCrease(innings, striker);
  if (wicket.how === "obstructedCatch" && wicket.nextToFace === "notOutBatter") {
    changeEnds(innings);
  }
};

// ---------- Penalty runs ----------

/** Law 41.17.3 and 41.17.4 */
const awardPenalty = (state: MatchState, team: TeamId) => {
  if (state.endedEarly) refuse(STEP_MESSAGES.finished);

  const innings = inningsInRound(state, currentRound(state)).find(
    ({ battingTeam }) => battingTeam === team,
  );
  if (!innings) {
    state.pendingPenalties[team] += PENALTY_RUNS;
    return;
  }
  if (inningsEnd(state, innings)) innings.penaltiesAfterEnd += PENALTY_RUNS;
  else innings.partnership.runs += PENALTY_RUNS;
  innings.runs += PENALTY_RUNS;
  innings.extras.penalties += PENALTY_RUNS;
  addToTimeline(innings);
};
