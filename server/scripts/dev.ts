import { spawn } from "node:child_process";
import { startPostgres } from "./postgres";

// The database, kept in server/.data, and the server, restarted on changes.
const { url, stop } = await startPostgres(".data", 54329, true);
const server = spawn("tsx", ["watch", "src/index.ts"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url },
});
const finished = new Promise((resolve) => server.once("exit", resolve));
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.kill(signal));
}
await finished;
await stop();
process.exit();
