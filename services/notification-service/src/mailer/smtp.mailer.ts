import nodemailer from "nodemailer";
import type { Mailer } from "./mailer.js";

/** Local development: sends to Mailpit (open http://localhost:8025 to read the mail). */
export function createSmtpMailer(opts: { host: string; port: number; from: string }): Mailer {
  const transport = nodemailer.createTransport({
    host: opts.host,
    port: opts.port,
    secure: false,
  });
  return {
    async send(email) {
      const info = await transport.sendMail({ from: opts.from, ...email });
      return { id: info.messageId ?? null };
    },
  };
}
