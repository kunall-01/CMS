import { createRoute, z } from "@hono/zod-openapi";
import { createRouter, requireCaller, requirePlatformAdmin } from "@standup/shared";
import { inviteController } from "../controllers/invite.controller.js";
import {
  createInviteSchema,
  idParamSchema,
  inviteSchema,
  lookupQuerySchema,
} from "../schemas/invite.schema.js";

const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});



export const listInvitesRoute = createRoute({
  method: "get",
  path: "/api/invites",
  tags: ["invites"],
  middleware: [requireCaller(), requirePlatformAdmin()] as const,
  responses: { 200: json(z.object({ invites: z.array(inviteSchema) }), "All invites") },
});

export const createInviteRoute = createRoute({
  method: "post",
  path: "/api/invites",
  tags: ["invites"],
  middleware: [requireCaller(), requirePlatformAdmin()] as const,
  request: { body: json(createInviteSchema, "Who to invite") },
  responses: { 201: json(z.object({ invite: inviteSchema }), "Invite created and email queued") },
});

export const revokeInviteRoute = createRoute({
  method: "delete",
  path: "/api/invites/{id}",
  tags: ["invites"],
  middleware: [requireCaller(), requirePlatformAdmin()] as const,
  request: { params: idParamSchema },
  responses: { 204: { description: "Invite revoked" } },
});

/** Public (no session): used by the accept-invite page. */
export const lookupInviteRoute = createRoute({
  method: "get",
  path: "/api/invites/lookup",
  tags: ["invites"],
  request: { query: lookupQuerySchema },
  responses: {
    200: json(z.object({ email: z.string(), invitedByName: z.string() }), "Invite details"),
  },
});

export const inviteRouter = createRouter()
  .openapi(lookupInviteRoute, inviteController.lookup)
  .openapi(listInvitesRoute, inviteController.list)
  .openapi(createInviteRoute, inviteController.create)
  .openapi(revokeInviteRoute, inviteController.revoke);
