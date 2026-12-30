/// <reference types="node" />

import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { Database } from "./migrations";

/** Tests only: the expo-sqlite calls we use, on real SQLite and a real file. */
export const openTestDatabase = (path: string) => {
  const db = new DatabaseSync(path);
  const adapter = {
    execSync: (sql: string) => db.exec(sql),
    runSync: (sql: string, ...params: SQLInputValue[]) => {
      const { changes, lastInsertRowid } = db.prepare(sql).run(...params);
      return {
        changes: Number(changes),
        lastInsertRowId: Number(lastInsertRowid),
      };
    },
    getAllSync: (sql: string, ...params: SQLInputValue[]) =>
      db.prepare(sql).all(...params),
    getFirstSync: (sql: string, ...params: SQLInputValue[]) =>
      db.prepare(sql).get(...params) ?? null,
    // Same steps as expo-sqlite's own version.
    withTransactionSync: (task: () => void) => {
      try {
        db.exec("BEGIN");
        task();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return { db: adapter as unknown as Database, close: () => db.close() };
};
