import { z } from "@hono/zod-openapi";
import { TASK_STATUSES } from "../domain/task-status.js";
import { isoDateSchema } from "./common.schema.js";

export const taskStatusSchema = z.enum(TASK_STATUSES);
export const prioritySchema = z.enum(["low", "medium", "high"]);

export const taskSchema = z
  .object({
    id: z.string(),
    teamId: z.string(),
    teamName: z.string(),
    title: z.string(),
    description: z.string(),
    status: taskStatusSchema,
    priority: prioritySchema,
    blockedReason: z.string().nullable(),
    assigneeId: z.string().nullable(),
    assigneeName: z.string().nullable(),
    createdBy: z.string(),
    dueDate: z.string().nullable(),
    completedAt: z.any(),
    createdAt: z.any(),
    updatedAt: z.any(),
    allowedStatuses: z.array(taskStatusSchema).readonly(),
  })
  .openapi("Task");

export const createTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000).default(""),
    priority: prioritySchema.default("medium"),
    assigneeId: z.string().min(1).optional(),
    dueDate: isoDateSchema.optional(),
  })
  .openapi("CreateTask");
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    priority: prioritySchema.optional(),
    assigneeId: z.string().min(1).nullable().optional(),
    dueDate: isoDateSchema.nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update")
  .openapi("UpdateTask");
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const changeStatusSchema = z
  .object({
    status: taskStatusSchema,
    blockedReason: z.string().trim().max(500).optional(),
  })
  .openapi("ChangeTaskStatus");

export const listTasksQuery = z.object({
  status: taskStatusSchema.optional(),
  assigneeId: z.string().optional(),
});
