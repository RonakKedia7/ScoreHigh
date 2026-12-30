import { z } from "zod";
import { ApiError } from "../errors/ApiError";
import { id } from "./common";
import { eventSchema } from "./eventSchema";
import { matchSchema } from "./matchSchema";

/** Far more than a 50-over match with several Super Overs. */
export const MAX_EVENTS = 3000;

/** 16 random bytes. The phone makes it, so a link exists without a connection. */
const shareIdSchema = z.string().regex(/^[\w-]{22}$/);
/** 32 random bytes, which only the scorer's phone has. */
const keySchema = z.string().regex(/^[\w-]{43}$/);

export const shareBody = z.strictObject({ match: matchSchema });

const sharedEvent = z.strictObject({
  id,
  recordedAt: z.iso.datetime(),
  event: eventSchema,
});
export type SharedEvent = z.infer<typeof sharedEvent>;

export const uploadBody = z.strictObject({
  /** Goes up with every change on the phone, undo included. */
  revision: z.number().int().min(1).max(2 ** 31 - 1),
  /** The last event to keep, or null to replace them all. */
  after: z
    .strictObject({ sequence: z.number().int().min(1).max(MAX_EVENTS), id })
    .nullable(),
  /** What follows it. Empty when the last action was only undone. */
  events: z.array(sharedEvent).max(MAX_EVENTS),
});
export type Upload = z.infer<typeof uploadBody>;

// ---------- Reading them ----------

export const parseBody = <T>(schema: z.ZodType<T>, body: unknown): T => {
  const parsed = schema.safeParse(body);
  if (parsed.success) return parsed.data;
  throw new ApiError("invalid", z.prettifyError(parsed.error).slice(0, 500));
};

export const parseShareId = (value: unknown): string => {
  const parsed = shareIdSchema.safeParse(value);
  if (parsed.success) return parsed.data;
  // To a visitor, a mistyped link is simply one that doesn't exist.
  throw new ApiError("notFound", "There is no such match.");
};

/** Takes the key out of "Bearer <key>". */
export const parseKey = (authorization: string | undefined): string => {
  const parsed = keySchema.safeParse(authorization?.replace(/^Bearer /, ""));
  if (parsed.success) return parsed.data;
  throw new ApiError("forbidden", "Only the scorer can change a match.");
};
