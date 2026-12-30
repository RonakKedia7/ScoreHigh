import type { SQLiteDatabase } from "expo-sqlite";

/** The part of expo-sqlite that storage uses. */
export type Database = Pick<
  SQLiteDatabase,
  "execSync" | "runSync" | "getAllSync" | "getFirstSync" | "withTransactionSync"
>;

/**
 * Each entry upgrades the database by one version. Never edit an entry that
 * has been released: phones have already run it. Add a new one instead.
 */
const MIGRATIONS = [
  `
  CREATE TABLE matches (
    id TEXT PRIMARY KEY NOT NULL,
    updated_at TEXT NOT NULL,
    setup TEXT NOT NULL,
    summary TEXT NOT NULL
  );
  CREATE TABLE events (
    match_id TEXT NOT NULL REFERENCES matches (id) ON DELETE CASCADE,
    sequence INTEGER NOT NULL,
    id TEXT NOT NULL UNIQUE,
    recorded_at TEXT NOT NULL,
    event TEXT NOT NULL,
    PRIMARY KEY (match_id, sequence)
  );
  `,
  // Matches that are shared live. A row outlives its match until the server has
  // removed the page, so match_id isn't a foreign key.
  `
  CREATE TABLE shares (
    share_id TEXT PRIMARY KEY NOT NULL,
    match_id TEXT NOT NULL,
    -- Goes up with every change to the match, undo included.
    revision INTEGER NOT NULL DEFAULT 1,
    -- The last revision the server has. Null until it knows the match.
    uploaded_revision INTEGER,
    -- How many events, from the first, are certain to be the same there.
    synced INTEGER NOT NULL DEFAULT 0,
    -- Sharing is over, and the page has to be removed.
    stopped INTEGER NOT NULL DEFAULT 0
  );
  CREATE UNIQUE INDEX one_share_per_match ON shares (match_id) WHERE stopped = 0;
  `,
];

export const migrate = (db: Database): void => {
  const version =
    db.getFirstSync<{ user_version: number }>("PRAGMA user_version")
      ?.user_version ?? 0;
  if (version > MIGRATIONS.length) {
    throw new Error("These matches were saved by a newer version of ScoreHigh.");
  }
  MIGRATIONS.slice(version).forEach((sql, index) => {
    db.withTransactionSync(() => {
      db.execSync(sql);
      db.execSync(`PRAGMA user_version = ${version + index + 1}`);
    });
  });
};
