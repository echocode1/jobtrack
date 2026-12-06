# JobTrack

A job application tracker: keep applications, stages, contacts, notes and follow-ups in one workspace.

Built as a Turborepo monorepo from the John shell: **Next.js 15** web app, **NestJS 10** API, **Prisma 6 + PostgreSQL (Neon)**, shared TypeScript packages, strict TypeScript everywhere.

> Status: Applications, contacts, account settings, reminders and AI cover letter drafts are implemented.

## Tech stack

| Layer   | Technology                                                                                  |
| ------- | ------------------------------------------------------------------------------------------- |
| Web     | Next.js 15 (App Router), React 19, MUI v6, TanStack Query v5, Axios                         |
| API     | NestJS 10, class-validator, `@nestjs/throttler`, Swagger                                    |
| Data    | PostgreSQL (Neon), Prisma 6 (Rust-free client) with the `pg` driver adapter                 |
| Tooling | Turborepo, pnpm workspaces, strict TypeScript, ESLint, Prettier, Husky, commitlint, Actions |
| Hosting | Vercel (web), Render (API), Neon (database)                                                 |

## Repository structure

```
jobtrack/
├─ apps/
│  ├─ web/                   Next.js frontend
│  └─ api/                   NestJS backend
│     ├─ prisma/             schema.prisma and SQL migrations
│     └─ src/
│        ├─ health/          GET /api/health (keep-alive), GET /api/health/db
│        ├─ prisma/          PrismaService + global PrismaModule
│        ├─ common/          response envelope + error filter
│        └─ config/          environment validation
├─ packages/
│  ├─ types/                 shared types and API envelopes            [compiled to dist]
│  ├─ utils/                 shared helpers                            [compiled to dist]
│  ├─ api-client/            Axios instance, services, hooks, keys     [TS source]
│  └─ ui/                    MUI theme + component library             [TS source]
├─ .github/workflows/ci.yml  install, db:generate, lint, typecheck, test, build
├─ .husky/                   pre-commit, commit-msg, pre-push guards
└─ turbo.json                task pipeline
```

`types` and `utils` are compiled because the API (CommonJS) imports them at runtime. `ui` and `api-client` are used only by the web app, so Next.js transpiles them from source (`transpilePackages`).

Every successful API response is `{ success: true, data }`; every failure is `{ success: false, statusCode, message, details? }`. The client turns failures into one `ApiRequestError`.

## Getting started

