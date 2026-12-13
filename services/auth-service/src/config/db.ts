import { createPool } from "@standup/shared";
import { env } from "./env.js";

/** auth-service owns the `auth` schema only. */
export const SCHEMA = "auth";
export const pool = createPool(env.DATABASE_URL, SCHEMA);
