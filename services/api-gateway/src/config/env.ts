import { z } from "zod";
import { loadEnv } from "@standup/shared";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  INTERNAL_API_KEY: z.string().min(16, "use at least 16 characters"),
  AUTH_SERVICE_URL: z.string().url().default("http://localhost:4001"),
  SCRUM_SERVICE_URL: z.string().url().default("http://localhost:4002"),
  NOTIFICATION_SERVICE_URL: z.string().url().default("http://localhost:4003"),
  /** Comma-separated browser origins allowed to call the API (the CMS). */
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(300),
  AUTH_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(30),
});

export const env = loadEnv(schema);
