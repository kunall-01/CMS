import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "@standup/shared";
import { meetingController } from "../controllers/meeting.controller.js";
import { json, teamIdParam, teamRoleSchema } from "../schemas/common.schema.js";
import {
  meetingSchema,
  postStandupSchema,
  standupQuery,
  standupSchema,
} from "../schemas/standup.schema.js";
import { memberSchema } from "../schemas/team.schema.js";
import { taskSchema } from "../schemas/task.schema.js";

export const meetingRoomRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/meetings/today",
  tags: ["meetings"],
  request: { params: teamIdParam },
  responses: {
    200: json(
      z.object({
        date: z.string(),
        myRole: teamRoleSchema,
        meeting: meetingSchema.nullable(),
        updates: z.array(standupSchema),
        members: z.array(memberSchema),
        tasks: z.array(taskSchema),
      }),
      "Everything for today's meeting room",
    ),
  },
});

export const startMeetingRoute = createRoute({
  method: "post",
  path: "/api/teams/{teamId}/meetings/today/start",
  tags: ["meetings"],
  request: { params: teamIdParam },
  responses: { 200: json(z.object({ meeting: meetingSchema }), "Meeting is live") },
});

export const endMeetingRoute = createRoute({
  method: "post",
  path: "/api/teams/{teamId}/meetings/today/end",
  tags: ["meetings"],
  request: { params: teamIdParam },
  responses: { 200: json(z.object({ meeting: meetingSchema }), "Meeting ended") },
});

export const meetingHistoryRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/meetings",
  tags: ["meetings"],
  request: { params: teamIdParam },
  responses: { 200: json(z.object({ meetings: z.array(meetingSchema) }), "Last 30 meetings") },
});

export const listStandupsRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/standups",
  tags: ["standups"],
  request: { params: teamIdParam, query: standupQuery },
  responses: { 200: json(z.object({ updates: z.array(standupSchema) }), "Stand-up updates") },
});

export const postStandupRoute = createRoute({
  method: "post",
  path: "/api/teams/{teamId}/standups",
  tags: ["standups"],
  request: { params: teamIdParam, body: json(postStandupSchema, "My update for today") },
  responses: { 201: json(z.object({ updates: z.array(standupSchema) }), "Today's updates") },
});

export const meetingRouter = createRouter()
  .openapi(meetingRoomRoute, meetingController.today)
  .openapi(startMeetingRoute, meetingController.start)
  .openapi(endMeetingRoute, meetingController.end)
  .openapi(meetingHistoryRoute, meetingController.history)
  .openapi(listStandupsRoute, meetingController.listStandups)
  .openapi(postStandupRoute, meetingController.postStandup);
