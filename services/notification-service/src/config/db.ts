import { createPool } from "@standup/shared";
import { env } from "./env.js";

/** notification-service owns the `notify` schema only. */
export const SCHEMA = "notify";
export const pool = createPool(env.DATABASE_URL, SCHEMA);
