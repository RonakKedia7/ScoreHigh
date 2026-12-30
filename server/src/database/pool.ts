import pg from "pg";

export type Transaction = pg.PoolClient;

export const connect = (connectionString: string) => {
  const pool = new pg.Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 10_000,
    query_timeout: 15_000,
  });
  // A database that sleeps closes idle connections. The pool opens new ones,
  // but without a listener the error would stop the server.
  pool.on("error", (error) => {
    console.warn("An idle database connection closed:", error.message);
  });
  return pool;
};

export const inTransaction = async <T>(
  pool: pg.Pool,
  work: (transaction: Transaction) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  let broken: Error | undefined;
  try {
    await client.query("BEGIN");
    // Set here and not on the connection, because Neon's pooled connections
    // are shared and don't take settings when they open.
    await client.query("SET LOCAL statement_timeout = '10s'");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch((cause: Error) => (broken = cause));
    throw error;
  } finally {
    // A connection that can't roll back isn't used again.
    client.release(broken);
  }
};
