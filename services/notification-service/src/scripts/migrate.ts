import path from "node:path";
import { fileURLToPath } from "node:url";
import { logger, runMigrations } from "@standup/shared";
import { pool, SCHEMA } from "../config/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));

runMigrations(pool, SCHEMA, path.join(here, "../../migrations"))
  .then(() => logger.info("notification-service migrations done"))
  .catch((err) => {
    logger.error({ err }, "migration failed");
    process.exitCode = 1;
  })
  .finally(() => pool.end());
