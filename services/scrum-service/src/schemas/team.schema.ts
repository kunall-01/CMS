import { z } from "@hono/zod-openapi";
import { teamRoleSchema } from "./common.schema.js";

export const teamSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    createdAt: z.any(),
    memberCount: z.number(),
    openTaskCount: z.number(),
    myRole: teamRoleSchema.nullable(),
  })
  .openapi("Team");

export const memberSchema = z
  .object({
    userId: z.string(),
    displayName: z.string(),
    role: teamRoleSchema,
    joinedAt: z.any(),
  })
  .openapi("Member");

export const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).default(""),
});

export const updateTeamSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .refine((v) => v.name !== undefined || v.description !== undefined, "Nothing to update");

export const addMemberSchema = z.object({
  userId: z.string().min(1),
  role: teamRoleSchema.default("member"),
});

export const changeRoleSchema = z.object({ role: teamRoleSchema });

export const internalAddMemberSchema = z.object({
  teamId: z.string().uuid(),
  userId: z.string().min(1),
  role: teamRoleSchema,
  displayName: z.string().min(1).max(120),
});
