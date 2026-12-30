import type { Match, MatchSummary, RecordedEvent } from "@scorehigh/engine";
import type { Database } from "./migrations";

export type SavedMatch = { match: Match; events: RecordedEvent[] };

export type MatchListItem = {
  match: Match;
  updatedAt: string;
  summary: MatchSummary;
};

type EventRow = {
  id: string;
  sequence: number;
  recorded_at: string;
  event: string;
};

/**
 * Saves matches. The event list is the record of a match. `summary` is a copy
 * of the headline score for the match list, and is always written in the same
 * transaction as the event that changed it.
 */
export const createMatchRepository = (db: Database) => {
  const updateSummary = (matchId: string, summary: MatchSummary, at: string) => {
    const { changes } = db.runSync(
      "UPDATE matches SET summary = ?, updated_at = ? WHERE id = ?",
      JSON.stringify(summary),
      at,
      matchId,
    );
    if (changes !== 1) throw new Error("This match no longer exists.");
  };

  /** Written with the change itself, so a crash can't lose track of it. */
  const markForUpload = (matchId: string, unchangedEvents: number) =>
    db.runSync(
      `UPDATE shares SET revision = revision + 1, synced = min(synced, ?)
       WHERE match_id = ? AND stopped = 0`,
      unchangedEvents,
      matchId,
    );

  return {
    create(match: Match, summary: MatchSummary): void {
      db.runSync(
        "INSERT INTO matches (id, updated_at, setup, summary) VALUES (?, ?, ?, ?)",
        match.id,
        match.createdAt,
        JSON.stringify(match),
        JSON.stringify(summary),
      );
    },

    /** Fails without saving anything if that sequence number is taken. */
    append(recorded: RecordedEvent, summary: MatchSummary): void {
      const { id, matchId, sequence, recordedAt, event } = recorded;
      db.withTransactionSync(() => {
        db.runSync(
          "INSERT INTO events (match_id, sequence, id, recorded_at, event) VALUES (?, ?, ?, ?, ?)",
          matchId,
          sequence,
          id,
          recordedAt,
          JSON.stringify(event),
        );
        updateSummary(matchId, summary, recordedAt);
        markForUpload(matchId, sequence - 1);
      });
    },

    /** Removes `last`, which must be the match's latest event. */
    removeLast(last: RecordedEvent, summary: MatchSummary, at: string): void {
      db.withTransactionSync(() => {
        const { changes } = db.runSync(
          `DELETE FROM events WHERE id = ? AND sequence =
            (SELECT MAX(sequence) FROM events WHERE match_id = ?)`,
          last.id,
          last.matchId,
        );
        if (changes !== 1) throw new Error("That isn't the latest event.");
        updateSummary(last.matchId, summary, at);
        markForUpload(last.matchId, last.sequence - 1);
      });
    },

    load(matchId: string): SavedMatch | null {
      const row = db.getFirstSync<{ setup: string }>(
        "SELECT setup FROM matches WHERE id = ?",
        matchId,
      );
      if (!row) return null;

      const events = db
        .getAllSync<EventRow>(
          "SELECT id, sequence, recorded_at, event FROM events WHERE match_id = ? ORDER BY sequence",
          matchId,
        )
        .map((saved, index): RecordedEvent => {
          if (saved.sequence !== index + 1) {
            throw new Error(`Event ${index + 1} of this match is missing.`);
          }
          return {
            id: saved.id,
            matchId,
            sequence: saved.sequence,
            recordedAt: saved.recorded_at,
            event: JSON.parse(saved.event),
          };
        });
      return { match: JSON.parse(row.setup), events };
    },

    /** Most recently scored first. */
    list(): MatchListItem[] {
      return db
        .getAllSync<{ updated_at: string; setup: string; summary: string }>(
          "SELECT updated_at, setup, summary FROM matches ORDER BY updated_at DESC, id",
        )
        .map(({ updated_at, setup, summary }) => ({
          match: JSON.parse(setup),
          updatedAt: updated_at,
          summary: JSON.parse(summary),
        }));
    },

    /** Its live page, if it has one, is then removed by the uploader. */
    remove(matchId: string): void {
      db.withTransactionSync(() => {
        db.runSync("UPDATE shares SET stopped = 1 WHERE match_id = ?", matchId);
        db.runSync("DELETE FROM matches WHERE id = ?", matchId);
      });
    },
  };
};

export type MatchRepository = ReturnType<typeof createMatchRepository>;
