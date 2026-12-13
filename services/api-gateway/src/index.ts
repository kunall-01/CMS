import { serve } from "@hono/node-server";
import { logger } from "@standup/shared";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

serve({ fetch: createApp().fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "api-gateway listening (the only public service)");
});
