import { createElement } from "react";
import { render } from "react-email";
import {
  logger,
  type DailyDigestJob,
  type InviteEmailJob,
  type TaskAssignedEmailJob,
} from "@standup/shared";
import { env } from "../config/env.js";
import { authClient } from "../clients/auth.client.js";
import { scrumClient } from "../clients/scrum.client.js";
import { DailyDigestEmail } from "../emails/daily-digest-email.js";
import { InviteEmail } from "../emails/invite-email.js";
import { TaskAssignedEmail } from "../emails/task-assigned-email.js";
import { mailer } from "../mailer/index.js";
import { emailLogRepository } from "../repositories/email-log.repository.js";
import { preferenceRepository } from "../repositories/preference.repository.js";
import { createEmailService } from "./email.service.js";

const emails = createEmailService({ log: emailLogRepository, mailer });

async function toHtmlAndText(element: React.ReactElement) {
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  return { html, text };
}

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: env.APP_TIMEZONE }).format(new Date());
}

/** One handler per queue. Throwing makes pg-boss retry the job. */
export const notificationService = {
  async sendInvite(job: InviteEmailJob) {
    const acceptUrl = `${env.CMS_URL}/accept-invite?token=${encodeURIComponent(job.token)}`;
    const content = await toHtmlAndText(
      createElement(InviteEmail, { invitedByName: job.invitedByName, acceptUrl }),
    );
    const result = await emails.sendOnce({
      key: `invite:${job.inviteId}`,
      template: "invite",
      to: job.email,
      userId: null,
      subject: `${job.invitedByName} invited you to StandUp`,
      ...content,
    });
    logger.info({ inviteId: job.inviteId, result }, "invite email");
  },

  async sendTaskAssigned(job: TaskAssignedEmailJob) {
    const prefs = await preferenceRepository.get(job.assigneeId);
    if (!prefs.taskEmails) return;

    const [user] = await authClient.getUsers([job.assigneeId]);
    if (!user) {
      logger.warn({ userId: job.assigneeId }, "assignee not found, skipping email");
      return;
    }
    const content = await toHtmlAndText(
      createElement(TaskAssignedEmail, {
        recipientName: user.name,
        assignedByName: job.assignedByName,
        teamName: job.teamName,
        title: job.title,
        dueDate: job.dueDate,
        boardUrl: `${env.CMS_URL}/tasks`,
      }),
    );
    const result = await emails.sendOnce({
      key: `task-assigned:${job.taskId}:${job.assigneeId}`,
      template: "task_assigned",
      to: user.email,
      userId: user.id,
      subject: `New task: ${job.title}`,
      ...content,
    });
    logger.info({ taskId: job.taskId, result }, "task assigned email");
  },

  /** One digest per user per day, even if the job runs twice. */
  async sendDailyDigest(job: DailyDigestJob = {}) {
    const date = job.date ?? today();
    const digest = await scrumClient.getDigest();
    if (digest.length === 0) return { sent: 0, skipped: 0 };

    const userIds = digest.map((d) => d.userId);
    const [users, prefs] = await Promise.all([
      authClient.getUsers(userIds),
      preferenceRepository.getMany(userIds),
    ]);
    const byId = new Map(users.map((u) => [u.id, u]));

    let sent = 0;
    let skipped = 0;
    for (const entry of digest) {
      const user = byId.get(entry.userId);
      if (!user || prefs.get(entry.userId)?.dailyDigest === false) {
        skipped++;
        continue;
      }
      const content = await toHtmlAndText(
        createElement(DailyDigestEmail, {
          recipientName: user.name.split(" ")[0] ?? user.name,
          date,
          tasks: entry.tasks,
          appUrl: env.CMS_URL,
        }),
      );
      const result = await emails.sendOnce({
        key: `digest:${user.id}:${date}`,
        template: "daily_digest",
        to: user.email,
        userId: user.id,
        subject: `Your StandUp digest for ${date}`,
        ...content,
      });
      if (result === "sent") sent++;
      else skipped++;
    }
    logger.info({ date, sent, skipped }, "daily digest");
    return { sent, skipped };
  },
};
