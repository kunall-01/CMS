# StandUp

A scrum stand-up and task manager. Teams run their daily stand-up in the **CMS** (React),
members check and move their tasks and post updates from the **mobile app** (Flutter),
and everything goes through one **API gateway** in front of three small Hono services.

## Run it

You need Docker (with Compose) and nothing else.

```bash
cp .env.example .env
docker compose up --build
```

The first start builds the images, runs the database migrations and loads demo data.
When all containers are healthy:

| What | URL |
|---|---|
| CMS | http://localhost:5173 |
| API gateway | http://localhost:4000 |
| Mailpit (every email lands here) | http://localhost:8025 |
| OpenAPI specs | http://localhost:4000/docs/auth.json, `/docs/scrum.json`, `/docs/notification.json` |

### Demo accounts

All passwords are `Password123!`.

| Email | Name | Role |
|---|---|---|
| admin@standup.dev | Asha Admin | Platform admin (admin in every team, manages people and invites) |
| sm@standup.dev | Sam Rivera | Scrum master of Phoenix |
| dev1@standup.dev | Dev Patel | Member of Phoenix |
| dev2@standup.dev | Mira Shah | Member of Phoenix and Atlas |
| viewer@standup.dev | Vik Kumar | Viewer in Phoenix (read-only) |

Two teams are seeded: **Phoenix** (everyone) and **Atlas** (admin and Mira only), so you can
see that Dev gets a 404 for an Atlas task.

### Things to try

1. Sign in as `sm@standup.dev`, open **Meeting room** and press **Start stand-up**. Step through
   the speakers around the 15-minute dial.
2. On the **Task board**, drag a card. Columns it can't move to fade out (To do can't jump to Done).
   Assign a task to Dev, then open Mailpit to see the "New task" email.
3. Sign in as `admin@standup.dev`, go to **People** and invite a new email address to Phoenix.
   Open the invite link from Mailpit and create the account.
4. As admin, **Email settings → Send today's digest now** twice: each person still gets one digest.

## Architecture

```
  CMS (React)        Mobile (Flutter)
        \                 /
         cookie        Bearer token
          \              /
        ┌──────────────────┐
        │   API gateway    │  :4000, the only public service
        │   (Hono)         │  CORS, rate limit, session check, request id
        └──────────────────┘
           │       │       │      x-internal-key + trusted x-user-* headers
   ┌───────┘       │       └────────┐
┌──────────┐ ┌──────────┐ ┌──────────────┐
│  auth    │ │  scrum   │ │ notification │
│ service  │ │ service  │ │   service    │
│ Better   │ │ teams,   │ │ pg-boss      │
│ Auth,    │ │ tasks,   │ │ workers,     │
│ invites  │ │ meetings │ │ React Email  │
└──────────┘ └──────────┘ └──────────────┘
      │            │              │
      └────────────┼──────────────┘
          PostgreSQL: one schema per service
          (auth, scrum, notify) + pgboss queue
```

- **Gateway** (`services/api-gateway`). It checks each path against a route table:
  public paths are sign-in and invite lookup, everything else needs a session, and
  `/internal/*` is always 404. It asks auth-service who the caller is, strips any `x-user-*`
  headers the client sent, adds the trusted ones plus the internal key, and forwards the request.
- **auth-service** (`services/auth-service`). Better Auth (email + password, Google) on the
  `auth` schema. Sign-up is invite-only: a Better Auth hook rejects any email without an open invite.
- **scrum-service** (`services/scrum-service`). Teams, members with a role per team, tasks,
  daily meetings, stand-up updates, activity log and reports.
- **notification-service** (`services/notification-service`). pg-boss workers that render
  React Email templates and send them through SMTP (Mailpit locally) or Resend.
  Covers invite, new task and the daily digest (cron).
- Services never call each other's tables. Each one connects with its own `search_path`,
  and they talk over `/internal/*` HTTP with the internal key.

### Layers

| Part | Layering |
|---|---|
| Services | `routes → controllers → services → repositories` (SQL lives only in repositories, raw `pg`) |
| CMS | `page → hook → repository → http client` |
| Mobile | `screen → controller → repository → service` |

### Roles and permissions

Checked on the server, in `services/scrum-service/src/domain/permissions.ts`. Anything not
listed is denied.

| Action | admin | scrum master | member | viewer |
|---|:-:|:-:|:-:|:-:|
| See the team, its board and reports | ✓ | ✓ | ✓ | ✓ |
| Add or remove members, change roles | ✓ | | | |
| Create, edit, delete and assign tasks | ✓ | ✓ | | |
| Move any task | ✓ | ✓ | | |
| Move own tasks | ✓ | ✓ | ✓ | |
| Start and end the stand-up | ✓ | ✓ | | |
| Post a stand-up update | ✓ | ✓ | ✓ | |

