import { z } from "zod";

export const teamFormSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(80),
  description: z.string().trim().max(500),
});
export type TeamFormValues = z.infer<typeof teamFormSchema>;
