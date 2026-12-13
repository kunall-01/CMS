import { OpenAPIHono } from "@hono/zod-openapi";
import { AppError } from "./errors.js";
import type { AppEnv } from "./middleware.js";

/**
 * A router whose Zod validation failures become our AppError (400),
 * so every service returns the same error shape.
 */
export function createRouter() {
  return new OpenAPIHono<AppEnv>({
    defaultHook: (result) => {
      if (!result.success) {
        throw AppError.validation(
          "Invalid input",
          result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        );
      }
    },
  });
}
