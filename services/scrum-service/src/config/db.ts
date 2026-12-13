import type { PoolClient } from "pg";
import { createPool } from "@standup/shared";
import { env } from "./env.js";

/** scrum-service owns the `scrum` schema only. */
export const SCHEMA = "scrum";
export const pool = createPool(env.DATABASE_URL, SCHEMA);

/** Anything we can run SQL on: the pool, or a client inside a transaction. */
export type Db = Pick<PoolClient, "query">;
