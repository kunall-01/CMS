import { startBoss, type PgBoss } from "@standup/shared";
import { env } from "./env.js";

let boss: PgBoss | null = null;

/** Lazily started pg-boss producer (auth-service only sends invite emails). */
export async function getQueue() {
  if (!boss) boss = await startBoss(env.DATABASE_URL);
  return boss;
}
