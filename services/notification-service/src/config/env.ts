import { z } from "zod";
import { baseEnvSchema, loadEnv } from "@standup/shared";

const schema = baseEnvSchema.extend({
  PORT: z.coerce.number().default(4003),
  AUTH_SERVICE_URL: z.string().url().default("http://localhost:4001"),
  SCRUM_SERVICE_URL: z.string().url().default("http://localhost:4002"),
  /** Links inside emails point to the CMS. */
  CMS_URL: z.string().url().default("http://localhost:5173"),
  MAIL_FROM: z.string().default("StandUp <no-reply@standup.dev>"),
  /** Local: Mailpit SMTP. */
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().default(1025),
  /** Live: set a Resend key to send real email instead of Mailpit. */
  RESEND_API_KEY: z.string().optional().default(""),
  /** Weekdays 9:00 in APP_TIMEZONE. */
  DIGEST_CRON: z.string().default("0 9 * * 1-5"),
  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
});

export const env = loadEnv(schema);
