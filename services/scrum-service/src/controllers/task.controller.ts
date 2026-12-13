import type { RouteConfig, RouteHandler } from "@hono/zod-openapi";
import { getCaller, type AppEnv } from "@standup/shared";
import { taskService } from "../services/task.service.js";
import type {
  changeStatusRoute,
  createTaskRoute,
  deleteTaskRoute,
  getTaskRoute,
  listTeamTasksRoute,
  myTasksRoute,
  updateTaskRoute,
} from "../routes/task.routes.js";

type H<R extends RouteConfig> = RouteHandler<R, AppEnv>;

export const taskController = {
  mine: (async (c) => {
    return c.json({ tasks: await taskService.myTasks(getCaller(c)) }, 200);
  }) satisfies H<typeof myTasksRoute>,

  listByTeam: (async (c) => {
    const tasks = await taskService.listByTeam(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("query"),
    );
    return c.json({ tasks }, 200);
  }) satisfies H<typeof listTeamTasksRoute>,

  create: (async (c) => {
    const task = await taskService.create(
      getCaller(c),
      c.req.valid("param").teamId,
      c.req.valid("json"),
    );
    return c.json({ task }, 201);
  }) satisfies H<typeof createTaskRoute>,

  get: (async (c) => {
    const task = await taskService.get(getCaller(c), c.req.valid("param").taskId);
    return c.json({ task }, 200);
  }) satisfies H<typeof getTaskRoute>,

  update: (async (c) => {
    const task = await taskService.update(
      getCaller(c),
      c.req.valid("param").taskId,
      c.req.valid("json"),
    );
    return c.json({ task }, 200);
  }) satisfies H<typeof updateTaskRoute>,

  changeStatus: (async (c) => {
    const task = await taskService.changeStatus(
      getCaller(c),
      c.req.valid("param").taskId,
      c.req.valid("json"),
    );
    return c.json({ task }, 200);
  }) satisfies H<typeof changeStatusRoute>,

  remove: (async (c) => {
    await taskService.remove(getCaller(c), c.req.valid("param").taskId);
    return c.body(null, 204);
  }) satisfies H<typeof deleteTaskRoute>,
};
