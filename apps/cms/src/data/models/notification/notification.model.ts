import { z } from "zod";

export const preferencesSchema = z.object({
  taskEmails: z.boolean(),
  dailyDigest: z.boolean(),
});
export type Preferences = z.infer<typeof preferencesSchema>;

export const emailLogSchema = z.object({
  id: z.string(),
  idempotencyKey: z.string(),
  template: z.enum(["invite", "task_assigned", "daily_digest"]),
  toEmail: z.string(),
  subject: z.string(),
  status: z.enum(["sending", "sent", "failed"]),
  attempts: z.number(),
  error: z.string().nullable(),
  createdAt: z.string(),
  sentAt: z.string().nullable(),
});
export type EmailLogEntry = z.infer<typeof emailLogSchema>;
