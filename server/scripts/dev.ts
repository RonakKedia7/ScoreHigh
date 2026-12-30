import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { startPostgres } from "./postgres";

if (existsSync(".env")) process.loadEnvFile(".env");

// The database from .env, or else a local one kept in server/.data. Then the
// server, restarted on changes.
const local = process.env.DATABASE_URL
  ? undefined
  : await startPostgres(".data", 54329, true);
console.log(local ? "Using the local database" : "Using DATABASE_URL from .env");
const server = spawn("tsx", ["watch", "src/index.ts"], {
  stdio: "inherit",
  env: { ...process.env, ...(local && { DATABASE_URL: local.url }) },
});
const finished = new Promise((resolve) => server.once("exit", resolve));
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.kill(signal));
}
await finished;
await local?.stop();
process.exit();
