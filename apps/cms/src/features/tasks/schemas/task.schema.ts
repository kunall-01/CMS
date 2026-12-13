import { z } from "zod";

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, "Give the task a title").max(200),
  description: z.string().trim().max(5000),
  priority: z.enum(["low", "medium", "high"]),
  assigneeId: z.string(), // "" = unassigned
  dueDate: z.string(), // "" = no due date
});
export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const UNASSIGNED = "unassigned";
