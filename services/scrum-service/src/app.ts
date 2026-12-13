import {
  createRouter,
  errorHandler,
  notFoundHandler,
  requestContext,
  requireCaller,
  requireInternalKey,
} from "@standup/shared";
import { env } from "./config/env.js";
import { internalRouter } from "./routes/internal.routes.js";
import { meetingRouter } from "./routes/meeting.routes.js";
import { reportRouter } from "./routes/report.routes.js";
import { taskRouter } from "./routes/task.routes.js";
import { teamRouter } from "./routes/team.routes.js";

export function createApp() {
  const app = createRouter();

  app.use("*", requestContext());
  app.get("/health", (c) => c.json({ ok: true, service: "scrum-service" }));

  // Private service: every route needs the internal key (added by the gateway).
  app.use("/api/*", requireInternalKey(env.INTERNAL_API_KEY), requireCaller());
  app.use("/internal/*", requireInternalKey(env.INTERNAL_API_KEY));

  app.route("/", teamRouter);
  app.route("/", taskRouter);
  app.route("/", meetingRouter);
  app.route("/", reportRouter);
  app.route("/", internalRouter);

  app.doc("/openapi.json", { openapi: "3.0.0", info: { title: "scrum-service", version: "1.0.0" } });

  app.onError(errorHandler);
  app.notFound(notFoundHandler);
  return app;
}
