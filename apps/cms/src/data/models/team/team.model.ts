import { z } from "zod";

export const teamRoleSchema = z.enum(["admin", "scrum_master", "member", "viewer"]);
export type TeamRole = z.infer<typeof teamRoleSchema>;

export const teamSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  createdAt: z.string(),
  memberCount: z.number(),
  openTaskCount: z.number(),
  myRole: teamRoleSchema.nullable(),
});
export type Team = z.infer<typeof teamSchema>;

export const memberSchema = z.object({
  userId: z.string(),
  displayName: z.string(),
  role: teamRoleSchema,
  joinedAt: z.string(),
});
export type Member = z.infer<typeof memberSchema>;
