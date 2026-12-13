import type { RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { inviteService } from "../services/invite.service.js";
import type {
  createInviteRoute,
  listInvitesRoute,
  lookupInviteRoute,
  revokeInviteRoute,
} from "../routes/invite.routes.js";

export const inviteController = {
  list: (async (c) => {
    return c.json({ invites: await inviteService.list() }, 200);
  }) satisfies RouteHandler<typeof listInvitesRoute, AppEnv>,

  create: (async (c) => {
    const invite = await inviteService.create(getCaller(c), c.req.valid("json"));
    return c.json({ invite }, 201);
  }) satisfies RouteHandler<typeof createInviteRoute, AppEnv>,

  revoke: (async (c) => {
    await inviteService.revoke(c.req.valid("param").id);
    return c.body(null, 204);
  }) satisfies RouteHandler<typeof revokeInviteRoute, AppEnv>,

  lookup: (async (c) => {
    return c.json(await inviteService.lookup(c.req.valid("query").token), 200);
  }) satisfies RouteHandler<typeof lookupInviteRoute, AppEnv>,
};
