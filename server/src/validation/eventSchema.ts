import type { MatchEvent } from "@scorehigh/engine";
import { z } from "zod";
import { fielder, player, team, text } from "./common";

// The engine trusts its types, so everything from outside is checked here
// first. `satisfies` keeps these in step with the engine: a new kind of event
// doesn't compile until it is added.

// ---------- Deliveries ----------

const ran = z.number().int().min(0).max(100);
const runs = z.strictObject({
  ran,
  short: ran,
  boundary: z.literal([0, 4, 6]),
});
const runsNotOffBat = z.strictObject({
  ran,
  short: ran,
  boundary: z.literal([0, 4]),
});

const running = {
  out: z.enum(["striker", "nonStriker"]),
  crossed: z.boolean(),
};
const runningWicket = z.discriminatedUnion("how", [
  z.strictObject({
    ...running,
    how: z.literal("runOut"),
    fielders: z.array(fielder).max(15),
  }),
  z.strictObject({ ...running, how: z.literal("obstructingField") }),
]);
const stumped = z.strictObject({ how: z.literal("stumped"), keeper: fielder });
const hitWicket = z.strictObject({ how: z.literal("hitWicket") });
const hitBallTwice = z.strictObject({ how: z.literal("hitBallTwice") });
const noRunWicket = z.discriminatedUnion("how", [
  z.strictObject({ how: z.literal("bowled") }),
  z.strictObject({ how: z.literal("lbw") }),
  hitWicket,
  hitBallTwice,
  z.strictObject({ how: z.literal("caught"), fielder }),
  stumped,
  z.strictObject({
    how: z.literal("obstructedCatch"),
    nextToFace: z.enum(["newBatter", "notOutBatter"]),
  }),
]);

const type = z.literal("delivery");
const fair = { type, kind: z.literal("fair"), mustRebowl: z.boolean() };
const noBall = { type, kind: z.literal("noBall") };
const wide = { type, kind: z.literal("wide") };
const offBat = {
  runsFrom: z.literal("bat"),
  runs,
  wicket: runningWicket.nullable(),
};
const offBody = {
  runsFrom: z.enum(["bye", "legBye"]),
  runs: runsNotOffBat,
  wicket: runningWicket.nullable(),
};

const delivery = z.union([
  z.strictObject({ ...fair, ...offBat }),
  z.strictObject({ ...fair, ...offBody }),
  z.strictObject({ ...fair, runs: z.null(), wicket: noRunWicket }),
  z.strictObject({ ...noBall, ...offBat }),
  z.strictObject({ ...noBall, ...offBody }),
  z.strictObject({ ...noBall, runs: z.null(), wicket: hitBallTwice }),
  z.strictObject({
    ...wide,
    runs: runsNotOffBat,
    wicket: runningWicket.nullable(),
  }),
  z.strictObject({
    ...wide,
    runs: z.null(),
    wicket: z.discriminatedUnion("how", [stumped, hitWicket]),
  }),
]);

// ---------- Events ----------

const eventSchemas = {
  inningsStarted: z.strictObject({
    type: z.literal("inningsStarted"),
    striker: player,
    nonStriker: player,
    bowler: player,
  }),
  delivery,
  batterIn: z.strictObject({ type: z.literal("batterIn"), batter: player }),
  overStarted: z.strictObject({
    type: z.literal("overStarted"),
    bowler: player,
  }),
  bowlerReplaced: z.strictObject({
    type: z.literal("bowlerReplaced"),
    bowler: player,
    reason: z.enum(["injured", "suspended"]),
  }),
  batterRetired: z.strictObject({
    type: z.literal("batterRetired"),
    batter: z.enum(["striker", "nonStriker"]),
    reason: z.enum(["hurt", "out"]),
  }),
  dismissedBetweenBalls: z.discriminatedUnion("how", [
    z.strictObject({
      type: z.literal("dismissedBetweenBalls"),
      how: z.literal("timedOut"),
      batter: player,
    }),
    z.strictObject({
      type: z.literal("dismissedBetweenBalls"),
      how: z.literal("runOutNonStriker"),
    }),
  ]),
  penaltyAwarded: z.strictObject({
    type: z.literal("penaltyAwarded"),
    to: team,
  }),
  strikeCorrected: z.strictObject({ type: z.literal("strikeCorrected") }),
  inningsClosed: z.strictObject({
    type: z.literal("inningsClosed"),
    reason: z.enum(["noBatterAvailable", "declared"]),
  }),
  oversReduced: z.strictObject({
    type: z.literal("oversReduced"),
    overs: z.number(),
  }),
  tieDecided: z.strictObject({
    type: z.literal("tieDecided"),
    decision: z.enum(["superOver", "acceptTie"]),
  }),
  matchEndedEarly: z.discriminatedUnion("how", [
    z.strictObject({
      type: z.literal("matchEndedEarly"),
      how: z.literal("noResult"),
      note: text(80),
    }),
    z.strictObject({
      type: z.literal("matchEndedEarly"),
      how: z.literal("conceded"),
      by: team,
    }),
    z.strictObject({
      type: z.literal("matchEndedEarly"),
      how: z.literal("awarded"),
      to: team,
    }),
  ]),
} satisfies {
  [Type in MatchEvent["type"]]: z.ZodType<Extract<MatchEvent, { type: Type }>>;
};

/** Picks the schema by type, so a mistake is reported against that one only. */
export const eventSchema = z
  .looseObject({ type: z.enum(Object.keys(eventSchemas) as MatchEvent["type"][]) })
  .transform((value, context): MatchEvent => {
    const parsed = eventSchemas[value.type].safeParse(value);
    if (parsed.success) return parsed.data;
    for (const { path, message } of parsed.error.issues) {
      context.addIssue({ code: "custom", path, message });
    }
    return z.NEVER;
  });
