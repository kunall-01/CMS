import type { Mailer } from "../mailer/mailer.js";
import type { EmailLogStore, EmailTemplate } from "../repositories/email-log.repository.js";

export type SendOnceInput = {
  /** Same key = same email. e.g. "task-assigned:<taskId>:<userId>" */
  key: string;
  template: EmailTemplate;
  to: string;
  userId: string | null;
  subject: string;
  html: string;
  text: string;
};

/**
 * Idempotent email sending:
 * 1. claim the key in the email log (unique index) - skip if already sent
 * 2. send
 * 3. mark sent, or mark failed and rethrow so pg-boss retries the job
 */
export function createEmailService(deps: { log: EmailLogStore; mailer: Mailer }) {
  return {
    async sendOnce(input: SendOnceInput): Promise<"sent" | "skipped"> {
      const logId = await deps.log.claim({
        key: input.key,
        template: input.template,
        to: input.to,
        userId: input.userId,
        subject: input.subject,
      });
      if (!logId) return "skipped";

      try {
        const result = await deps.mailer.send({
          to: input.to,
          subject: input.subject,
          html: input.html,
          text: input.text,
        });
        await deps.log.markSent(logId, result.id);
        return "sent";
      } catch (err) {
        await deps.log.markFailed(logId, err instanceof Error ? err.message : String(err));
        throw err;
      }
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
