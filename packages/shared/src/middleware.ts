import { timingSafeEqual, randomUUID } from "node:crypto";
import type { Context, MiddlewareHandler } from "hono";
import { AppError } from "./errors.js";
import { logger } from "./logger.js";

/** The signed-in user, as forwarded by the gateway in trusted headers. */
export type Caller = {
  id: string;
  email: string;
  name: string;
  /** Platform role. Team roles (scrum_master, member, viewer) live in scrum-service. */
  platformRole: "admin" | "user";
};

export type AppEnv = {
  Variables: {
    requestId: string;
    caller: Caller;
  };
};

export const HEADERS = {
  requestId: "x-request-id",
  internalKey: "x-internal-key",
  userId: "x-user-id",
  userEmail: "x-user-email",
  userName: "x-user-name",
  userRole: "x-user-role",
} as const;

/** Reads (or creates) the request id and logs one line per request. */
export function requestContext(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const requestId = c.req.header(HEADERS.requestId) ?? randomUUID();
    c.set("requestId", requestId);
    c.header(HEADERS.requestId, requestId);
    const started = Date.now();
    await next();
    logger.info(
      {
        requestId,
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        ms: Date.now() - started,
      },
      "request",
    );
  };
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Services are private: every request must carry the shared internal key.
 * Only the gateway (and sibling services) know it.
 */
export function requireInternalKey(key: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const given = c.req.header(HEADERS.internalKey) ?? "";
    if (!safeEqual(given, key)) throw AppError.unauthorized("Internal route");
    await next();
  };
}

/** Requires the gateway to have attached a signed-in user. */
export function requireCaller(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const id = c.req.header(HEADERS.userId);
    if (!id) throw AppError.unauthorized();
    c.set("caller", {
      id,
      email: c.req.header(HEADERS.userEmail) ?? "",
      name: decodeURIComponent(c.req.header(HEADERS.userName) ?? ""),
      platformRole: c.req.header(HEADERS.userRole) === "admin" ? "admin" : "user",
    });
    await next();
  };
}

/** Platform admins only (people, invites, creating teams). Use after requireCaller. */
export function requirePlatformAdmin(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    if (c.get("caller")?.platformRole !== "admin") throw AppError.forbidden();
    await next();
  };
}

export function getCaller(c: Context<AppEnv>): Caller {
  return c.get("caller");
}

/** Headers for a service-to-service call over /internal/*. */
export function internalHeaders(key: string, requestId?: string): Record<string, string> {
  return {
    [HEADERS.internalKey]: key,
    [HEADERS.requestId]: requestId ?? randomUUID(),
    "content-type": "application/json",
  };
}
