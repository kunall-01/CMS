import {
  AppError,
  QUEUES,
  withTransaction,
  type Caller,
  type TaskAssignedEmailJob,
} from "@standup/shared";
import { pool, type Db } from "../config/db.js";
import { env } from "../config/env.js";
import { getQueue } from "../config/queue.js";
import { todayIn } from "../domain/dates.js";
import { canBeAssigned, canChangeTaskStatus, can } from "../domain/permissions.js";
import { allowedNextStatuses, assertTransition, type TaskStatus } from "../domain/task-status.js";
import { activityRepository } from "../repositories/activity.repository.js";
import { meetingRepository } from "../repositories/meeting.repository.js";
import { taskRepository, type Task } from "../repositories/task.repository.js";
import { teamRepository } from "../repositories/team.repository.js";
import type { CreateTaskInput, UpdateTaskInput } from "../schemas/task.schema.js";
import { accessService } from "./access.service.js";

/** Add `allowedStatuses` so clients can show only valid moves. */
function withMoves(task: Task) {
  return { ...task, allowedStatuses: allowedNextStatuses(task.status) };
}

async function assertAssignable(teamId: string, assigneeId: string, db: Db = pool) {
  const role = await teamRepository.getMemberRole(teamId, assigneeId, db);
  if (!canBeAssigned(role)) {
    throw AppError.validation("Tasks can only be assigned to admins, scrum masters or members of this team");
  }
}

/**
 * Queue the "new task" email in the SAME transaction as the task row:
 * if the transaction rolls back, no email job exists.
 */
async function queueAssignedEmail(db: Db, job: TaskAssignedEmailJob) {
  const queue = await getQueue();
  await queue.send(QUEUES.taskAssignedEmail, job, {
    retryLimit: 5,
    retryBackoff: true,
    db: { executeSql: (text, values) => db.query(text, values as unknown[]) },
  });
}

export const taskService = {
  async listByTeam(
    caller: Caller,
    teamId: string,
    filter: { status?: TaskStatus; assigneeId?: string },
  ) {
    await accessService.require(caller, teamId, "team.view");
    return (await taskRepository.listByTeam(teamId, filter)).map(withMoves);
  },

  async get(caller: Caller, taskId: string) {
    const task = await taskRepository.findVisible(taskId, caller.id, caller.platformRole === "admin");
    if (!task) throw AppError.notFound("Task not found");
    return withMoves(task);
  },

  /** The mobile app's "today" list. */
  async myTasks(caller: Caller) {
    const today = todayIn(env.APP_TIMEZONE);
    return (await taskRepository.listForAssignee(caller.id, today, env.APP_TIMEZONE)).map(withMoves);
  },

  async create(caller: Caller, teamId: string, input: CreateTaskInput) {
    await accessService.require(caller, teamId, "task.create");
    if (input.assigneeId) await assertAssignable(teamId, input.assigneeId);
    await getQueue(); // make sure the producer is ready before opening the transaction

    const id = await withTransaction(pool, async (db) => {
      const meeting = await meetingRepository.findByDate(teamId, todayIn(env.APP_TIMEZONE), db);
      const { id } = await taskRepository.create(
        {
          teamId,
          meetingId: meeting?.status === "live" ? meeting.id : null,
          title: input.title,
          description: input.description,
          priority: input.priority,
          assigneeId: input.assigneeId ?? null,
          createdBy: caller.id,
          dueDate: input.dueDate ?? null,
        },
        db,
      );
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "task.created",
          entityType: "task",
          entityId: id,
          details: { title: input.title, assigneeId: input.assigneeId ?? null },
        },
        db,
      );
      if (input.assigneeId && input.assigneeId !== caller.id) {
        const team = await teamRepository.findById(teamId, caller.id, db);
        await queueAssignedEmail(db, {
          taskId: id,
          teamName: team?.name ?? "",
          title: input.title,
          assigneeId: input.assigneeId,
          assignedByName: caller.name,
          dueDate: input.dueDate ?? null,
        });
      }
      return id;
    });
    return this.get(caller, id);
  },

  async update(caller: Caller, taskId: string, input: UpdateTaskInput) {
    const task = await this.get(caller, taskId); // 404 if not visible
    await accessService.require(caller, task.teamId, "task.edit");
    const assigneeChanged =
      input.assigneeId !== undefined && input.assigneeId !== task.assigneeId;
    if (assigneeChanged && input.assigneeId) await assertAssignable(task.teamId, input.assigneeId);
    await getQueue();

    await withTransaction(pool, async (db) => {
      await taskRepository.update(taskId, input, db);
      await activityRepository.add(
        {
          teamId: task.teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: assigneeChanged ? "task.assigned" : "task.updated",
          entityType: "task",
          entityId: taskId,
          details: { title: input.title ?? task.title, changes: Object.keys(input) },
        },
        db,
      );
      if (assigneeChanged && input.assigneeId && input.assigneeId !== caller.id) {
        await queueAssignedEmail(db, {
          taskId,
          teamName: task.teamName,
          title: input.title ?? task.title,
          assigneeId: input.assigneeId,
          assignedByName: caller.name,
          dueDate: input.dueDate !== undefined ? input.dueDate : task.dueDate,
        });
      }
    });
    return this.get(caller, taskId);
  },

  async changeStatus(
    caller: Caller,
    taskId: string,
    input: { status: TaskStatus; blockedReason?: string },
  ) {
    const task = await this.get(caller, taskId); // 404 if not visible
    const role = await accessService.roleIn(caller, task.teamId);
    if (!canChangeTaskStatus(role, caller.id, task)) {
      throw AppError.forbidden(
        can(role, "task.change_status_own")
          ? "You can only change the status of your own tasks"
          : "You do not have permission to change task status",
      );
    }
    assertTransition(task.status, input.status, input.blockedReason);

    await withTransaction(pool, async (db) => {
      await taskRepository.setStatus(taskId, input.status, input.blockedReason?.trim() ?? null, db);
      await activityRepository.add(
        {
          teamId: task.teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "task.status_changed",
          entityType: "task",
          entityId: taskId,
          details: {
            title: task.title,
            from: task.status,
            to: input.status,
            reason: input.blockedReason ?? null,
          },
        },
        db,
      );
    });
    return this.get(caller, taskId);
  },

  async remove(caller: Caller, taskId: string) {
    const task = await this.get(caller, taskId);
    await accessService.require(caller, task.teamId, "task.delete");
    await withTransaction(pool, async (db) => {
      await taskRepository.remove(taskId, db);
      await activityRepository.add(
        {
          teamId: task.teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "task.deleted",
          entityType: "task",
          entityId: taskId,
          details: { title: task.title },
        },
        db,
      );
    });
  },
};
