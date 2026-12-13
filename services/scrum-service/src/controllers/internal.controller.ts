import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import type { AppEnv } from "@standup/shared";
import { reportService } from "../services/report.service.js";
import { teamService } from "../services/team.service.js";
import type { addMemberInternalRoute, digestRoute } from "../routes/internal.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

export const internalController = {
  addMember: (async (c) => {
    await teamService.addMemberFromInvite(c.req.valid("json"));
    return c.body(null, 204);
  }) satisfies H<typeof addMemberInternalRoute>,

  digest: (async (c) => {
    return c.json({ digest: await reportService.digest() }, 200);
  }) satisfies H<typeof digestRoute>,
};
