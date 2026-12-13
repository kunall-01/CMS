import { serve } from "@hono/node-server";
import { logger } from "@standup/shared";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { startWorkers } from "./workers/index.js";

await startWorkers();

serve({ fetch: createApp().fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "notification-service listening");
});
