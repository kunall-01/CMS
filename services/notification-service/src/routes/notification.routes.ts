import { createRoute, z } from "@hono/zod-openapi";
import { createRouter, requirePlatformAdmin } from "@standup/shared";
import { notificationController } from "../controllers/notification.controller.js";
import { emailLogSchema, json, preferencesSchema } from "../schemas/notification.schema.js";

export const getPreferencesRoute = createRoute({
  method: "get",
  path: "/api/notifications/preferences",
  tags: ["notifications"],
  responses: { 200: json(z.object({ preferences: preferencesSchema }), "My email settings") },
});

export const updatePreferencesRoute = createRoute({
  method: "put",
  path: "/api/notifications/preferences",
  tags: ["notifications"],
  request: { body: json(preferencesSchema, "New settings") },
  responses: { 200: json(z.object({ preferences: preferencesSchema }), "Saved") },
});

export const emailLogRoute = createRoute({
  method: "get",
  path: "/api/notifications/emails",
  tags: ["notifications"],
  middleware: [requirePlatformAdmin()] as const,
  responses: { 200: json(z.object({ emails: z.array(emailLogSchema) }), "Recent emails") },
});

export const runDigestRoute = createRoute({
  method: "post",
  path: "/api/notifications/digest/run",
  tags: ["notifications"],
  middleware: [requirePlatformAdmin()] as const,
  responses: { 202: json(z.object({ queued: z.boolean() }), "Digest job queued") },
});

export const notificationRouter = createRouter()
  .openapi(getPreferencesRoute, notificationController.getPreferences)
  .openapi(updatePreferencesRoute, notificationController.updatePreferences)
  .openapi(emailLogRoute, notificationController.emailLog)
  .openapi(runDigestRoute, notificationController.runDigest);
