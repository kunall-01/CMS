import { z } from "zod";
import { userSchema, type PlatformRole } from "@/data/models/auth/user.model";
import { inviteLookupSchema, inviteSchema } from "@/data/models/people/invite.model";
import type { TeamRole } from "@/data/models/team/team.model";
import { request, requestVoid } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

export const peopleRepository = {
  async list() {
    return (await request(ENDPOINTS.people, z.object({ people: z.array(userSchema) }))).people;
  },

  async setPlatformRole(userId: string, role: PlatformRole) {
    return (
      await request(ENDPOINTS.personRole(userId), z.object({ user: userSchema }), {
        method: "PATCH",
        body: { role },
      })
    ).user;
  },
};

export const inviteRepository = {
  async list() {
    return (await request(ENDPOINTS.invites, z.object({ invites: z.array(inviteSchema) }))).invites;
  },

  async create(input: {
    email: string;
    platformRole: PlatformRole;
    teamId?: string;
    teamRole?: TeamRole;
  }) {
    return (
      await request(ENDPOINTS.invites, z.object({ invite: inviteSchema }), {
        method: "POST",
        body: input,
      })
    ).invite;
  },

  revoke(id: string) {
    return requestVoid(ENDPOINTS.invite(id), { method: "DELETE" });
  },

  lookup(token: string) {
    return request(ENDPOINTS.inviteLookup(token), inviteLookupSchema);
  },
};
