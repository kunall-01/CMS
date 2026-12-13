import { z } from "@hono/zod-openapi";

export const teamRoleSchema = z.enum(["admin", "scrum_master", "member", "viewer"]);
export const platformRoleSchema = z.enum(["admin", "user"]);

export const createInviteSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    platformRole: platformRoleSchema.default("user"),
    teamId: z.string().uuid().optional(),
    teamRole: teamRoleSchema.optional(),
  })
  .openapi("CreateInvite");

export type CreateInviteInput = z.infer<typeof createInviteSchema>;

export const inviteSchema = z
  .object({
    id: z.string(),
    email: z.string(),
    platformRole: platformRoleSchema,
    teamId: z.string().nullable(),
    teamRole: z.string().nullable(),
    invitedByName: z.string(),
    status: z.enum(["pending", "accepted", "revoked", "expired"]),
    createdAt: z.string(),
    expiresAt: z.string(),
  })
  .openapi("Invite");

export const idParamSchema = z.object({ id: z.string().min(1) });

export const lookupQuerySchema = z.object({ token: z.string().min(10).max(200) });
