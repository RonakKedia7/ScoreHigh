import type { Match } from "@scorehigh/engine";
import type { Pool } from "pg";
import type { Transaction } from "../database/pool";
import type { SharedEvent } from "../validation/requests";

// All the SQL. It stores and finds matches, and decides nothing.

export type StoredMatch = {
  keyHash: Buffer;
  /** Null once the scorer has stopped sharing. */
  match: Match | null;
  revision: number;
};

export type PublicMatch = {
  match: Match | null;
  revision: number;
  updatedAt: Date;
  events: SharedEvent[];
};

const EVENT_FIELDS = `
  'id', id,
  'recordedAt', to_char(recorded_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'event', event`;

/** Returns false if the link is already taken. */
export const insertMatch = async (
  db: Transaction,
  shareId: string,
  keyHash: Buffer,
  match: Match,
): Promise<boolean> => {
  const { rowCount } = await db.query(
    `INSERT INTO shared_matches (share_id, key_hash, match)
     VALUES ($1, $2, $3) ON CONFLICT (share_id) DO NOTHING`,
    [shareId, keyHash, JSON.stringify(match)],
  );
  return rowCount === 1;
};

/** Other changes to this match wait until the transaction is over. */
export const lockMatch = async (
  db: Transaction,
  shareId: string,
): Promise<StoredMatch | undefined> => {
  const { rows } = await db.query<StoredMatch>(
    `SELECT key_hash AS "keyHash", match, revision
     FROM shared_matches WHERE share_id = $1 FOR UPDATE`,
    [shareId],
  );
  return rows[0];
};

export const findEvents = async (
  db: Transaction,
  shareId: string,
): Promise<SharedEvent[]> => {
  const { rows } = await db.query<{ item: SharedEvent }>(
    `SELECT json_build_object(${EVENT_FIELDS}) AS item
     FROM shared_events WHERE share_id = $1 ORDER BY sequence`,
    [shareId],
  );
  return rows.map(({ item }) => item);
};

/** One query, so the events always belong to the revision. */
export const findPublicMatch = async (
  pool: Pool,
  shareId: string,
): Promise<PublicMatch | undefined> => {
  const { rows } = await pool.query<PublicMatch>(
    `SELECT match, revision, updated_at AS "updatedAt",
       (SELECT coalesce(json_agg(json_build_object(${EVENT_FIELDS}) ORDER BY sequence), '[]')
        FROM shared_events WHERE share_id = $1) AS events
     FROM shared_matches WHERE share_id = $1`,
    [shareId],
  );
  return rows[0];
};

/** Keeps the first `keep` events, adds the new ones, and returns the time. */
export const replaceEventsAfter = async (
  db: Transaction,
  shareId: string,
  keep: number,
  events: SharedEvent[],
  revision: number,
): Promise<Date> => {
  await db.query(
    "DELETE FROM shared_events WHERE share_id = $1 AND sequence > $2",
    [shareId, keep],
  );
  await db.query(
    `INSERT INTO shared_events (share_id, sequence, id, recorded_at, event)
     SELECT $1, $2 + number, item->>'id', (item->>'recordedAt')::timestamptz, item->'event'
     FROM jsonb_array_elements($3::jsonb) WITH ORDINALITY AS list (item, number)`,
    [shareId, keep, JSON.stringify(events)],
  );
  const { rows } = await db.query<{ updatedAt: Date }>(
    `UPDATE shared_matches SET revision = $2, updated_at = now()
     WHERE share_id = $1 RETURNING updated_at AS "updatedAt"`,
    [shareId, revision],
  );
  return rows[0].updatedAt;
};

/** Deletes everything about the match except that its link was used. */
export const eraseMatch = async (
  db: Transaction,
  shareId: string,
): Promise<void> => {
  await db.query("DELETE FROM shared_events WHERE share_id = $1", [shareId]);
  await db.query(
    "UPDATE shared_matches SET match = NULL, updated_at = now() WHERE share_id = $1",
    [shareId],
  );
};
