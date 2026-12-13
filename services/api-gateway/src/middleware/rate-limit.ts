import type { MiddlewareHandler } from "hono";
import { AppError, type AppEnv } from "@standup/shared";

/**
 * Simple fixed-window rate limiter kept in memory (fine for one gateway instance).
 * `limitFor` returns the bucket name and how many requests per minute it allows.
 */
export function rateLimit(
  limitFor: (path: string) => { bucket: string; perMinute: number },
): MiddlewareHandler<AppEnv> {
  const windows = new Map<string, { count: number; resetAt: number }>();

  // forget old windows so memory does not grow forever
  setInterval(() => {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
  }, 60_000).unref();

  return async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
      c.req.header("x-real-ip") ||
      "local";
    const { bucket, perMinute } = limitFor(c.req.path);
    const key = `${bucket}:${ip}`;
    const now = Date.now();

    let w = windows.get(key);
    if (!w || w.resetAt <= now) {
      w = { count: 0, resetAt: now + 60_000 };
      windows.set(key, w);
    }
    w.count++;

    c.header("x-ratelimit-limit", String(perMinute));
    c.header("x-ratelimit-remaining", String(Math.max(0, perMinute - w.count)));
    if (w.count > perMinute) {
      c.header("retry-after", String(Math.ceil((w.resetAt - now) / 1000)));
      throw new AppError("RATE_LIMITED", "Too many requests, slow down");
    }
    await next();
  };
}
