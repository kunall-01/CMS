import type { Caller } from "@standup/shared";
import { env } from "../config/env.js";
import { todayIn } from "../domain/dates.js";
import { TASK_STATUSES } from "../domain/task-status.js";
import { activityRepository } from "../repositories/activity.repository.js";
import { reportRepository } from "../repositories/report.repository.js";
import { taskRepository } from "../repositories/task.repository.js";
import { accessService } from "./access.service.js";

export const reportService = {
  async teamReport(caller: Caller, teamId: string, days: number) {
    await accessService.require(caller, teamId, "report.view");
    const today = todayIn(env.APP_TIMEZONE);
    const [counts, workload, trend, overdue, blocked] = await Promise.all([
      reportRepository.statusCounts(teamId),
      reportRepository.workload(teamId),
      reportRepository.dailyTrend(teamId, today, days, env.APP_TIMEZONE),
      reportRepository.overdueCount(teamId, today),
      taskRepository.listByTeam(teamId, { status: "blocked" }),
    ]);

    const byStatus = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0])) as Record<
      (typeof TASK_STATUSES)[number],
      number
    >;
    for (const row of counts) byStatus[row.status as keyof typeof byStatus] = row.count;
    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

    return {
      today,
      total,
      byStatus,
      completionRate: total === 0 ? 0 : Math.round((byStatus.done / total) * 100),
      overdue,
      workload,
      trend,
      blocked: blocked.map((t) => ({
        id: t.id,
        title: t.title,
        assigneeName: t.assigneeName,
        blockedReason: t.blockedReason,
      })),
    };
  },

  async activity(caller: Caller, teamId: string, opts: { limit: number; before?: number; taskId?: string }) {
    await accessService.require(caller, teamId, "team.view");
    return activityRepository.listByTeam(teamId, {
      limit: opts.limit,
      before: opts.before,
      entityId: opts.taskId,
    });
  },

  /** Internal: open tasks per assignee, for notification-service's daily digest. */
  async digest() {
    const rows = await taskRepository.listOpenAssigned();
    const byUser = new Map<string, Omit<(typeof rows)[number], "assigneeId">[]>();
    for (const { assigneeId, ...task } of rows) {
      const list = byUser.get(assigneeId) ?? [];
      list.push(task);
      byUser.set(assigneeId, list);
    }
    return [...byUser.entries()].map(([userId, tasks]) => ({ userId, tasks }));
  },
};
