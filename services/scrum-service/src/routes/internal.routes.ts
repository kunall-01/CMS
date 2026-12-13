import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "@standup/shared";
import { internalController } from "../controllers/internal.controller.js";
import { json } from "../schemas/common.schema.js";
import { internalAddMemberSchema } from "../schemas/team.schema.js";

/** Private routes for sibling services (internal key required, see app.ts). */
export const addMemberInternalRoute = createRoute({
  method: "post",
  path: "/internal/members",
  tags: ["internal"],
  request: { body: json(internalAddMemberSchema, "Invite accepted: join team") },
  responses: { 204: { description: "Added" } },
});

export const digestRoute = createRoute({
  method: "get",
  path: "/internal/digest",
  tags: ["internal"],
  responses: {
    200: json(
      z.object({
        digest: z.array(
          z.object({
            userId: z.string(),
            tasks: z.array(
              z.object({
                title: z.string(),
                status: z.string(),
                priority: z.string(),
                dueDate: z.string().nullable(),
                teamName: z.string(),
              }),
            ),
          }),
        ),
      }),
      "Open tasks per assignee",
    ),
  },
});

export const internalRouter = createRouter()
  .openapi(addMemberInternalRoute, internalController.addMember)
  .openapi(digestRoute, internalController.digest);
