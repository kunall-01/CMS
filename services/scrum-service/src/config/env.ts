import { z } from "zod";
import { baseEnvSchema, loadEnv } from "@standup/shared";

const schema = baseEnvSchema.extend({
  PORT: z.coerce.number().default(4002),
  AUTH_SERVICE_URL: z.string().url().default("http://localhost:4001"),
  /** Used to decide what "today" means for meetings and stand-ups. */
  APP_TIMEZONE: z.string().default("Asia/Kolkata"),
});

export const env = loadEnv(schema);
