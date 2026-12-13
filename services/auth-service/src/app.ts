import {
  createRouter,
  errorHandler,
  notFoundHandler,
  requestContext,
  requireInternalKey,
} from "@standup/shared";
import { auth, isGoogleEnabled } from "./config/auth.js";
import { env } from "./config/env.js";
import { internalRouter } from "./routes/internal.routes.js";
import { inviteRouter } from "./routes/invite.routes.js";
import { userRouter } from "./routes/user.routes.js";

export function createApp() {
  const app = createRouter();

  app.use("*", requestContext());
  app.get("/health", (c) => c.json({ ok: true, service: "auth-service" }));

  // Everything below is only reachable with the internal key (the gateway adds it).
  app.use("/api/*", requireInternalKey(env.INTERNAL_API_KEY));
  app.use("/internal/*", requireInternalKey(env.INTERNAL_API_KEY));

  // Better Auth handles sign-in / sign-up / sign-out / Google callback.
  app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));
  app.get("/api/auth-config", (c) => c.json({ google: isGoogleEnabled }));

  app.route("/", userRouter);
  app.route("/", inviteRouter);
  app.route("/", internalRouter);

  app.doc("/openapi.json", { openapi: "3.0.0", info: { title: "auth-service", version: "1.0.0" } });

  app.onError(errorHandler);
  app.notFound(notFoundHandler);
  return app;
}
