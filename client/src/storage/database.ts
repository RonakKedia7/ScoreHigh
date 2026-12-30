import { openDatabaseSync } from "expo-sqlite";
import { migrate, type Database } from "./migrations";

const DATABASE_NAME = "scorehigh.db";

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
