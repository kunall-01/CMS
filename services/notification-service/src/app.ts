import {
  createRouter,
  errorHandler,
  notFoundHandler,
  requestContext,
  requireCaller,
  requireInternalKey,
} from "@standup/shared";
import { env } from "./config/env.js";
import { notificationRouter } from "./routes/notification.routes.js";

export function createApp() {
  const app = createRouter();

  app.use("*", requestContext());
  app.get("/health", (c) => c.json({ ok: true, service: "notification-service" }));

  app.use("/api/*", requireInternalKey(env.INTERNAL_API_KEY), requireCaller());
  app.route("/", notificationRouter);

  app.doc("/openapi.json", {
    openapi: "3.0.0",
    info: { title: "notification-service", version: "1.0.0" },
  });

  app.onError(errorHandler);
  app.notFound(notFoundHandler);
  return app;
}
