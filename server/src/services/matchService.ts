import { replay, ScoringError, type Match } from "@scorehigh/engine";
import { createHash, timingSafeEqual } from "node:crypto";
import type { Pool } from "pg";
import { inTransaction, type Transaction } from "../database/pool";
import { ApiError } from "../errors/ApiError";
import type { Announcer } from "../live/liveServer";
import type { LiveMatch } from "../live/protocol";
import * as repository from "../repositories/matchRepository";
import {
  MAX_EVENTS,
  type SharedEvent,
  type Upload,
} from "../validation/requests";

// The rules of sharing: who may change a match, and which changes count.

/** The key is random and long, so a plain hash of it can't be reversed. */
const hash = (key: string) => createHash("sha256").update(key).digest();

const removed = () =>
  new ApiError("removed", "The scorer stopped sharing this match.");
const notFound = () => new ApiError("notFound", "There is no such match.");

/** Runs the engine, whose refusals are written for people. */
const checkWithEngine = (match: Match, events: SharedEvent[]) => {
  try {
    replay(
      match,
      events.map(({ event }) => event),
    );
  } catch (error) {
    if (error instanceof ScoringError) {
      throw new ApiError("refused", error.message);
    }
    throw error;
  }
};

/** Finds the match and checks that this is the phone that shared it. */
const lockForScorer = async (db: Transaction, shareId: string, key: string) => {
  const stored = await repository.lockMatch(db, shareId);
  if (!stored) throw notFound();
  if (!timingSafeEqual(stored.keyHash, hash(key))) {
    throw new ApiError("forbidden", "This phone didn't share that match.");
  }
  return stored;
};

/** Tells the viewers of every change, once it is safely saved. */
export const createMatchService = (pool: Pool, announce: Announcer) => ({
  /** Starts sharing. Safe to repeat: the first request with a link owns it. */
  async share(shareId: string, key: string, match: Match) {
    checkWithEngine(match, []);
    const result = await inTransaction(pool, async (db) => {
      const created = await repository.insertMatch(db, shareId, hash(key), match);
      const stored = await lockForScorer(db, shareId, key);
      if (!stored.match) throw removed();
      return { created, revision: stored.revision };
    });
    if (result.created) announce.created(shareId);
    return result;
  },

  /**
   * Keeps the events up to `after` and puts the new ones behind them. That
   * covers a ball, an undo, and catching up after a lost connection.
   *
   * Requests can be repeated or arrive late, so only a higher revision counts.
   */
  async upload(shareId: string, key: string, upload: Upload) {
    const update = await inTransaction(pool, async (db) => {
      const { match, revision } = await lockForScorer(db, shareId, key);
      if (!match) throw removed();

      const saved = await repository.findEvents(db, shareId);
      const { after, events } = upload;
      const keep = after?.sequence ?? 0;
      const total = keep + events.length;

      if (upload.revision <= revision) {
        const repeated =
          upload.revision === revision &&
          total === saved.length &&
          (events.at(-1) ?? after)?.id === saved.at(-1)?.id;
        if (repeated) return null;
        throw new ApiError("stale", "The server has a newer score.", revision);
      }
      if (after && saved[keep - 1]?.id !== after.id) {
        throw new ApiError(
          "outOfStep",
          "The server has different balls. Send the whole match.",
          revision,
        );
      }
      if (total > MAX_EVENTS) {
        throw new ApiError("invalid", "This match is too long to share.");
      }

      const all = [...saved.slice(0, keep), ...events];
      if (new Set(all.map(({ id }) => id)).size !== all.length) {
        throw new ApiError("invalid", "The same event was sent twice.");
      }
      checkWithEngine(match, all);

      const updatedAt = await repository.replaceEventsAfter(
        db,
        shareId,
        keep,
        events,
        upload.revision,
      );
      return {
        ...upload,
        previous: revision,
        updatedAt: updatedAt.toISOString(),
      };
    });
    if (update) announce.changed(shareId, update);
    return { revision: upload.revision };
  },

  /** For anyone with the link. */
  async read(shareId: string): Promise<LiveMatch> {
    const found = await repository.findPublicMatch(pool, shareId);
    if (!found) throw notFound();
    const { match, updatedAt, ...rest } = found;
    if (!match) throw removed();
    return { match, updatedAt: updatedAt.toISOString(), ...rest };
  },

  /** Stops sharing and forgets everyone's names. Safe to repeat. */
  async remove(shareId: string, key: string) {
    await inTransaction(pool, async (db) => {
      await lockForScorer(db, shareId, key);
      await repository.eraseMatch(db, shareId);
    });
    announce.removed(shareId);
  },
});

export type MatchService = ReturnType<typeof createMatchService>;
