import type { Pool } from "pg";
import { inTransaction } from "./pool";

/**
 * Each entry upgrades the database by one version. Never edit an entry that
 * has been deployed. Add a new one instead.
 */
const MIGRATIONS = [
  `
  CREATE TABLE shared_matches (
    share_id text PRIMARY KEY,
    key_hash bytea NOT NULL,
    -- Null once the scorer has stopped sharing. The row stays, so that a late
    -- request can't bring the match back.
    match jsonb,
    revision integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE shared_events (
    share_id text NOT NULL REFERENCES shared_matches (share_id) ON DELETE CASCADE,
    sequence integer NOT NULL,
    id text NOT NULL,
    recorded_at timestamptz NOT NULL,
    event jsonb NOT NULL,
    PRIMARY KEY (share_id, sequence)
  );
  `,
];

/** Any number, as long as nothing else in this database uses it. */
const MIGRATION_LOCK = 7236401;

export const migrate = (pool: Pool) =>
  inTransaction(pool, async (db) => {
    // Two servers can start at once during a deploy.
    await db.query("SELECT pg_advisory_xact_lock($1)", [MIGRATION_LOCK]);
    await db.query(
      "CREATE TABLE IF NOT EXISTS schema_version (version integer NOT NULL)",
    );
    const { rows } = await db.query<{ version: number }>(
      "SELECT version FROM schema_version",
    );
    const version = rows[0]?.version ?? 0;
    if (version > MIGRATIONS.length) {
      throw new Error("The database belongs to a newer version of the server.");
    }
    for (const sql of MIGRATIONS.slice(version)) await db.query(sql);
    await db.query("DELETE FROM schema_version");
    await db.query("INSERT INTO schema_version VALUES ($1)", [
      MIGRATIONS.length,
    ]);
  });
