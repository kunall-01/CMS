import path from "node:path";
import { fileURLToPath } from "node:url";
import { getMigrations } from "better-auth/db/migration";
import { logger, runMigrations } from "@standup/shared";
import { auth } from "../config/auth.js";
import { pool, SCHEMA } from "../config/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  // 1. our own SQL files (creates the schema + invites table)
  await runMigrations(pool, SCHEMA, path.join(here, "../../migrations"));

  // 2. Better Auth's tables (user, session, account, verification) in the same schema
  const { runMigrations: runAuthMigrations, toBeCreated, toBeAdded } = await getMigrations(
    auth.options,
  );
  if (toBeCreated.length || toBeAdded.length) {
    await runAuthMigrations();
    logger.info({ created: toBeCreated.map((t: { table: string }) => t.table) }, "better-auth tables migrated");
  }
  logger.info("auth-service migrations done");
}

main()
  .catch((err) => {
    logger.error({ err }, "migration failed");
    process.exitCode = 1;
  })
  .finally(() => pool.end());
