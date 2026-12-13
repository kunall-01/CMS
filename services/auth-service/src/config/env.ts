import { z } from "zod";
import { baseEnvSchema, loadEnv } from "@standup/shared";

const schema = baseEnvSchema.extend({
  PORT: z.coerce.number().default(4001),
  /** Public URL of the gateway; Better Auth builds callback URLs from it. */
  BETTER_AUTH_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32, "use at least 32 characters"),
  /** Comma-separated origins allowed to call auth (the CMS). */
  TRUSTED_ORIGINS: z.string().default("http://localhost:5173,standup://app"),
  CMS_URL: z.string().url().default("http://localhost:5173"),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  SCRUM_SERVICE_URL: z.string().url().default("http://localhost:4002"),
  INVITE_TTL_DAYS: z.coerce.number().int().positive().default(7),
});

export const env = loadEnv(schema);