- Someone outside the team gets **404** for the team or any of its tasks, not 403, so they
  can't tell it exists.
- Platform admins act as admin in every team. Only they can invite people and change platform roles.
- Task status moves: `todo → in_progress | blocked`, `in_progress → todo | blocked | done`,
  `blocked → todo | in_progress`, `done → in_progress`. Blocked needs a reason. Each task in
  the API carries `allowedStatuses`, so the CMS and the app only offer valid moves.

### Email delivery

Jobs are queued with pg-boss inside the same database transaction as the change that caused
them (for example, creating a task), so no email is queued for a change that rolled back.
Each email has an idempotency key (`invite:<id>`, `task-assigned:<task>:<user>`,
`digest:<user>:<date>`) with a unique index in `notify.email_log`. A retried or repeated job
never sends the same email twice.

## Tech stack

| Area | Choice |
|---|---|
| Runtime | Node 24, TypeScript (strict) |
| API | Hono 4.13, `@hono/zod-openapi` (Zod validation + OpenAPI) |
| Database | PostgreSQL 17, raw `pg`, plain SQL migrations (no ORM) |
| Auth | Better Auth 1.x (email + password, Google, bearer plugin for mobile) |
| Jobs / email | pg-boss 12, React Email 6, nodemailer (Mailpit) or Resend |
| Tests | Vitest |
| CMS | React 19, Vite, Tailwind CSS 4, shadcn/ui (Radix), Redux Toolkit, TanStack Query, React Hook Form, Recharts |
| Mobile | Flutter, GetX, dio, google_sign_in, flutter_secure_storage |
| Local infra | Docker Compose, Mailpit |

## Repository layout

```
apps/
  cms/                    React CMS (see apps/cms/src: app, features, data, components, lib)
  mobile/                 Flutter app (see apps/mobile/README.md)
packages/
  shared/                 errors, logger, env loader, db pool, migrations, middleware, queues
services/
  api-gateway/
  auth-service/           migrations/, src/{config,routes,controllers,services,repositories,schemas}
  scrum-service/          + src/domain (permissions, task status rules)
  notification-service/   + src/{emails,mailer,workers}
docker-compose.yml
.env.example
```

## Development without Docker for the services

```bash
npm install
npm run typecheck      # every workspace
npm test               # unit tests: roles, task status rules, email idempotency, gateway
npm run dev:cms        # CMS on :5173 against the gateway on :4000
```

To run the services on your machine, start Postgres and Mailpit (for example with
`docker compose up postgres mailpit`), then publish the Postgres port and set `DATABASE_URL`
in your shell. After that, run `npm run migrate`, `npm run seed`, and
`npm start -w services/<name>` for each service.

> On Windows, run the tests from a terminal whose path starts with `C:\`. A lowercase `c:\`
> working directory (as some editors start shells with) makes Vitest load itself twice and
> every suite fails with `Cannot read properties of undefined (reading 'config')`.

## Mobile app

See [apps/mobile/README.md](apps/mobile/README.md). In short:

```bash
cd apps/mobile
flutter create . --platforms=android,ios --project-name standup_mobile
cp .env.example .env
flutter pub get && flutter run
```

## Google sign-in (optional)

1. In Google Cloud Console create an OAuth client of type **Web application**.
2. Add the authorized redirect URI `http://localhost:4000/api/auth/callback/google`.
3. Put the client id and secret in `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`,
   then run `docker compose up -d --build auth-service`.
4. The CMS shows the Google button once the backend has a client id. Google sign-in still
   only works for invited emails.

## Configuration

Everything is in `.env` (template: `.env.example`) and validated with Zod when each service
starts. A missing or too-short secret stops the service with a clear message. `.env` is
git-ignored. Change every `change-me` value anywhere other than your own laptop.

## Choices and deviations

- **Redux Toolkit and TanStack Query.** The brief asks for Redux Toolkit. It holds client state
  (the session user and the selected team), and TanStack Query handles server data, caching
  and optimistic task moves.
- **No translations in the CMS.** The folder guide suggests i18n. The CMS ships English only
  to keep the scope small. The Flutter app keeps its strings in `utils/localization` as its
  guide asks.
- **Better Auth's own rate limiter is off.** Behind the gateway every request reaches
  auth-service from the same address, so the gateway rate-limits `/api/auth/*` per client IP instead.
- **Services run TypeScript through `tsx`,** also in Docker, so there is no separate build step.
- **The mobile platform folders (`android/`, `ios/`) are not committed.** `flutter create .`
  generates them.
