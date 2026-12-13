import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { reportService } from "../services/report.service.js";
import type { activityRoute, teamReportRoute } from "../routes/report.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

export const reportController = {
  teamReport: (async (c) => {
    const report = await reportService.teamReport(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("query").days,
    );
    return c.json({ report }, 200);
  }) satisfies H<typeof teamReportRoute>,

  activity: (async (c) => {
    const activity = await reportService.activity(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("query"),
    );
    return c.json({ activity }, 200);
  }) satisfies H<typeof activityRoute>,
};
