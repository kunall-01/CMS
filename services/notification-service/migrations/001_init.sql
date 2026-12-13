-- notification-service owns the `notify` schema.

-- Every email we try to send. `idempotency_key` guarantees one email per event,
-- even when pg-boss retries a job or a job is queued twice.
CREATE TABLE IF NOT EXISTS email_log (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key     text NOT NULL UNIQUE,
  template            text NOT NULL CHECK (template IN ('invite', 'task_assigned', 'daily_digest')),
  to_email            text NOT NULL,
  user_id             text,
  subject             text NOT NULL,
  status              text NOT NULL CHECK (status IN ('sending', 'sent', 'failed')),
  attempts            int NOT NULL DEFAULT 1,
  provider_message_id text,
  error               text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  sent_at             timestamptz
);
CREATE INDEX IF NOT EXISTS email_log_created_idx ON email_log (created_at DESC);

CREATE TABLE IF NOT EXISTS preferences (
  user_id      text PRIMARY KEY,
  task_emails  boolean NOT NULL DEFAULT true,
  daily_digest boolean NOT NULL DEFAULT true,
  updated_at   timestamptz NOT NULL DEFAULT now()
);
