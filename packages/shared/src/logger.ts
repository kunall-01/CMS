import pino from "pino";

/** JSON logger. Every request log line carries `requestId` (see requestContext middleware). */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: process.env.SERVICE_NAME ?? "standup" },
  redact: ["req.headers.cookie", "req.headers.authorization", "*.password", "*.token"],
});
