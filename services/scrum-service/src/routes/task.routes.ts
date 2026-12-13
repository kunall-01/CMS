import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "@standup/shared";
import { taskController } from "../controllers/task.controller.js";
import { errorSchema, json, taskIdParam, teamIdParam } from "../schemas/common.schema.js";
import {
  changeStatusSchema,
  createTaskSchema,
  listTasksQuery,
  taskSchema,
  updateTaskSchema,
} from "../schemas/task.schema.js";

const taskBody = json(z.object({ task: taskSchema }), "Task");
const notFound = json(errorSchema, "Task not found (or belongs to another team)");

export const listTeamTasksRoute = createRoute({
  method: "get",
  path: "/api/teams/{teamId}/tasks",
  tags: ["tasks"],
  request: { params: teamIdParam, query: listTasksQuery },
  responses: { 200: json(z.object({ tasks: z.array(taskSchema) }), "Team task board") },
});

export const createTaskRoute = createRoute({
  method: "post",
  path: "/api/teams/{teamId}/tasks",
  tags: ["tasks"],
  request: { params: teamIdParam, body: json(createTaskSchema, "New task") },
  responses: { 201: taskBody },
});

export const myTasksRoute = createRoute({
  method: "get",
  path: "/api/me/tasks",
  tags: ["tasks"],
  responses: {
    200: json(z.object({ tasks: z.array(taskSchema) }), "My open tasks + done today"),
  },
});

export const getTaskRoute = createRoute({
  method: "get",
  path: "/api/tasks/{taskId}",
  tags: ["tasks"],
  request: { params: taskIdParam },
  responses: { 200: taskBody, 404: notFound },
});

export const updateTaskRoute = createRoute({
  method: "patch",
  path: "/api/tasks/{taskId}",
  tags: ["tasks"],
  request: { params: taskIdParam, body: json(updateTaskSchema, "Changes") },
  responses: { 200: taskBody, 404: notFound },
});

export const changeStatusRoute = createRoute({
  method: "patch",
  path: "/api/tasks/{taskId}/status",
  tags: ["tasks"],
  request: { params: taskIdParam, body: json(changeStatusSchema, "New status") },
  responses: { 200: taskBody, 404: notFound },
});

export const deleteTaskRoute = createRoute({
  method: "delete",
  path: "/api/tasks/{taskId}",
  tags: ["tasks"],
  request: { params: taskIdParam },
  responses: { 204: { description: "Deleted" }, 404: notFound },
});

export const taskRouter = createRouter()
  .openapi(myTasksRoute, taskController.mine)
  .openapi(listTeamTasksRoute, taskController.listByTeam)
  .openapi(createTaskRoute, taskController.create)
  .openapi(getTaskRoute, taskController.get)
  .openapi(updateTaskRoute, taskController.update)
  .openapi(changeStatusRoute, taskController.changeStatus)
  .openapi(deleteTaskRoute, taskController.remove);
