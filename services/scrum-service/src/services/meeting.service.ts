import { AppError, withTransaction, type Caller } from "@standup/shared";
import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import { todayIn } from "../domain/dates.js";
import { allowedNextStatuses } from "../domain/task-status.js";
import { activityRepository } from "../repositories/activity.repository.js";
import { meetingRepository } from "../repositories/meeting.repository.js";
import { standupRepository } from "../repositories/standup.repository.js";
import { teamRepository } from "../repositories/team.repository.js";
import { taskRepository } from "../repositories/task.repository.js";
import { accessService } from "./access.service.js";

export const meetingService = {
  /** Everything the "meeting room" screen needs in one call. */
  async today(caller: Caller, teamId: string) {
    const role = await accessService.require(caller, teamId, "team.view");
    const date = todayIn(env.APP_TIMEZONE);
    const [meeting, updates, members, tasks] = await Promise.all([
      meetingRepository.findByDate(teamId, date),
      standupRepository.listByDate(teamId, date),
      teamRepository.listMembers(teamId),
      taskRepository.listByTeam(teamId, {}),
    ]);
    const board = tasks.map((t) => ({ ...t, allowedStatuses: allowedNextStatuses(t.status) }));
    return { date, myRole: role, meeting, updates, members, tasks: board };
  },

  async start(caller: Caller, teamId: string) {
    await accessService.require(caller, teamId, "meeting.run");
    const date = todayIn(env.APP_TIMEZONE);
    return withTransaction(pool, async (db) => {
      const meeting = await meetingRepository.start(teamId, date, caller.id, db);
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "meeting.started",
          entityType: "meeting",
          entityId: meeting.id,
          details: { date },
        },
        db,
      );
      return meeting;
    });
  },

  async end(caller: Caller, teamId: string) {
    await accessService.require(caller, teamId, "meeting.run");
    const date = todayIn(env.APP_TIMEZONE);
    return withTransaction(pool, async (db) => {
      const meeting = await meetingRepository.end(teamId, date, db);
      if (!meeting) throw AppError.validation("There is no live meeting to end");
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "meeting.ended",
          entityType: "meeting",
          entityId: meeting.id,
          details: { date },
        },
        db,
      );
      return meeting;
    });
  },

  async history(caller: Caller, teamId: string) {
    await accessService.require(caller, teamId, "team.view");
    return meetingRepository.listRecent(teamId, 30);
  },
};
