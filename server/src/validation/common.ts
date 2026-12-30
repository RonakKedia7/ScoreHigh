import { z } from "zod";

// Pieces that matches and events share.

/** The app's inputs stop at these lengths. */
export const text = (max: number) =>
  z
    .string()
    .max(max)
    // PostgreSQL can't store these, and a cut emoji can leave half a character.
    .transform((value) => value.toWellFormed().replaceAll("\0", ""));

export const id = z.string().regex(/^[\w-]{1,64}$/);
export const team = z.enum(["teamA", "teamB"]);
export const player = z.strictObject({ id, name: text(40) });
export const fielder = z.strictObject({
  id,
  name: text(40),
  substitute: z.boolean(),
});
