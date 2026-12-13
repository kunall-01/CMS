import type { RouteHandler } from "@hono/zod-openapi";
import { AppError, type AppEnv } from "@standup/shared";
import { auth } from "../config/auth.js";
import { userService } from "../services/user.service.js";
import type {
  sessionRoute,
  userByEmailRoute,
  usersByIdsRoute,
} from "../routes/internal.routes.js";

export const internalController = {
  /** The gateway forwards the caller's Cookie / Authorization headers here. */
  session: (async (c) => {
    const result = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!result) throw AppError.unauthorized();
    const { user } = result;
    return c.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role === "admin" ? ("admin" as const) : ("user" as const),
        },
      },
      200,
    );
  }) satisfies RouteHandler<typeof sessionRoute, AppEnv>,

  usersByIds: (async (c) => {
    const users = await userService.findMany(c.req.valid("query").ids);
    return c.json({ users }, 200);
  }) satisfies RouteHandler<typeof usersByIdsRoute, AppEnv>,

  userByEmail: (async (c) => {
    const user = await userService.findByEmail(c.req.valid("query").email);
    return c.json({ user }, 200);
  }) satisfies RouteHandler<typeof userByEmailRoute, AppEnv>,
};