**Prerequisites:** Node.js 20+, pnpm 10 (`corepack enable`), and a PostgreSQL database (a free [Neon](https://neon.tech) project works).

```bash
git init -b main            # Husky needs a git repo to install its hooks
pnpm install                # also runs `prisma generate` for the API

cp apps/api/.env.example apps/api/.env          # set DATABASE_URL, DIRECT_URL, JWT_SECRET
cp apps/web/.env.example apps/web/.env.local

pnpm db:deploy              # apply the migrations to your database
pnpm dev                    # web on :3000, API on :4000
```

Open http://localhost:3000. You should see three live checks: the component library (sample stat cards and stage chips), "This is my service" from the API, and "Database connected" from Postgres. API docs are at http://localhost:4000/docs.

> Do not run `pnpm build` while `pnpm dev` is running. Both write to `apps/web/.next` and the dev server will hang. Stop dev first, or delete `apps/web/.next`.

## Environment variables

### API (`apps/api/.env`)

| Variable         | Required | Description                                                          |
| ---------------- | -------- | -------------------------------------------------------------------- |
| `DATABASE_URL`   | yes      | Postgres connection string (Neon: the **pooled** one)                |
| `DIRECT_URL`     | yes\*    | Direct connection for migrations (Neon: no `-pooler`)                |
| `JWT_SECRET`     | yes      | At least 16 characters. Generate with `openssl rand -base64 32`      |
| `JWT_EXPIRES_IN` | no       | Token lifetime, default `7d`                                         |
| `CORS_ORIGIN`    | no       | Allowed website origin(s), comma separated. Default `localhost:3000` |
| `PORT`           | no       | Default `4000`                                                       |

\*Required by the Prisma CLI (`db:migrate`, `db:deploy`). Locally it can equal `DATABASE_URL`.

In Render, type values as plain text **without quote marks**. Quotes are only correct in a local `.env` file.

### Web (`apps/web/.env.local`)

| Variable              | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `http://localhost:4000/api` or your Render URL |

## Keeping the free API awake

`.github/workflows/keepalive.yml` calls `GET /api/health` every 10 minutes using the same `API_URL` secret, so the first visit after a quiet spell is not slow. Delete the file if you prefer to let the service sleep.

## Scripts

| Command                        | What it does                                           |
| ------------------------------ | ------------------------------------------------------ |
| `pnpm dev`                     | Run the web app and API (builds shared packages first) |
| `pnpm build`                   | Build everything                                       |
| `pnpm lint` / `pnpm typecheck` | ESLint and TypeScript across the workspace             |
| `pnpm test`                    | API unit tests (Jest)                                  |
| `pnpm format`                  | Prettier                                               |
| `pnpm db:generate`             | Generate the Prisma client                             |
| `pnpm db:migrate`              | Create and apply a migration in development            |
| `pnpm db:deploy`               | Apply existing migrations (production)                 |
| `pnpm db:studio`               | Open Prisma Studio                                     |

## Demo data

`pnpm seed` signs in to an existing account through the API and fills it with fictional applications, notes and contacts, which is handy for screenshots. `pnpm seed:undo` removes exactly what it added. It asks for the password at a hidden prompt, or reads `JT_EMAIL`, `JT_PASSWORD` and `JT_API` from the environment. Use a test account, and delete `scripts/seed.ts` when the project goes real.

## Quality gates

- **Husky:** `pre-commit` runs lint-staged (ESLint and Prettier on staged files), `commit-msg` enforces [Conventional Commits](https://www.conventionalcommits.org), and `pre-push` verifies the lockfile, regenerates the Prisma client, then runs typecheck and build.
- **CI** (`.github/workflows/ci.yml`) runs install, `db:generate`, lint, typecheck, test and build on every push to `main` and on pull requests.
- **Tests** cover env validation, the response envelope, the error filter, the health endpoints and the rate-limit wiring.

## Health endpoints and the keep-alive ping

- `GET /api/health` is liveness only. It never touches the database and is exempt from rate limiting. **Point your keep-alive pinger here.**
- `GET /api/health/db` runs `SELECT 1` and answers 503 if Postgres is unreachable. Call it by hand, not from a pinger: a database query every few minutes keeps Neon awake and burns its free compute hours.

## Rate limiting

100 requests per minute per IP overall (`@nestjs/throttler`). The API trusts one proxy hop (`trust proxy`) so that behind Render each visitor is counted by their real IP. Sensitive routes added later get a stricter `@Throttle()`.

## Deployment

| Part     | Host   | Notes                                                                               |
| -------- | ------ | ----------------------------------------------------------------------------------- |
| Web      | Vercel | Next.js app in `apps/web`; set `NEXT_PUBLIC_API_URL` to the API's public `/api`     |
| API      | Render | Start command: `pnpm --filter @jobtrack/api run start:prod` (migrates, then starts) |
| Database | Neon   | Pooled URL for `DATABASE_URL`, direct URL for `DIRECT_URL`                          |

The Render free plan has no Pre-Deploy Command, so `start:prod` runs `prisma migrate deploy` before starting the API.

Features are added one section at a time. Each section is a self-contained `.sh` file:

1. Copy the file to the repository root.
2. Run `bash <section>.sh`. It writes the section's files, applies any Prisma changes, installs dependencies and runs lint, typecheck and tests.
3. Run `pnpm dev` and check the section in the browser.
4. Commit with a conventional message (the hooks will check it).

Each section follows the same recipe as CVForge: **types** (`packages/types`), then the **API** module (`apps/api/src/<feature>`), then **api-client** service and hooks (`packages/api-client`), then **UI** components (`packages/ui`), then the **web** route (`apps/web/src/app`).

## Conventions

- Strict TypeScript, no `any` (ESLint error).
- API calls go through api-client hooks; components never call Axios directly.
- Theme tokens live in `packages/ui/src/theme/theme.ts` (light and dark via MUI CSS variables).
- Auth plugs in through `configureHttp({ getToken })` in `apps/web/src/app/providers.tsx`.

## Daily follow-up reminders and cover letters

The scheduled GitHub Action calls `POST /api/reminders/run` daily at 07:00 UTC. Configure `CRON_SECRET` in the API environment and set matching `CRON_SECRET` and `API_URL` repository secrets (include `/api` in the URL). Users can disable reminder emails in Settings. Each email lists due or overdue follow-ups and skips rejected applications.

Set `AI_API_KEY` on the API to enable cover letter drafts through Groq. `AI_BASE_URL` defaults to `https://api.groq.com/openai/v1` and `AI_MODEL` defaults to `openai/gpt-oss-20b`. Other OpenAI-compatible providers can be configured with those variables. Gemini remains available as a fallback when `AI_API_KEY` is unset, using `GEMINI_API_KEY` and `GEMINI_MODEL`. The draft uses the role and applicant supplied background and is not saved automatically.

Playwright is configured for desktop and 360px phone viewports. Run against a local database only because browser tests create accounts. Install Chromium with `pnpm --filter @jobtrack/web exec playwright install chromium`, start the web and API apps, then run `pnpm --filter @jobtrack/web test:e2e`.
