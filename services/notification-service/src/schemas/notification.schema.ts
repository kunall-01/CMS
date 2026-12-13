import { z } from "@hono/zod-openapi";

export const preferencesSchema = z
  .object({
    taskEmails: z.boolean(),
    dailyDigest: z.boolean(),
  })
  .openapi("NotificationPreferences");

export const emailLogSchema = z
  .object({
    id: z.string(),
    idempotencyKey: z.string(),
    template: z.enum(["invite", "task_assigned", "daily_digest"]),
    toEmail: z.string(),
    subject: z.string(),
    status: z.enum(["sending", "sent", "failed"]),
    attempts: z.number(),
    error: z.string().nullable(),
    createdAt: z.any(),
    sentAt: z.any(),
  })
  .openapi("EmailLogEntry");

export const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});
