import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "@standup/shared";
import { reportController } from "../controllers/report.controller.js";
import { json, teamIdParam } from "../schemas/common.schema.js";
import { activityQuery, reportQuery } from "../schemas/standup.schema.js";

const activitySchema = z
  .object({
    id: z.number(),
    teamId: z.string(),
    actorId: z.string(),
    actorName: z.string(),
    action: z.string(),
    entityType: z.string(),
    entityId: z.string().nullable(),
    details: z.record(z.string(), z.unknown()),
    createdAt: z.any(),
  })
  .openapi("Activity");

const reportSchema = z
  .object({
    today: z.string(),
    total: z.number(),
    byStatus: z.object({
      todo: z.number(),
      in_progress: z.number(),
      blocked: z.number(),
      done: z.number(),
    }),
    completionRate: z.number(),
    overdue: z.number(),
    workload: z.array(
      z.object({
        userId: z.string(),
        displayName: z.string(),
        role: z.string(),
        todo: z.number(),
        inProgress: z.number(),
        blocked: z.number(),
        done: z.number(),
      }),
    ),
    trend: z.array(z.object({ date: z.string(), completed: z.number(), standups: z.number() })),
    blocked: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        assigneeName: z.string().nullable(),
        blockedReason: z.string().nullable(),
      }),
    ),
  })
  .openapi("TeamReport");

export const teamReportRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/reports",
  tags: ["reports"],
  request: { params: teamIdParam, query: reportQuery },
  responses: { 200: json(z.object({ report: reportSchema }), "Team report") },
});

export const activityRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/activity",
  tags: ["reports"],
  request: { params: teamIdParam, query: activityQuery },
  responses: { 200: json(z.object({ activity: z.array(activitySchema) }), "Activity log") },
});

export const reportRouter = createRouter()
  .openapi(teamReportRoute, reportController.teamReport)
  .openapi(activityRoute, reportController.activity);
