import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "@standup/shared";
import { internalController } from "../controllers/internal.controller.js";
import { emailQuerySchema, idsQuerySchema, userSchema } from "../schemas/user.schema.js";

/**
 * Private routes for the gateway and sibling services.
 * They are protected by the internal key (see app.ts) and never exposed by the gateway.
 */
const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

const contactSchema = z.object({ id: z.string(), name: z.string(), email: z.string() });

export const sessionRoute = createRoute({
  method: "get",
  path: "/internal/session",
  tags: ["internal"],
  responses: {
    200: json(
      z.object({
        user: z.object({
          id: z.string(),
          name: z.string(),
          email: z.string(),
          role: z.enum(["admin", "user"]),
        }),
      }),
      "Valid session",
    ),
  },
});

export const usersByIdsRoute = createRoute({
  method: "get",
  path: "/internal/users",
  tags: ["internal"],
  request: { query: idsQuerySchema },
  responses: { 200: json(z.object({ users: z.array(contactSchema) }), "Contacts") },
});

export const userByEmailRoute = createRoute({
  method: "get",
  path: "/internal/users/by-email",
  tags: ["internal"],
  request: { query: emailQuerySchema },
  responses: { 200: json(z.object({ user: userSchema }), "User") },
});

export const internalRouter = createRouter()
  .openapi(sessionRoute, internalController.session)
  .openapi(usersByIdsRoute, internalController.usersByIds)
  .openapi(userByEmailRoute, internalController.userByEmail);
