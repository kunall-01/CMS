import { z } from "zod";

export const standupSchema = z.object({
  yesterday: z.string().trim().max(2000),
  today: z.string().trim().min(1, "Say what you'll work on today").max(2000),
  blockers: z.string().trim().max(2000),
});
export type StandupValues = z.infer<typeof standupSchema>;
