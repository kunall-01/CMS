import { z } from "@hono/zod-openapi";
import { platformRoleSchema } from "./invite.schema.js";

export const userSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    image: z.string().nullable(),
    role: platformRoleSchema,
    createdAt: z.string(),
  })
  .openapi("User");

export const setRoleSchema = z.object({ role: platformRoleSchema });

export const idsQuerySchema = z.object({
  ids: z
    .string()
    .transform((s) => s.split(",").filter(Boolean))
    .pipe(z.array(z.string()).max(500)),
});

export const emailQuerySchema = z.object({ email: z.string().email() });
