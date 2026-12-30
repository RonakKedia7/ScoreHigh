import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Runs a real PostgreSQL for tests and development. Nothing to install. */
export const startPostgres = async (
  databaseDir: string,
  port: number,
  persistent: boolean,
) => {
  const postgres = new EmbeddedPostgres({
    databaseDir,
    port,
    persistent,
    user: "postgres",
    password: "postgres",
    autoRehydrateSymlinks: true,
    onLog: () => {},
  });
  if (!existsSync(join(databaseDir, "PG_VERSION"))) await postgres.initialise();
  await postgres.start();
  return {
    url: `postgres://postgres:postgres@localhost:${port}/postgres`,
    stop: () => postgres.stop(),
  };
};
