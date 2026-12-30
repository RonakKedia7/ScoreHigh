import { openDatabaseSync, type SQLiteDatabase } from "expo-sqlite";

/** The part of expo-sqlite that storage uses. */
export type Database = Pick<
  SQLiteDatabase,
  "execSync" | "runSync" | "getAllSync" | "getFirstSync" | "withTransactionSync"
>;

const DATABASE_NAME = "scorehigh.db";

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

export const openDatabase = (): Database => {
  const db = openDatabaseSync(DATABASE_NAME);
  // FULL makes every save reach the disk before it returns, so a flat battery
  // can't lose a ball that the scorer has seen on screen.
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA foreign_keys = ON;
  `);
  migrate(db);
  return db;
};
