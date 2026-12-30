import type { Match, MatchEvent } from "@scorehigh/engine";
import type { Database } from "./migrations";

export type Share = {
  shareId: string;
  matchId: string;
  revision: number;
  /** Null until the server knows the match. */
  uploadedRevision: number | null;
  stopped: boolean;
};

export type SentEvent = { id: string; recordedAt: string; event: MatchEvent };

/** "Keep everything up to `after`, then add these." See server/README.md. */
export type Upload = {
  revision: number;
  after: { sequence: number; id: string } | null;
  events: SentEvent[];
};

type ShareRow = {
  share_id: string;
  match_id: string;
  revision: number;
  uploaded_revision: number | null;
  synced: number;
  stopped: number;
};

const toShare = (row: ShareRow): Share => ({
  shareId: row.share_id,
  matchId: row.match_id,
  revision: row.revision,
  uploadedRevision: row.uploaded_revision,
  stopped: row.stopped === 1,
});

/** Which matches are shared, and how much of each the server has. */
export const createShareRepository = (db: Database) => {
  const rowOf = (shareId: string) =>
    db.getFirstSync<ShareRow>(
      "SELECT * FROM shares WHERE share_id = ?",
      shareId,
    );

  return {
    create(shareId: string, matchId: string): void {
      db.runSync(
        "INSERT INTO shares (share_id, match_id) VALUES (?, ?)",
        shareId,
        matchId,
      );
    },

    list(): Share[] {
      return db
        .getAllSync<ShareRow>("SELECT * FROM shares ORDER BY rowid")
        .map(toShare);
    },

    find(shareId: string): Share | null {
      const row = rowOf(shareId);
      return row && toShare(row);
    },

    stop(matchId: string): void {
      db.runSync("UPDATE shares SET stopped = 1 WHERE match_id = ?", matchId);
    },

    /** Once the page is gone from the server. */
    forget(shareId: string): void {
      db.runSync("DELETE FROM shares WHERE share_id = ?", shareId);
    },

    matchSetup(matchId: string): Match | null {
      const row = db.getFirstSync<{ setup: string }>(
        "SELECT setup FROM matches WHERE id = ?",
        matchId,
      );
      return row && JSON.parse(row.setup);
    },

    /** The server knows the match, though none of its events for certain. */
    markCreated(shareId: string): void {
      db.runSync(
        "UPDATE shares SET uploaded_revision = 0, synced = 0 WHERE share_id = ?",
        shareId,
      );
    },

    /** The server has never heard of it, so sharing starts over. */
    markUnknown(shareId: string): void {
      db.runSync(
        "UPDATE shares SET uploaded_revision = NULL, synced = 0 WHERE share_id = ?",
        shareId,
      );
    },

    /** The next upload sends every event, and is newer than `serverRevision`. */
    sendAllAgain(shareId: string, serverRevision = 0): void {
      db.runSync(
        "UPDATE shares SET synced = 0, revision = max(revision, ?) WHERE share_id = ?",
        serverRevision + 1,
        shareId,
      );
    },

    /** What the server is missing. */
    nextUpload(shareId: string): Upload | null {
      const row = rowOf(shareId);
      if (!row) return null;
      const events = db.getAllSync<{
        id: string;
        sequence: number;
        recorded_at: string;
        event: string;
      }>(
        // From the last event to keep, whose ID is needed too.
        "SELECT * FROM events WHERE match_id = ? AND sequence >= ? ORDER BY sequence",
        row.match_id,
        row.synced,
      );
      const last = row.synced > 0 ? events.shift() : undefined;
      return {
        revision: row.revision,
        after: last ? { sequence: last.sequence, id: last.id } : null,
        events: events.map(({ id, recorded_at, event }) => ({
          id,
          recordedAt: recorded_at,
          event: JSON.parse(event),
        })),
      };
    },

    /**
     * The server has this upload. The scorer may have gone on or undone balls
     * since it was sent, so only events that are still there count as synced.
     */
    markUploaded(shareId: string, { revision, after, events }: Upload): void {
      db.withTransactionSync(() => {
        const row = rowOf(shareId);
        if (!row) return;
        const kept = after?.sequence ?? 0;
        const now = db.getAllSync<{ id: string }>(
          "SELECT id FROM events WHERE match_id = ? AND sequence > ? AND sequence <= ? ORDER BY sequence",
          row.match_id,
          kept,
          kept + events.length,
        );
        // An ID is never used twice. If one is still in place, so is everything
        // before it, because only the latest event can ever be removed.
        const same = now.findLastIndex(({ id }, index) => id === events[index].id);
        db.runSync(
          "UPDATE shares SET uploaded_revision = ?, synced = ? WHERE share_id = ?",
          revision,
          same >= 0 ? kept + same + 1 : Math.min(kept, row.synced),
          shareId,
        );
      });
    },
  };
};

export type ShareRepository = ReturnType<typeof createShareRepository>;
