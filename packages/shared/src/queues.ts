/**
 * pg-boss queue names and job payloads shared by producers (auth, scrum)
 * and the consumer (notification-service). This file is the event contract.
 */
export const QUEUES = {
  inviteEmail: "email-invite",
  taskAssignedEmail: "email-task-assigned",
  dailyDigest: "email-daily-digest",
} as const;

export type InviteEmailJob = {
  inviteId: string;
  email: string;
  token: string;
  invitedByName: string;
};

export type TaskAssignedEmailJob = {
  taskId: string;
  teamName: string;
  title: string;
  assigneeId: string;
  assignedByName: string;
  dueDate: string | null;
};

export type DailyDigestJob = {
  /** yyyy-mm-dd; one digest per user per date (idempotency key). */
  date?: string;
};
