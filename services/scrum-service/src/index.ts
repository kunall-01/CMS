import { serve } from "@hono/node-server";
import { logger } from "@standup/shared";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "scrum-service listening");
});
