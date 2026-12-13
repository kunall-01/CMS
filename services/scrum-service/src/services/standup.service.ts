import { withTransaction, type Caller } from "@standup/shared";
import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import { todayIn } from "../domain/dates.js";
import { activityRepository } from "../repositories/activity.repository.js";
import { meetingRepository } from "../repositories/meeting.repository.js";
import { standupRepository } from "../repositories/standup.repository.js";
import type { PostStandupInput } from "../schemas/standup.schema.js";
import { accessService } from "./access.service.js";

export const standupService = {
  async list(caller: Caller, teamId: string, date?: string) {
    await accessService.require(caller, teamId, "team.view");
    return standupRepository.listByDate(teamId, date ?? todayIn(env.APP_TIMEZONE));
  },

  /** Post (or edit) my stand-up for today. Viewers cannot post. */
  async post(caller: Caller, teamId: string, input: PostStandupInput) {
    await accessService.require(caller, teamId, "standup.post");
    const date = todayIn(env.APP_TIMEZONE);
    await withTransaction(pool, async (db) => {
      const meeting = await meetingRepository.findByDate(teamId, date, db);
      const result = await standupRepository.upsert(
        {
          teamId,
          meetingId: meeting?.id ?? null,
          userId: caller.id,
          date,
          yesterday: input.yesterday,
          today: input.today,
          blockers: input.blockers,
        },
        db,
      );
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: result.created ? "standup.posted" : "standup.edited",
          entityType: "standup",
          entityId: result.id,
          details: { hasBlockers: input.blockers.trim().length > 0 },
        },
        db,
      );
    });
    return standupRepository.listByDate(teamId, date);
  },
};
