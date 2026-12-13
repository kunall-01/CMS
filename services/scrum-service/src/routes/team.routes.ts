import { createRoute, z } from "@hono/zod-openapi";
import { createRouter, requirePlatformAdmin } from "@standup/shared";
import { teamController } from "../controllers/team.controller.js";
import { json, memberParam, teamIdParam } from "../schemas/common.schema.js";
import {
  addMemberSchema,
  changeRoleSchema,
  createTeamSchema,
  memberSchema,
  teamSchema,
  updateTeamSchema,
} from "../schemas/team.schema.js";

const membersBody = json(z.object({ members: z.array(memberSchema) }), "Team members");

export const listTeamsRoute = createRoute({
  method: "get",
  path: "/api/teams",
  tags: ["teams"],
  responses: { 200: json(z.object({ teams: z.array(teamSchema) }), "My teams") },
});

export const createTeamRoute = createRoute({
  method: "post",
  path: "/api/teams",
  tags: ["teams"],
  middleware: [requirePlatformAdmin()] as const,
  request: { body: json(createTeamSchema, "New team") },
  responses: { 201: json(z.object({ team: teamSchema }), "Created") },
});

export const getTeamRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}",
  tags: ["teams"],
  request: { params: teamIdParam },
  responses: { 200: json(z.object({ team: teamSchema }), "Team") },
});

export const updateTeamRoute = createRoute({
  method: "patch",
  path: "/api/teams/{teamId}",
  tags: ["teams"],
  request: { params: teamIdParam, body: json(updateTeamSchema, "Changes") },
  responses: { 200: json(z.object({ team: teamSchema }), "Updated") },
});

export const deleteTeamRoute = createRoute({
  method: "delete",
  path: "/api/teams/{teamId}",
  tags: ["teams"],
  middleware: [requirePlatformAdmin()] as const,
  request: { params: teamIdParam },
  responses: { 204: { description: "Deleted" } },
});

export const listMembersRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/members",
  tags: ["teams"],
  request: { params: teamIdParam },
  responses: { 200: membersBody },
});

export const addMemberRoute = createRoute({
  method: "post",
  path: "/api/teams/{teamId}/members",
  tags: ["teams"],
  request: { params: teamIdParam, body: json(addMemberSchema, "User and role") },
  responses: { 201: membersBody },
});

export const changeMemberRoleRoute = createRoute({
  method: "patch",
  path: "/api/teams/{teamId}/members/{userId}",
  tags: ["teams"],
  request: { params: memberParam, body: json(changeRoleSchema, "New role") },
  responses: { 200: membersBody },
});

export const removeMemberRoute = createRoute({
  method: "delete",
  path: "/api/teams/{teamId}/members/{userId}",
  tags: ["teams"],
  request: { params: memberParam },
  responses: { 204: { description: "Removed" } },
});

export const teamRouter = createRouter()
  .openapi(listTeamsRoute, teamController.list)
  .openapi(createTeamRoute, teamController.create)
  .openapi(getTeamRoute, teamController.get)
  .openapi(updateTeamRoute, teamController.update)
  .openapi(deleteTeamRoute, teamController.remove)
  .openapi(listMembersRoute, teamController.listMembers)
  .openapi(addMemberRoute, teamController.addMember)
  .openapi(changeMemberRoleRoute, teamController.changeMemberRole)
  .openapi(removeMemberRoute, teamController.removeMember);
