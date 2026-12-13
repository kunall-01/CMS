import { pool } from "../config/db.js";

export type Preferences = { taskEmails: boolean; dailyDigest: boolean };

const DEFAULTS: Preferences = { taskEmails: true, dailyDigest: true };

/** The only place with SQL for notification preferences. */
export const preferenceRepository = {
  async get(userId: string): Promise<Preferences> {
    const { rows } = await pool.query<Preferences>(
      `SELECT task_emails AS "taskEmails", daily_digest AS "dailyDigest"
       FROM preferences WHERE user_id = $1`,
      [userId],
    );
    return rows[0] ?? DEFAULTS;
  },

  async getMany(userIds: string[]): Promise<Map<string, Preferences>> {
    const map = new Map<string, Preferences>();
    if (userIds.length === 0) return map;
    const { rows } = await pool.query<Preferences & { userId: string }>(
      `SELECT user_id AS "userId", task_emails AS "taskEmails", daily_digest AS "dailyDigest"
       FROM preferences WHERE user_id = ANY($1::text[])`,
      [userIds],
    );
    for (const id of userIds) map.set(id, DEFAULTS);
    for (const row of rows) map.set(row.userId, { taskEmails: row.taskEmails, dailyDigest: row.dailyDigest });
    return map;
  },

  async upsert(userId: string, prefs: Preferences): Promise<Preferences> {
    const { rows } = await pool.query<Preferences>(
      `INSERT INTO preferences (user_id, task_emails, daily_digest)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE
         SET task_emails = EXCLUDED.task_emails, daily_digest = EXCLUDED.daily_digest, updated_at = now()
       RETURNING task_emails AS "taskEmails", daily_digest AS "dailyDigest"`,
      [userId, prefs.taskEmails, prefs.dailyDigest],
    );
    return rows[0]!;
  },
};
