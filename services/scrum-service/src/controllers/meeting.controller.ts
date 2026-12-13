import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { meetingService } from "../services/meeting.service.js";
import { standupService } from "../services/standup.service.js";
import type {
  endMeetingRoute,
  listStandupsRoute,
  meetingHistoryRoute,
  meetingRoomRoute,
  postStandupRoute,
  startMeetingRoute,
} from "../routes/meeting.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

export const meetingController = {
  today: (async (c) => {
    const room = await meetingService.today(getCaller(c), c.req.valid("param").teamId);
    return c.json(room, 200);
  }) satisfies H<typeof meetingRoomRoute>,

  start: (async (c) => {
    const meeting = await meetingService.start(getCaller(c), c.req.valid("param").teamId);
    return c.json({ meeting }, 200);
  }) satisfies H<typeof startMeetingRoute>,

  end: (async (c) => {
    const meeting = await meetingService.end(getCaller(c), c.req.valid("param").teamId);
    return c.json({ meeting }, 200);
  }) satisfies H<typeof endMeetingRoute>,

  history: (async (c) => {
    const meetings = await meetingService.history(getCaller(c), c.req.valid("param").teamId);
    return c.json({ meetings }, 200);
  }) satisfies H<typeof meetingHistoryRoute>,

  listStandups: (async (c) => {
    const updates = await standupService.list(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("query").date,
    );
    return c.json({ updates }, 200);
  }) satisfies H<typeof listStandupsRoute>,

  postStandup: (async (c) => {
    const updates = await standupService.post(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("json"),
    );
    return c.json({ updates }, 201);
  }) satisfies H<typeof postStandupRoute>,
};
