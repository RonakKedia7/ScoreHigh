import { readConfig } from "./config/env";
import { migrate } from "./database/migrations";
import { connect } from "./database/pool";
import { buildServer } from "./server";

const config = readConfig(process.env);
const pool = connect(config.DATABASE_URL);
await migrate(pool);

const { http, close } = buildServer({
  pool,
  trustProxy: config.TRUST_PROXY,
  logRequests: true,
});
http.listen(config.PORT, config.HOST, () => {
  console.log(`ScoreHigh server on port ${config.PORT}`);
});

// Before a new version takes over.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => void close().then(() => pool.end()));
}
