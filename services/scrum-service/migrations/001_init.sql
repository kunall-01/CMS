-- scrum-service owns the `scrum` schema. User ids come from auth-service
-- (text ids, no cross-schema foreign keys on purpose).

CREATE TABLE IF NOT EXISTS teams (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  description text NOT NULL DEFAULT '',
  created_by  text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS teams_name_unique ON teams (lower(name));

-- role is set PER TEAM
CREATE TABLE IF NOT EXISTS team_members (
  team_id      uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id      text NOT NULL,
  display_name text NOT NULL,
  role         text NOT NULL CHECK (role IN ('admin', 'scrum_master', 'member', 'viewer')),
  joined_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX IF NOT EXISTS team_members_user_idx ON team_members (user_id);

CREATE TABLE IF NOT EXISTS meetings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id      uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  meeting_date date NOT NULL,
  status       text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended')),
  started_at   timestamptz,
  ended_at     timestamptz,
  started_by   text,
  UNIQUE (team_id, meeting_date)
);

CREATE TABLE IF NOT EXISTS standup_updates (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id     uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  meeting_id  uuid REFERENCES meetings(id) ON DELETE SET NULL,
  user_id     text NOT NULL,
  update_date date NOT NULL,
  yesterday   text NOT NULL DEFAULT '',
  today       text NOT NULL,
  blockers    text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (team_id, user_id, update_date)
);
CREATE INDEX IF NOT EXISTS standup_updates_team_date_idx ON standup_updates (team_id, update_date);

CREATE TABLE IF NOT EXISTS tasks (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id        uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  meeting_id     uuid REFERENCES meetings(id) ON DELETE SET NULL,
  title          text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  description    text NOT NULL DEFAULT '',
  status         text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'blocked', 'done')),
  priority       text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  blocked_reason text,
  assignee_id    text,
  created_by     text NOT NULL,
  due_date       date,
  completed_at   timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  -- a blocked task must say why
  CHECK (status <> 'blocked' OR blocked_reason IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS tasks_team_status_idx ON tasks (team_id, status);
CREATE INDEX IF NOT EXISTS tasks_assignee_idx ON tasks (assignee_id) WHERE assignee_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS activity_log (
  id          bigserial PRIMARY KEY,
  team_id     uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  actor_id    text NOT NULL,
  actor_name  text NOT NULL DEFAULT '',
  action      text NOT NULL,
  entity_type text NOT NULL,
  entity_id   text,
  details     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activity_log_team_created_idx ON activity_log (team_id, created_at DESC);
