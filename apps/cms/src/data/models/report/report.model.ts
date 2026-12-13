import { z } from "zod";

export const reportSchema = z.object({
  today: z.string(),
  total: z.number(),
  byStatus: z.object({
    todo: z.number(),
    in_progress: z.number(),
    blocked: z.number(),
    done: z.number(),
  }),
  completionRate: z.number(),
  overdue: z.number(),
  workload: z.array(
    z.object({
      userId: z.string(),
      displayName: z.string(),
      role: z.string(),
      todo: z.number(),
      inProgress: z.number(),
      blocked: z.number(),
      done: z.number(),
    }),
  ),
  trend: z.array(z.object({ date: z.string(), completed: z.number(), standups: z.number() })),
  blocked: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      assigneeName: z.string().nullable(),
      blockedReason: z.string().nullable(),
    }),
  ),
});
export type TeamReport = z.infer<typeof reportSchema>;

export const activitySchema = z.object({
  id: z.number(),
  teamId: z.string(),
  actorId: z.string(),
  actorName: z.string(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  details: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
});
export type Activity = z.infer<typeof activitySchema>;
