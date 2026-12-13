import { pool, type Db } from "../config/db.js";
import type { TaskStatus } from "../domain/task-status.js";

export type Priority = "low" | "medium" | "high";

export type Task = {
  id: string;
  teamId: string;
  teamName: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  blockedReason: string | null;
  assigneeId: string | null;
  assigneeName: string | null;
  createdBy: string;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

const TASK_SELECT = `
  SELECT k.id, k.team_id AS "teamId", t.name AS "teamName", k.title, k.description,
         k.status, k.priority, k.blocked_reason AS "blockedReason",
         k.assignee_id AS "assigneeId", m.display_name AS "assigneeName",
         k.created_by AS "createdBy", k.due_date AS "dueDate",
         k.completed_at AS "completedAt", k.created_at AS "createdAt", k.updated_at AS "updatedAt"
  FROM tasks k
  JOIN teams t ON t.id = k.team_id
  LEFT JOIN team_members m ON m.team_id = k.team_id AND m.user_id = k.assignee_id`;

/** The only place with SQL for tasks. */
export const taskRepository = {
  async listByTeam(
    teamId: string,
    filter: { status?: TaskStatus; assigneeId?: string },
    db: Db = pool,
  ): Promise<Task[]> {
    const { rows } = await db.query<Task>(
      `${TASK_SELECT}
       WHERE k.team_id = $1
         AND ($2::text IS NULL OR k.status = $2)
         AND ($3::text IS NULL OR k.assignee_id = $3)
       ORDER BY CASE k.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
                k.created_at DESC
       LIMIT 500`,
      [teamId, filter.status ?? null, filter.assigneeId ?? null],
    );
    return rows;
  },

  /**
   * Find a task ONLY if the user may see it (member of its team, or platform admin).
   * Returns null otherwise, so another team's task looks exactly like a missing one (404).
   */
  async findVisible(
    taskId: string,
    userId: string,
    isPlatformAdmin: boolean,
    db: Db = pool,
  ): Promise<Task | null> {
    const { rows } = await db.query<Task>(
      `${TASK_SELECT}
       WHERE k.id = $1
         AND ($3::boolean OR EXISTS (
               SELECT 1 FROM team_members tm WHERE tm.team_id = k.team_id AND tm.user_id = $2))`,
      [taskId, userId, isPlatformAdmin],
    );
    return rows[0] ?? null;
  },

  /** "Today" view for the mobile app: my open tasks + tasks I finished today. */
  async listForAssignee(userId: string, today: string, timeZone: string, db: Db = pool) {
    const { rows } = await db.query<Task>(
      `${TASK_SELECT}
       WHERE k.assignee_id = $1
         AND EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = k.team_id AND tm.user_id = $1)
         AND (k.status <> 'done' OR (k.completed_at AT TIME ZONE $3)::date = $2::date)
       ORDER BY CASE k.status WHEN 'in_progress' THEN 1 WHEN 'blocked' THEN 2 WHEN 'todo' THEN 3 ELSE 4 END,
                k.due_date NULLS LAST, k.created_at`,
      [userId, today, timeZone],
    );
    return rows;
  },

  async create(
    input: {
      teamId: string;
      meetingId: string | null;
      title: string;
      description: string;
      priority: Priority;
      assigneeId: string | null;
      createdBy: string;
      dueDate: string | null;
    },
    db: Db = pool,
  ): Promise<{ id: string }> {
    const { rows } = await db.query<{ id: string }>(
      `INSERT INTO tasks (team_id, meeting_id, title, description, priority, assignee_id, created_by, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        input.teamId,
        input.meetingId,
        input.title,
        input.description,
        input.priority,
        input.assigneeId,
        input.createdBy,
        input.dueDate,
      ],
    );
    return rows[0]!;
  },

  async update(
    taskId: string,
    input: {
      title?: string;
      description?: string;
      priority?: Priority;
      dueDate?: string | null;
      assigneeId?: string | null;
    },
    db: Db = pool,
  ): Promise<void> {
    // `has_*` flags let us tell "not sent" apart from "set to null".
    await db.query(
      `UPDATE tasks SET
         title       = COALESCE($2, title),
         description = COALESCE($3, description),
         priority    = COALESCE($4, priority),
         due_date    = CASE WHEN $5::boolean THEN $6::date ELSE due_date END,
         assignee_id = CASE WHEN $7::boolean THEN $8::text ELSE assignee_id END,
         updated_at  = now()
       WHERE id = $1`,
      [
        taskId,
        input.title ?? null,
        input.description ?? null,
        input.priority ?? null,
        input.dueDate !== undefined,
        input.dueDate ?? null,
        input.assigneeId !== undefined,
        input.assigneeId ?? null,
      ],
    );
  },

  async setStatus(
    taskId: string,
    status: TaskStatus,
    blockedReason: string | null,
    db: Db = pool,
  ): Promise<void> {
    await db.query(
      `UPDATE tasks SET
         status = $2,
         blocked_reason = CASE WHEN $2 = 'blocked' THEN $3 ELSE NULL END,
         completed_at = CASE WHEN $2 = 'done' THEN now() ELSE NULL END,
         updated_at = now()
       WHERE id = $1`,
      [taskId, status, blockedReason],
    );
  },

  async remove(taskId: string, db: Db = pool): Promise<void> {
    await db.query(`DELETE FROM tasks WHERE id = $1`, [taskId]);
  },

  /** Unassign a removed member's open tasks. */
  async unassignOpenTasks(teamId: string, userId: string, db: Db = pool): Promise<void> {
    await db.query(
      `UPDATE tasks SET assignee_id = NULL, updated_at = now()
       WHERE team_id = $1 AND assignee_id = $2 AND status <> 'done'`,
      [teamId, userId],
    );
  },

  /** For the daily digest: every open task grouped later by assignee. */
  async listOpenAssigned(db: Db = pool) {
    const { rows } = await db.query<{
      assigneeId: string;
      title: string;
      status: TaskStatus;
      priority: Priority;
      dueDate: string | null;
      teamName: string;
    }>(
      `SELECT k.assignee_id AS "assigneeId", k.title, k.status, k.priority,
              k.due_date AS "dueDate", t.name AS "teamName"
       FROM tasks k JOIN teams t ON t.id = k.team_id
       WHERE k.assignee_id IS NOT NULL AND k.status <> 'done'
       ORDER BY k.assignee_id, k.due_date NULLS LAST`,
    );
    return rows;
  },
};
