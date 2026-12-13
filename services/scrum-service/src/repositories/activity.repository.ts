import { pool, type Db } from "../config/db.js";

export type Activity = {
  id: number;
  teamId: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
};

/** The only place with SQL for the activity log (append-only). */
export const activityRepository = {
  async add(
    entry: {
      teamId: string;
      actorId: string;
      actorName: string;
      action: string;
      entityType: string;
      entityId?: string | null;
      details?: Record<string, unknown>;
    },
    db: Db = pool,
  ): Promise<void> {
    await db.query(
      `INSERT INTO activity_log (team_id, actor_id, actor_name, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        entry.teamId,
        entry.actorId,
        entry.actorName,
        entry.action,
        entry.entityType,
        entry.entityId ?? null,
        JSON.stringify(entry.details ?? {}),
      ],
    );
  },

  async listByTeam(
    teamId: string,
    opts: { limit: number; before?: number; entityId?: string },
    db: Db = pool,
  ): Promise<Activity[]> {
    const { rows } = await db.query<Activity>(
      `SELECT id, team_id AS "teamId", actor_id AS "actorId", actor_name AS "actorName",
              action, entity_type AS "entityType", entity_id AS "entityId", details,
              created_at AS "createdAt"
       FROM activity_log
       WHERE team_id = $1
         AND ($2::bigint IS NULL OR id < $2)
         AND ($3::text IS NULL OR entity_id = $3)
       ORDER BY id DESC
       LIMIT $4`,
      [teamId, opts.before ?? null, opts.entityId ?? null, opts.limit],
    );
    return rows;
  },
};
