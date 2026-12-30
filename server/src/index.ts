import { buildApp } from "./app";
import { readConfig } from "./config/env";
import { migrate } from "./database/migrations";
import { connect } from "./database/pool";

const config = readConfig(process.env);
const pool = connect(config.DATABASE_URL);
await migrate(pool);

const app = buildApp({
  pool,
  trustProxy: config.TRUST_PROXY,
  logRequests: true,
});
const server = app.listen(config.PORT, config.HOST, (error) => {
  if (error) throw error;
  console.log(`ScoreHigh server on port ${config.PORT}`);
});

// Finishes the requests in hand before a new version takes over.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => server.close(() => void pool.end()));
}
