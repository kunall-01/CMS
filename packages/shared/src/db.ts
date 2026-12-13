import pg from "pg";

// Return SQL `date` columns as plain "yyyy-mm-dd" strings (no time-zone shifting).
pg.types.setTypeParser(1082, (value: string) => value);
// Return bigint counts as numbers (our counts are small).
pg.types.setTypeParser(20, (value: string) => Number(value));

/**
 * One pg Pool per service. `search_path` is pinned to the service's own schema,
 * so a service can only see its own tables by default.
 */
export function createPool(connectionString: string, schema: string) {
  return new pg.Pool({
    connectionString,
    max: 10,
    options: `-c search_path=${schema}`,
  });
}

export type Pool = pg.Pool;
export type PoolClient = pg.PoolClient;

/** Run `fn` inside BEGIN/COMMIT; rolls back on any error. */
export async function withTransaction<T>(
  pool: pg.Pool,
  fn: (client: pg.PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
