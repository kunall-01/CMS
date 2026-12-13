import { z } from "@hono/zod-openapi";
import { TEAM_ROLES } from "../domain/permissions.js";

export const teamRoleSchema = z.enum(TEAM_ROLES);
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use yyyy-mm-dd");

export const teamIdParam = z.object({ teamId: z.string().uuid() });
export const taskIdParam = z.object({ taskId: z.string().uuid() });
export const memberParam = z.object({ teamId: z.string().uuid(), userId: z.string().min(1) });

/** Helper for OpenAPI response/request bodies. */
export const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

/** Error body shared by every service. */
export const errorSchema = z
  .object({
    error: z.object({
      code: z.string(),
      message: z.string(),
      details: z.unknown().optional(),
      requestId: z.string().optional(),
    }),
  })
  .openapi("Error");
