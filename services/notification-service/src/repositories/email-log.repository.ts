import type { Pool } from "@standup/shared";
import { pool } from "../config/db.js";

export type EmailTemplate = "invite" | "task_assigned" | "daily_digest";

export type EmailLogEntry = {
  id: string;
  idempotencyKey: string;
  template: EmailTemplate;
  toEmail: string;
  subject: string;
  status: "sending" | "sent" | "failed";
  attempts: number;
  error: string | null;
  createdAt: string;
  sentAt: string | null;
};

/** What the email service needs from storage (lets tests use an in-memory fake). */
export interface EmailLogStore {
  /**
   * Try to claim the right to send this email.
   * Returns the log id when we may send now, or null when it was already sent
   * (or another worker is sending it right now).
   */
  claim(input: {
    key: string;
    template: EmailTemplate;
    to: string;
    userId: string | null;
    subject: string;
  }): Promise<string | null>;
  markSent(id: string, providerMessageId: string | null): Promise<void>;
  markFailed(id: string, error: string): Promise<void>;
}

/** The only place with SQL for the email log. */
export function createEmailLogRepository(db: Pool = pool) {
  return {
    async claim(input) {
      // New key -> insert. Failed before (or stuck "sending" > 10 min) -> retry.
      // Already sent / currently sending -> no row returned -> skip.
      const { rows } = await db.query<{ id: string }>(
        `INSERT INTO email_log (idempotency_key, template, to_email, user_id, subject, status)
         VALUES ($1, $2, $3, $4, $5, 'sending')
         ON CONFLICT (idempotency_key) DO UPDATE
           SET status = 'sending', attempts = email_log.attempts + 1,
               error = NULL, updated_at = now()
           WHERE email_log.status = 'failed'
              OR (email_log.status = 'sending' AND email_log.updated_at < now() - interval '10 minutes')
         RETURNING id`,
        [input.key, input.template, input.to, input.userId, input.subject],
      );
      return rows[0]?.id ?? null;
    },

    async markSent(id, providerMessageId) {
      await db.query(
        `UPDATE email_log SET status = 'sent', provider_message_id = $2, sent_at = now(), updated_at = now()
         WHERE id = $1`,
        [id, providerMessageId],
      );
    },

    async markFailed(id, error) {
      await db.query(
        `UPDATE email_log SET status = 'failed', error = left($2, 1000), updated_at = now() WHERE id = $1`,
        [id, error],
      );
    },

    async listRecent(limit: number): Promise<EmailLogEntry[]> {
      const { rows } = await db.query<EmailLogEntry>(
        `SELECT id, idempotency_key AS "idempotencyKey", template, to_email AS "toEmail", subject,
                status, attempts, error, created_at AS "createdAt", sent_at AS "sentAt"
         FROM email_log ORDER BY created_at DESC LIMIT $1`,
        [limit],
      );
      return rows;
    },
  } satisfies EmailLogStore & Record<string, unknown>;
}

export const emailLogRepository = createEmailLogRepository();
