import { PgBoss } from "pg-boss";
import { logger } from "./logger.js";
import { QUEUES } from "./queues.js";

/**
 * Start pg-boss (it keeps its tables in the `pgboss` schema) and make sure
 * every queue exists. Producers and the consumer both call this.
 */
export async function startBoss(connectionString: string) {
  const boss = new PgBoss({ connectionString, schema: "pgboss" });
  boss.on("error", (err) => logger.error({ err }, "pg-boss error"));
  await boss.start();
  for (const name of Object.values(QUEUES)) {
    await boss.createQueue(name);
  }
  return boss;
}

export type { PgBoss };
