-- Invites: StandUp is invite-only. Better Auth's own tables (user, session,
-- account, verification) are created by `getMigrations` in scripts/migrate.ts.

CREATE TABLE IF NOT EXISTS invites (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email           text NOT NULL,
  -- we store only a SHA-256 hash of the token; the raw token is only in the email link
  token_hash      text NOT NULL UNIQUE,
  platform_role   text NOT NULL DEFAULT 'user' CHECK (platform_role IN ('admin', 'user')),
  -- optional: join this team (owned by scrum-service) when the invite is accepted
  team_id         uuid,
  team_role       text CHECK (team_role IN ('admin', 'scrum_master', 'member', 'viewer')),
  invited_by      text,
  invited_by_name text NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz NOT NULL,
  accepted_at     timestamptz,
  revoked_at      timestamptz,
  CHECK ((team_id IS NULL) = (team_role IS NULL))
);

-- at most one open invite per email
CREATE UNIQUE INDEX IF NOT EXISTS invites_one_pending_per_email
  ON invites (lower(email))
  WHERE accepted_at IS NULL AND revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS invites_created_at_idx ON invites (created_at DESC);
