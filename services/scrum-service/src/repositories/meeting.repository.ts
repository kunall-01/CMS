import { pool, type Db } from "../config/db.js";

export type Meeting = {
  id: string;
  teamId: string;
  meetingDate: string;
  status: "scheduled" | "live" | "ended";
  startedAt: string | null;
  endedAt: string | null;
};

const COLUMNS = `id, team_id AS "teamId", meeting_date AS "meetingDate", status,
                 started_at AS "startedAt", ended_at AS "endedAt"`;

/** The only place with SQL for daily meetings. */
export const meetingRepository = {
  async findByDate(teamId: string, date: string, db: Db = pool): Promise<Meeting | null> {
    const { rows } = await db.query<Meeting>(
      `SELECT ${COLUMNS} FROM meetings WHERE team_id = $1 AND meeting_date = $2`,
      [teamId, date],
    );
    return rows[0] ?? null;
  },

  /** Create today's meeting if needed and mark it live. */
  async start(teamId: string, date: string, userId: string, db: Db = pool): Promise<Meeting> {
    const { rows } = await db.query<Meeting>(
      `INSERT INTO meetings (team_id, meeting_date, status, started_at, started_by)
       VALUES ($1, $2, 'live', now(), $3)
       ON CONFLICT (team_id, meeting_date)
       DO UPDATE SET status = 'live',
                     started_at = COALESCE(meetings.started_at, now()),
                     ended_at = NULL
       RETURNING ${COLUMNS}`,
      [teamId, date, userId],
    );
    return rows[0]!;
  },

  async end(teamId: string, date: string, db: Db = pool): Promise<Meeting | null> {
    const { rows } = await db.query<Meeting>(
      `UPDATE meetings SET status = 'ended', ended_at = now()
       WHERE team_id = $1 AND meeting_date = $2 AND status = 'live'
       RETURNING ${COLUMNS}`,
      [teamId, date],
    );
    return rows[0] ?? null;
  },

  async listRecent(teamId: string, limit: number, db: Db = pool): Promise<Meeting[]> {
    const { rows } = await db.query<Meeting>(
      `SELECT ${COLUMNS} FROM meetings WHERE team_id = $1 ORDER BY meeting_date DESC LIMIT $2`,
      [teamId, limit],
    );
    return rows;
  },
};
