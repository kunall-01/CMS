import { z } from "zod";

/**
 * Validate process.env with a Zod schema at startup.
 * The service refuses to start (with a clear message) when a value is missing or wrong.
 */
export function loadEnv<T extends z.ZodType>(schema: T): z.infer<T> {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    console.error(`Invalid environment variables:\n${problems}`);
    process.exit(1);
  }
  return result.data;
}

/** Fields every backend service needs. */
export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  INTERNAL_API_KEY: z.string().min(16, "use at least 16 characters"),
});
