import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { logger } from "./logger.js";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "BAD_GATEWAY"
  | "INTERNAL_ERROR";

const STATUS: Record<ErrorCode, ContentfulStatusCode> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  BAD_GATEWAY: 502,
  INTERNAL_ERROR: 500,
};

/**
 * The ONE error type used by every service.
 * Throw it anywhere (controller, service, repository); the error handler turns it into JSON.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: ContentfulStatusCode;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = STATUS[code];
    this.details = details;
  }

  static validation(message = "Invalid input", details?: unknown) {
    return new AppError("VALIDATION_ERROR", message, details);
  }
  static unauthorized(message = "Please sign in") {
    return new AppError("UNAUTHORIZED", message);
  }
  static forbidden(message = "You do not have permission to do this") {
    return new AppError("FORBIDDEN", message);
  }
  static notFound(message = "Not found") {
    return new AppError("NOT_FOUND", message);
  }
  static conflict(message: string) {
    return new AppError("CONFLICT", message);
  }
}

/** Shape of every error response: { error: { code, message, details?, requestId } } */
export function errorHandler(err: Error, c: Context) {
  const requestId = c.get("requestId" as never) as string | undefined;

  if (err instanceof AppError) {
    if (err.status >= 500) logger.error({ err, requestId }, err.message);
    return c.json(
      { error: { code: err.code, message: err.message, details: err.details, requestId } },
      err.status,
    );
  }

  logger.error({ err, requestId }, "Unhandled error");
  return c.json(
    { error: { code: "INTERNAL_ERROR", message: "Something went wrong", requestId } },
    500,
  );
}

export function notFoundHandler(c: Context) {
  return c.json({ error: { code: "NOT_FOUND", message: "Route not found" } }, 404);
}
