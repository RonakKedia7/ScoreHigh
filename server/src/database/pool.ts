import pg from "pg";

export type Transaction = pg.PoolClient;

export const connect = (connectionString: string) => {
  const pool = new pg.Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 10_000,
    statement_timeout: 10_000,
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
