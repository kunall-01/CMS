import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { teamService } from "../services/team.service.js";
import type {
  addMemberRoute,
  changeMemberRoleRoute,
  createTeamRoute,
  deleteTeamRoute,
  getTeamRoute,
  listMembersRoute,
  listTeamsRoute,
  removeMemberRoute,
  updateTeamRoute,
} from "../routes/team.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

/** Controllers: read validated input -> call service -> send response. No SQL, no rules. */
export const teamController = {
  list: (async (c) => {
    return c.json({ teams: await teamService.list(getCaller(c)) }, 200);
  }) satisfies H<typeof listTeamsRoute>,

  create: (async (c) => {
    const team = await teamService.create(getCaller(c), c.req.valid("json"));
    return c.json({ team }, 201);
  }) satisfies H<typeof createTeamRoute>,

  get: (async (c) => {
    const team = await teamService.get(getCaller(c), c.req.valid("param").teamId);
    return c.json({ team }, 200);
  }) satisfies H<typeof getTeamRoute>,

  update: (async (c) => {
    const team = await teamService.update(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("json"),
    );
    return c.json({ team }, 200);
  }) satisfies H<typeof updateTeamRoute>,

  remove: (async (c) => {
    await teamService.remove(getCaller(c), c.req.valid("param").teamId);
    return c.body(null, 204);
  }) satisfies H<typeof deleteTeamRoute>,

  listMembers: (async (c) => {
    const members = await teamService.listMembers(getCaller(c), c.req.valid("param").teamId);
    return c.json({ members }, 200);
  }) satisfies H<typeof listMembersRoute>,

  addMember: (async (c) => {
    const members = await teamService.addMember(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("json"),
    );
    return c.json({ members }, 201);
  }) satisfies H<typeof addMemberRoute>,

  changeMemberRole: (async (c) => {
    const { teamId, userId } = c.req.valid("param");
    const members = await teamService.changeMemberRole(
      getCaller(c),
      teamId,
      userId,
      c.req.valid("json").role,
    );
    return c.json({ members }, 200);
  }) satisfies H<typeof changeMemberRoleRoute>,

  removeMember: (async (c) => {
    const { teamId, userId } = c.req.valid("param");
    await teamService.removeMember(getCaller(c), teamId, userId);
    return c.body(null, 204);
  }) satisfies H<typeof removeMemberRoute>,
};
