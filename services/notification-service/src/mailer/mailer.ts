export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

/** Anything that can deliver an email: Mailpit (SMTP) locally, Resend live, a fake in tests. */
export interface Mailer {
  send(email: OutgoingEmail): Promise<{ id: string | null }>;
}
