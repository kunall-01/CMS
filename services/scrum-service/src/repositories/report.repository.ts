import { pool, type Db } from "../config/db.js";

/** The only place with SQL for reports (read-only aggregates). */
export const reportRepository = {
  async statusCounts(teamId: string, db: Db = pool) {
    const { rows } = await db.query<{ status: string; count: number }>(
      `SELECT status, count(*) AS count FROM tasks WHERE team_id = $1 GROUP BY status`,
      [teamId],
    );
    return rows;
  },

  /** Per member: how many tasks in each status. Members with no tasks still appear. */
  async workload(teamId: string, db: Db = pool) {
    const { rows } = await db.query<{
      userId: string;
      displayName: string;
      role: string;
      todo: number;
      inProgress: number;
      blocked: number;
      done: number;
    }>(
      `SELECT m.user_id AS "userId", m.display_name AS "displayName", m.role,
              count(k.id) FILTER (WHERE k.status = 'todo')        AS todo,
              count(k.id) FILTER (WHERE k.status = 'in_progress') AS "inProgress",
              count(k.id) FILTER (WHERE k.status = 'blocked')     AS blocked,
              count(k.id) FILTER (WHERE k.status = 'done')        AS done
       FROM team_members m
       LEFT JOIN tasks k ON k.team_id = m.team_id AND k.assignee_id = m.user_id
       WHERE m.team_id = $1 AND m.role <> 'viewer'
       GROUP BY m.user_id, m.display_name, m.role
       ORDER BY m.display_name`,
      [teamId],
    );
    return rows;
  },

  /** Tasks completed and stand-ups posted on each of the last `days` days. */
  async dailyTrend(teamId: string, today: string, days: number, timeZone: string, db: Db = pool) {
    const { rows } = await db.query<{ date: string; completed: number; standups: number }>(
      `WITH days AS (
         SELECT generate_series($2::date - ($3::int - 1), $2::date, interval '1 day')::date AS day
       )
       SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
              (SELECT count(*) FROM tasks k
                WHERE k.team_id = $1 AND (k.completed_at AT TIME ZONE $4)::date = d.day) AS completed,
              (SELECT count(*) FROM standup_updates s
                WHERE s.team_id = $1 AND s.update_date = d.day) AS standups
       FROM days d
       ORDER BY d.day`,
      [teamId, today, days, timeZone],
    );
    return rows;
  },

  async overdueCount(teamId: string, today: string, db: Db = pool) {
    const { rows } = await db.query<{ count: number }>(
      `SELECT count(*) AS count FROM tasks
       WHERE team_id = $1 AND status <> 'done' AND due_date < $2::date`,
      [teamId, today],
    );
    return rows[0]?.count ?? 0;
  },
};
