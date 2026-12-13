import { z } from "zod";

export const NO_TEAM = "none";

export const inviteFormSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  platformRole: z.enum(["admin", "user"]),
  teamId: z.string(), // NO_TEAM = don't add to a team
  teamRole: z.enum(["admin", "scrum_master", "member", "viewer"]),
});
export type InviteFormValues = z.infer<typeof inviteFormSchema>;
