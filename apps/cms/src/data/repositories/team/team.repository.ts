import { z } from "zod";
import { memberSchema, teamSchema, type TeamRole } from "@/data/models/team/team.model";
import { request, requestVoid } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

const membersResponse = z.object({ members: z.array(memberSchema) });

export const teamRepository = {
  async list() {
    return (await request(ENDPOINTS.teams, z.object({ teams: z.array(teamSchema) }))).teams;
  },

  async get(teamId: string) {
    return (await request(ENDPOINTS.team(teamId), z.object({ team: teamSchema }))).team;
  },

  async create(input: { name: string; description: string }) {
    return (
      await request(ENDPOINTS.teams, z.object({ team: teamSchema }), { method: "POST", body: input })
    ).team;
  },

  async update(teamId: string, input: { name?: string; description?: string }) {
    return (
      await request(ENDPOINTS.team(teamId), z.object({ team: teamSchema }), {
        method: "PATCH",
        body: input,
      })
    ).team;
  },

  remove(teamId: string) {
    return requestVoid(ENDPOINTS.team(teamId), { method: "DELETE" });
  },

  async members(teamId: string) {
    return (await request(ENDPOINTS.members(teamId), membersResponse)).members;
  },

  async addMember(teamId: string, userId: string, role: TeamRole) {
    return (
      await request(ENDPOINTS.members(teamId), membersResponse, {
        method: "POST",
        body: { userId, role },
      })
    ).members;
  },

  async changeRole(teamId: string, userId: string, role: TeamRole) {
    return (
      await request(ENDPOINTS.member(teamId, userId), membersResponse, {
        method: "PATCH",
        body: { role },
      })
    ).members;
  },

  removeMember(teamId: string, userId: string) {
    return requestVoid(ENDPOINTS.member(teamId, userId), { method: "DELETE" });
  },
};
