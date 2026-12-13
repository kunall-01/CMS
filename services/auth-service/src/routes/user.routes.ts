import { createRoute, z } from "@hono/zod-openapi";
import { createRouter, requireCaller, requirePlatformAdmin } from "@standup/shared";
import { userController } from "../controllers/user.controller.js";
import { setRoleSchema, userSchema } from "../schemas/user.schema.js";
import { idParamSchema } from "../schemas/invite.schema.js";

const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

export const meRoute = createRoute({
  method: "get",
  path: "/api/me",
  tags: ["users"],
  middleware: [requireCaller()] as const,
  responses: { 200: json(z.object({ user: userSchema }), "The signed-in user") },
});

export const listPeopleRoute = createRoute({
  method: "get",
  path: "/api/people",
  tags: ["users"],
  middleware: [requireCaller(), requirePlatformAdmin()] as const,
  responses: { 200: json(z.object({ people: z.array(userSchema) }), "Everyone with an account") },
});

export const setRoleRoute = createRoute({
  method: "patch",
  path: "/api/people/{id}/role",
  tags: ["users"],
  middleware: [requireCaller(), requirePlatformAdmin()] as const,
  request: { params: idParamSchema, body: json(setRoleSchema, "New platform role") },
  responses: { 200: json(z.object({ user: userSchema }), "Updated user") },
});

export const userRouter = createRouter()
  .openapi(meRoute, userController.me)
  .openapi(listPeopleRoute, userController.list)
  .openapi(setRoleRoute, userController.setRole);
