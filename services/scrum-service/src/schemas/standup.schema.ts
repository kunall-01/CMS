import { z } from "@hono/zod-openapi";
import { isoDateSchema } from "./common.schema.js";

export const standupSchema = z
  .object({
    id: z.string(),
    teamId: z.string(),
    userId: z.string(),
    displayName: z.string(),
    updateDate: z.string(),
    yesterday: z.string(),
    today: z.string(),
    blockers: z.string(),
    createdAt: z.any(),
    updatedAt: z.any(),
  })
  .openapi("StandupUpdate");

export const postStandupSchema = z
  .object({
    yesterday: z.string().trim().max(2000).default(""),
    today: z.string().trim().min(1, "Say what you will work on today").max(2000),
    blockers: z.string().trim().max(2000).default(""),
  })
  .openapi("PostStandup");
export type PostStandupInput = z.infer<typeof postStandupSchema>;

export const standupQuery = z.object({ date: isoDateSchema.optional() });

export const meetingSchema = z
  .object({
    id: z.string(),
    teamId: z.string(),
    meetingDate: z.string(),
    status: z.enum(["scheduled", "live", "ended"]),
    startedAt: z.any(),
    endedAt: z.any(),
  })
  .openapi("Meeting");

export const activityQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: z.coerce.number().int().positive().optional(),
  taskId: z.string().uuid().optional(),
});

export const reportQuery = z.object({
  days: z.coerce.number().int().min(7).max(30).default(14),
});
