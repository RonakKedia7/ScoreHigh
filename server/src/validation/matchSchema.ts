import type { Match } from "@scorehigh/engine";
import { z } from "zod";
import { id, team, text } from "./common";

const extraRules = z.strictObject({
  enabled: z.boolean(),
  penaltyRuns: z.number(),
  countsAsBall: z.boolean(),
});

/** The engine checks the numbers themselves. */
export const matchSchema = z.strictObject({
  id,
  createdAt: z.iso.datetime(),
  teams: z.strictObject({
    teamA: z.strictObject({ name: text(30) }),
    teamB: z.strictObject({ name: text(30) }),
  }),
  toss: z.strictObject({ wonBy: team, decision: z.enum(["bat", "bowl"]) }),
  rules: z.strictObject({
    oversPerInnings: z.number(),
    playersPerSide: z.number(),
    wide: extraRules,
    noBall: extraRules,
    freeHitAfterNoBall: z.boolean(),
    lastManStands: z.boolean(),
    maxOversPerBowler: z.number().nullable(),
  }),
}) satisfies z.ZodType<Match>;
