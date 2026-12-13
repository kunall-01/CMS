import { z } from "zod";

export const platformRoleSchema = z.enum(["admin", "user"]);

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
  role: platformRoleSchema,
  createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;
export type PlatformRole = z.infer<typeof platformRoleSchema>;

export const authConfigSchema = z.object({ google: z.boolean() });
export const socialRedirectSchema = z.object({ url: z.string().url(), redirect: z.boolean() });
