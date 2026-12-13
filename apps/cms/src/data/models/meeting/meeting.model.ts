import { z } from "zod";
import { taskSchema } from "../task/task.model";
import { memberSchema, teamRoleSchema } from "../team/team.model";

export const meetingSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  meetingDate: z.string(),
  status: z.enum(["scheduled", "live", "ended"]),
  startedAt: z.string().nullable(),
  endedAt: z.string().nullable(),
});
export type Meeting = z.infer<typeof meetingSchema>;

export const standupSchema = z.object({
  id: z.string(),
  teamId: z.string(),
  userId: z.string(),
  displayName: z.string(),
  updateDate: z.string(),
  yesterday: z.string(),
  today: z.string(),
  blockers: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type StandupUpdate = z.infer<typeof standupSchema>;

export const meetingRoomSchema = z.object({
  date: z.string(),
  myRole: teamRoleSchema,
  meeting: meetingSchema.nullable(),
  updates: z.array(standupSchema),
  members: z.array(memberSchema),
  tasks: z.array(taskSchema),
});
export type MeetingRoom = z.infer<typeof meetingRoomSchema>;

export type StandupInput = { yesterday: string; today: string; blockers: string };
