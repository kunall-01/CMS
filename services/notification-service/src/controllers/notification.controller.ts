import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { preferenceService } from "../services/preference.service.js";
import type {
  emailLogRoute,
  getPreferencesRoute,
  runDigestRoute,
  updatePreferencesRoute,
} from "../routes/notification.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

export const notificationController = {
  getPreferences: (async (c) => {
    const preferences = await preferenceService.get(getCaller(c).id);
    return c.json({ preferences }, 200);
  }) satisfies H<typeof getPreferencesRoute>,

  updatePreferences: (async (c) => {
    const preferences = await preferenceService.update(getCaller(c).id, c.req.valid("json"));
    return c.json({ preferences }, 200);
  }) satisfies H<typeof updatePreferencesRoute>,

  emailLog: (async (c) => {
    return c.json({ emails: await preferenceService.recentEmails() }, 200);
  }) satisfies H<typeof emailLogRoute>,

  runDigest: (async (c) => {
    await preferenceService.queueDigestNow();
    return c.json({ queued: true }, 202);
  }) satisfies H<typeof runDigestRoute>,
};
