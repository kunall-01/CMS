import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import {
  AppError,
  errorHandler,
  notFoundHandler,
  requestContext,
  type AppEnv,
} from "@standup/shared";
import { env } from "./config/env.js";
import { rateLimit } from "./middleware/rate-limit.js";
import { matchRoute } from "./routes/route-table.js";
import { buildUpstreamHeaders, forward, TARGETS } from "./services/proxy.service.js";
import { resolveSession } from "./services/session.service.js";

/**
 * The only public service. For each request:
 * request id -> CORS / security headers -> rate limit -> route rule -> session check -> forward.
 */
export function createApp() {
  const app = new Hono<AppEnv>();
  const origins = env.CORS_ORIGINS.split(",").map((o) => o.trim());

  app.use("*", requestContext());
  app.use("*", secureHeaders());
  app.use(
    "*",
    cors({
      origin: (origin) => (origins.includes(origin) ? origin : null),
      credentials: true,
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["content-type", "authorization"],
      exposeHeaders: ["set-auth-token", "x-request-id"],
      maxAge: 600,
    }),
  );
  app.use("*", bodyLimit({ maxSize: 1024 * 1024 }));

  app.get("/health", (c) => c.json({ ok: true, service: "api-gateway" }));

  // Read-only OpenAPI specs of the private services, e.g. GET /docs/scrum.json
  const DOC_SERVICES = new Set(["auth", "scrum", "notification"]);
  app.get("/docs/:file{[a-z]+\\.json}", async (c) => {
    const service = c.req.param("file").replace(".json", "");
    if (!DOC_SERVICES.has(service)) throw AppError.notFound("Unknown service");
    const res = await fetch(`${TARGETS[service as keyof typeof TARGETS]}/openapi.json`);
    if (!res.ok) throw AppError.notFound("Spec not available");
    return c.json(await res.json());
  });

  app.use(
    "/api/*",
    rateLimit((path) =>
      matchRoute(path)?.limit === "auth"
        ? { bucket: "auth", perMinute: env.AUTH_RATE_LIMIT_PER_MINUTE }
        : { bucket: "api", perMinute: env.RATE_LIMIT_PER_MINUTE },
    ),
  );

  app.all("/api/*", async (c) => {
    const rule = matchRoute(c.req.path);
    if (!rule) throw AppError.notFound("Route not found");

    const requestId = c.get("requestId");
    // Deny by default: session routes need a valid session, checked here on the server.
    const user =
      rule.access === "session"
        ? await resolveSession(c.req.header("cookie"), c.req.header("authorization"), requestId)
        : null;
    if (rule.access === "session" && !user) throw AppError.unauthorized();

    const headers = buildUpstreamHeaders(c.req.raw.headers, rule.service, {
      requestId,
      clientIp: c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
      user,
      internalKey: env.INTERNAL_API_KEY,
    });
    return forward(c.req.raw, rule.service, headers);
  });

  app.onError(errorHandler);
  app.notFound(notFoundHandler);
  return app;
}
