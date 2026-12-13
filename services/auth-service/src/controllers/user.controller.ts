import type { RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { userService } from "../services/user.service.js";
import type { listPeopleRoute, meRoute, setRoleRoute } from "../routes/user.routes.js";

/** Controllers: read validated input, call the service, shape the response. */
export const userController = {
  me: (async (c) => {
    const user = await userService.me(getCaller(c));
    return c.json({ user }, 200);
  }) satisfies RouteHandler<typeof meRoute, AppEnv>,

  list: (async (c) => {
    const people = await userService.list();
    return c.json({ people }, 200);
  }) satisfies RouteHandler<typeof listPeopleRoute, AppEnv>,

  setRole: (async (c) => {
    const { id } = c.req.valid("param");
    const { role } = c.req.valid("json");
    const user = await userService.setRole(getCaller(c), id, role);
    return c.json({ user }, 200);
  }) satisfies RouteHandler<typeof setRoleRoute, AppEnv>,
};
