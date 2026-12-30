import type { Delivery, NoRunWicket, RunningWicket, Runs } from "./events";
import type { MatchRules } from "./match";

/** What one ball does to the score, before it is applied to anyone. */
export type DeliveryOutcome = {
  penalty: number;
  /** Runs apart from the wide or no-ball penalty. */
  runs: number;
  runsTo: "batter" | "wides" | "byes" | "legByes";
  boundary: 0 | 4 | 6;
  countsInOver: boolean;
  ballFaced: boolean;
  /** An odd number of runs was run, so the batters changed ends. */
  changedEnds: boolean;
  wicket: NoRunWicket | RunningWicket | null;
};

const isCount = (value: number) => Number.isInteger(value) && value >= 0;

const whyRunsInvalid = (runs: Runs, wicket: boolean): string | null => {
  if (!isCount(runs.ran) || !isCount(runs.short)) {
    return "Runs must be whole numbers.";
  }
  if (runs.short > runs.ran) return "Short runs can't exceed the runs ran.";
  if (runs.boundary === 6 && runs.ran > 0) {
    return "Overthrows to the boundary are worth 4.";
  }
  if (runs.boundary > 0 && wicket) {
    return "A batter can't be run out once the ball reaches the boundary.";
  }
  return null;
};

export const whyDeliveryInvalid = (
  delivery: Delivery,
  rules: MatchRules,
  freeHit: boolean,
): string | null => {
  if (delivery.kind === "wide" && !rules.wide.enabled) {
    return "Wides are switched off for this match.";
  }
  if (delivery.kind === "noBall" && !rules.noBall.enabled) {
    return "No-balls are switched off for this match.";
  }
  const how = delivery.wicket?.how;
  if (freeHit && how && !possibleWickets(delivery.kind, true).includes(how)) {
    return "A batter can't be out that way on a free hit.";
  }
  return delivery.runs
    ? whyRunsInvalid(delivery.runs, delivery.wicket !== null)
    : null;
};

export type WicketChoice = Exclude<Delivery["wicket"], null>["how"];

/** Ways of being out off this kind of ball (Laws 21.17 and 22.9). */
export const possibleWickets = (
  kind: Delivery["kind"],
  freeHit: boolean,
): WicketChoice[] => {
  if (kind === "noBall" || freeHit) {
    // On a free hit called wide, a batter can't hit the ball twice.
    return kind === "wide"
      ? ["runOut", "obstructingField"]
      : ["runOut", "obstructingField", "hitBallTwice"];
  }
  return kind === "wide"
    ? ["stumped", "runOut", "hitWicket", "obstructingField"]
    : [
        "bowled",
        "caught",
        "lbw",
        "runOut",
        "stumped",
        "hitWicket",
        "obstructingField",
        "obstructedCatch",
        "hitBallTwice",
      ];
};

const RUNS_TO = { bat: "batter", bye: "byes", legBye: "legByes" } as const;

/** `runsToWin` is null unless a side is chasing. */
export const scoreDelivery = (
  delivery: Delivery,
  rules: MatchRules,
  runsToWin: number | null,
): DeliveryOutcome => {
  const { kind, runs } = delivery;
  const extraRules =
    kind === "wide" ? rules.wide : kind === "noBall" ? rules.noBall : null;

  const outcome: DeliveryOutcome = {
    penalty: extraRules?.penaltyRuns ?? 0,
    runs: runs ? runs.ran - runs.short + runs.boundary : 0,
    runsTo:
      kind === "wide"
        ? "wides"
        : "runsFrom" in delivery
          ? RUNS_TO[delivery.runsFrom]
          : "batter",
    // With runs ran as well, it is an overthrow and not a batter's boundary.
    boundary: runs && runs.ran === 0 ? runs.boundary : 0,
    countsInOver:
      delivery.kind === "fair"
        ? !delivery.mustRebowl
        : extraRules!.countsAsBall,
    ballFaced: kind !== "wide",
    changedEnds: runs !== null && runs.ran % 2 === 1,
    wicket: delivery.wicket,
  };
  if (runsToWin === null) return outcome;

  // The match stops at the winning run (Law 16.6.1). A wide or no-ball is
  // awarded instantly, so it can win the match before anything else counts.
  const stillNeeded = Math.max(0, runsToWin - outcome.penalty);
  const completed = runs ? runs.ran - runs.short : 0;
  if (stillNeeded === 0 || completed >= stillNeeded) {
    return { ...outcome, runs: stillNeeded, boundary: 0, wicket: null };
  }
  return outcome;
};
