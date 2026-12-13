import { pool, type Db } from "../config/db.js";

export type StandupUpdate = {
  id: string;
  teamId: string;
  userId: string;
  displayName: string;
  updateDate: string;
  yesterday: string;
  today: string;
  blockers: string;
  createdAt: string;
  updatedAt: string;
};

/** The only place with SQL for stand-up updates. */
export const standupRepository = {
  async listByDate(teamId: string, date: string, db: Db = pool): Promise<StandupUpdate[]> {
    const { rows } = await db.query<StandupUpdate>(
      `SELECT s.id, s.team_id AS "teamId", s.user_id AS "userId",
              COALESCE(m.display_name, 'Former member') AS "displayName",
              s.update_date AS "updateDate", s.yesterday, s.today, s.blockers,
              s.created_at AS "createdAt", s.updated_at AS "updatedAt"
       FROM standup_updates s
       LEFT JOIN team_members m ON m.team_id = s.team_id AND m.user_id = s.user_id
       WHERE s.team_id = $1 AND s.update_date = $2
       ORDER BY s.created_at`,
      [teamId, date],
    );
    return rows;
  },

  /** One update per person per team per day; posting again edits it. */
  async upsert(
    input: {
      teamId: string;
      meetingId: string | null;
      userId: string;
      date: string;
      yesterday: string;
      today: string;
      blockers: string;
    },
    db: Db = pool,
  ): Promise<{ id: string; created: boolean }> {
    const { rows } = await db.query<{ id: string; created: boolean }>(
      `INSERT INTO standup_updates (team_id, meeting_id, user_id, update_date, yesterday, today, blockers)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (team_id, user_id, update_date)
       DO UPDATE SET yesterday = EXCLUDED.yesterday, today = EXCLUDED.today,
                     blockers = EXCLUDED.blockers,
                     meeting_id = COALESCE(standup_updates.meeting_id, EXCLUDED.meeting_id),
                     updated_at = now()
       RETURNING id, (xmax = 0) AS created`,
      [
        input.teamId,
        input.meetingId,
        input.userId,
        input.date,
        input.yesterday,
        input.today,
        input.blockers,
      ],
    );
    return rows[0]!;
  },
};
