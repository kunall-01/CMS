import { startBoss, type PgBoss } from "@standup/shared";
import { env } from "./env.js";

let boss: PgBoss | null = null;

/** pg-boss producer: scrum-service publishes "task assigned" events. */
export async function getQueue() {
  if (!boss) boss = await startBoss(env.DATABASE_URL);
  return boss;
}
