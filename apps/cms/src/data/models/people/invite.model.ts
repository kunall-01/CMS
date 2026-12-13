import { z } from "zod";
import { platformRoleSchema } from "../auth/user.model";
import { teamRoleSchema } from "../team/team.model";

export const inviteSchema = z.object({
  id: z.string(),
  email: z.string(),
  platformRole: platformRoleSchema,
  teamId: z.string().nullable(),
  teamRole: teamRoleSchema.nullable(),
  invitedByName: z.string(),
  status: z.enum(["pending", "accepted", "revoked", "expired"]),
  createdAt: z.string(),
  expiresAt: z.string(),
});
export type Invite = z.infer<typeof inviteSchema>;

export const inviteLookupSchema = z.object({ email: z.string(), invitedByName: z.string() });
export type InviteLookup = z.infer<typeof inviteLookupSchema>;
