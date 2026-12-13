import { logger } from "@standup/shared";
import { env } from "../config/env.js";
import type { Mailer } from "./mailer.js";
import { createResendMailer } from "./resend.mailer.js";
import { createSmtpMailer } from "./smtp.mailer.js";

function pickMailer(): Mailer {
  if (env.RESEND_API_KEY) {
    logger.info("mailer: Resend");
    return createResendMailer({ apiKey: env.RESEND_API_KEY, from: env.MAIL_FROM });
  }
  logger.info({ host: env.SMTP_HOST, port: env.SMTP_PORT }, "mailer: SMTP (Mailpit)");
  return createSmtpMailer({ host: env.SMTP_HOST, port: env.SMTP_PORT, from: env.MAIL_FROM });
}

export const mailer = pickMailer();
export type { Mailer, OutgoingEmail } from "./mailer.js";
