import { z } from "zod";
import { taskSchema, type TaskInput, type TaskStatus } from "@/data/models/task/task.model";
import { request, requestVoid } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

const taskResponse = z.object({ task: taskSchema });

export const taskRepository = {
  async listByTeam(teamId: string) {
    return (await request(ENDPOINTS.teamTasks(teamId), z.object({ tasks: z.array(taskSchema) })))
      .tasks;
  },

  async create(teamId: string, input: TaskInput) {
    const body = {
      title: input.title,
      description: input.description,
      priority: input.priority,
      ...(input.assigneeId ? { assigneeId: input.assigneeId } : {}),
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    };
    return (await request(ENDPOINTS.teamTasks(teamId), taskResponse, { method: "POST", body }))
      .task;
  },

  async update(taskId: string, input: Partial<TaskInput>) {
    return (await request(ENDPOINTS.task(taskId), taskResponse, { method: "PATCH", body: input }))
      .task;
  },

  async changeStatus(taskId: string, status: TaskStatus, blockedReason?: string) {
    return (
      await request(ENDPOINTS.taskStatus(taskId), taskResponse, {
        method: "PATCH",
        body: { status, ...(blockedReason ? { blockedReason } : {}) },
      })
    ).task;
  },

  remove(taskId: string) {
    return requestVoid(ENDPOINTS.task(taskId), { method: "DELETE" });
  },
};
