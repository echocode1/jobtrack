#!/usr/bin/env bash
# JobTrack section 10: notes limits, notifications, CSV export, legal and error pages, keep-alive.
# Run from the jobtrack root folder:  bash 10-final.sh
set -euo pipefail

if ! grep -q '"name": "jobtrack"' package.json 2>/dev/null; then
  echo "Run this from the jobtrack root folder." >&2; exit 1
fi

if [ ! -f apps/api/src/auth/auth.service.ts ]; then
  echo "Run this on the latest jobtrack code." >&2; exit 1
fi

echo "write .github/workflows/keepalive.yml"
mkdir -p ".github/workflows"
cat > ".github/workflows/keepalive.yml" <<'JT_EOF'
name: Keep API awake
on:
  schedule:
    - cron: '*/10 * * * *'
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: Ping the health endpoint
        env:
          API_URL: ${{ secrets.API_URL }}
        run: |
          if [ -z "$API_URL" ]; then echo "API_URL secret is not set" >&2; exit 1; fi
          # Render's free plan sleeps after about 15 idle minutes, which makes the first visit slow.
          curl --silent --show-error --max-time 90 --retry 2 --retry-delay 15 "${API_URL%/}/health" || true
JT_EOF

echo "write README.md"
mkdir -p "."
cat > "README.md" <<'JT_EOF'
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
JT_EOF

echo "write apps/api/src/applications/applications.service.spec.ts"
mkdir -p "apps/api/src/applications"
cat > "apps/api/src/applications/applications.service.spec.ts" <<'JT_EOF'
import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { ApplicationsService, MAX_NOTES } from './applications.service';
import { toData } from './mappers';

const service = (db: object) => new ApplicationsService(db as unknown as PrismaService);

describe('ApplicationsService', () => {
  it("will not change another account's application", async () => {
    const update = jest.fn();
    const count = jest.fn().mockResolvedValue(0);
    await expect(
      service({ application: { count, update } }).update('me', 'theirs', { stage: 'OFFER' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(count).toHaveBeenCalledWith({ where: { id: 'theirs', userId: 'me' } });
    expect(update).not.toHaveBeenCalled();
  });

  it('stops adding notes at the limit', async () => {
    const create = jest.fn();
    const db = {
      application: { count: jest.fn().mockResolvedValue(1) },
      note: { count: jest.fn().mockResolvedValue(MAX_NOTES), create },
    };
    await expect(service(db).addNote('me', 'a', 'one more')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(create).not.toHaveBeenCalled();
  });

  it('scopes deletes to the owner', async () => {
    const deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    await expect(service({ application: { deleteMany } }).remove('me', 'x')).rejects.toThrow();
    expect(deleteMany).toHaveBeenCalledWith({ where: { id: 'x', userId: 'me' } });
  });

  it('leaves absent fields alone and clears empty ones', () => {
    const data = toData({ location: '', followUpAt: null });
    expect(data.location).toBeNull();
    expect(data.followUpAt).toBeNull();
    expect(data.salary).toBeUndefined();
    expect(toData({ appliedAt: '2026-12-05' }).appliedAt?.toISOString()).toContain('2026-12-05');
  });
});
JT_EOF

echo "write apps/api/src/applications/applications.service.ts"
mkdir -p "apps/api/src/applications"
cat > "apps/api/src/applications/applications.service.ts" <<'JT_EOF'
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Application, ApplicationDetail, Note } from '@jobtrack/types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateApplicationDto, UpdateApplicationDto } from './applications.dto';
import { toApplication, toContact, toData, toNote } from './mappers';

const LIMIT = 500;
const MISSING = 'Application not found';

/** Every query is scoped by userId, so one account can never read or change another's records. */
/** Keep in step with the limit shown in the web app. */
export const MAX_NOTES = 50;

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<Application[]> {
    const rows = await this.prisma.application.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map(toApplication);
  }

  async get(userId: string, id: string): Promise<ApplicationDetail> {
    const row = await this.prisma.application.findFirst({
      where: { id, userId },
      include: {
        notes: { orderBy: { createdAt: 'desc' } },
        contacts: { orderBy: { name: 'asc' } },
      },
    });
    if (!row) throw new NotFoundException(MISSING);
    return {
      ...toApplication(row),
      notes: row.notes.map(toNote),
      contacts: row.contacts.map(toContact),
    };
  }

  async create(userId: string, dto: CreateApplicationDto): Promise<Application> {
    if ((await this.prisma.application.count({ where: { userId } })) >= LIMIT) {
      throw new BadRequestException(`You can keep up to ${LIMIT} applications`);
    }
    const row = await this.prisma.application.create({
      data: { ...toData(dto), company: dto.company.trim(), role: dto.role.trim(), userId },
    });
    return toApplication(row);
  }

  async update(userId: string, id: string, dto: UpdateApplicationDto): Promise<Application> {
    await this.own(userId, id);
    return toApplication(
      await this.prisma.application.update({ where: { id }, data: toData(dto) }),
    );
  }

  async remove(userId: string, id: string): Promise<{ deleted: true }> {
    const { count } = await this.prisma.application.deleteMany({ where: { id, userId } });
    if (!count) throw new NotFoundException(MISSING);
    return { deleted: true };
  }

  async addNote(userId: string, applicationId: string, body: string): Promise<Note> {
    await this.own(userId, applicationId);
    if ((await this.prisma.note.count({ where: { applicationId } })) >= MAX_NOTES) {
      throw new BadRequestException(
        `This application already has ${MAX_NOTES} notes. Delete one to add another.`,
      );
    }
    return toNote(await this.prisma.note.create({ data: { applicationId, body: body.trim() } }));
  }

  async removeNote(userId: string, id: string): Promise<{ deleted: true }> {
    const { count } = await this.prisma.note.deleteMany({
      where: { id, application: { userId } },
    });
    if (!count) throw new NotFoundException('Note not found');
    return { deleted: true };
  }

  private async own(userId: string, id: string): Promise<void> {
    if (!(await this.prisma.application.count({ where: { id, userId } }))) {
      throw new NotFoundException(MISSING);
    }
  }
}
JT_EOF

echo "write apps/web/e2e/dashboard.spec.ts"
mkdir -p "apps/web/e2e"
cat > "apps/web/e2e/dashboard.spec.ts" <<'JT_EOF'
import { expect, test, type Page } from '@playwright/test';

const API = process.env.E2E_API_URL ?? 'http://localhost:4000/api';
const password = 'password123';
async function signUp(page: Page, tag: string) {
  const email = `${tag}-${Date.now()}@example.com`;
  await page.goto('/signup');
  await page.getByLabel('Name (optional)').fill('Ada Obi');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Welcome, Ada/ })).toBeVisible();
}
test('account reminders can be switched off and settings retains the choice', async ({ page }) => {
  await signUp(page, 'settings');
  if ((page.viewportSize()?.width ?? 1280) < 900)
    await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .getByRole('navigation', { name: 'Dashboard' })
    .getByRole('link', { name: 'Settings' })
    .click();
  const toggle = page.getByRole('checkbox', { name: 'Email me when follow-ups are due' });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await page.reload();
  await expect(toggle).not.toBeChecked();
});
test('another account cannot read or delete an application', async ({ page, request }) => {
  await signUp(page, 'owner');
  await page.getByRole('button', { name: 'Add application' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/^Company/).fill('Kuda');
  await dialog.getByLabel(/^Role/).fill('Engineer');
  await dialog.getByRole('button', { name: 'Save' }).click();
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  const response = await request.get(`${API}/applications`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const id = (await response.json()).data[0].id;
  const other = await request.post(`${API}/auth/signup`, {
    data: { email: `other-${Date.now()}@example.com`, password },
  });
  const otherToken = (await other.json()).data.token;
  const headers = { authorization: `Bearer ${otherToken}` };
  expect((await request.get(`${API}/applications/${id}`, { headers })).status()).toBe(404);
  expect((await request.delete(`${API}/applications/${id}`, { headers })).status()).toBe(404);
});

test('notes are capped and scroll inside their own box', async ({ page, request }, info) => {
  // Seeding 50 notes would trip the API rate limit if both projects ran back to back.
  test.skip(info.project.name === 'phone', 'covered by the desktop run');
  await signUp(page, 'notes');
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  const headers = { authorization: `Bearer ${token}` };
  const app = await request.post(`${API}/applications`, {
    headers,
    data: { company: 'Acme', role: 'Dev' },
  });
  const id = (await app.json()).data.id;
  const long = 'A long pasted note. '.repeat(90);
  for (let i = 0; i < 50; i += 1) {
    expect(
      (
        await request.post(`${API}/applications/${id}/notes`, { headers, data: { body: long } })
      ).status(),
    ).toBe(201);
  }
  const over = await request.post(`${API}/applications/${id}/notes`, {
    headers,
    data: { body: 'one more' },
  });
  expect(over.status()).toBe(400);
  expect((await over.json()).message).toContain('50 notes');

  await page.goto(`/dashboard/applications/${id}`);
  await expect(page.getByText('50 of 50')).toBeVisible();
  await expect(page.getByText('Note limit reached')).toBeVisible();
  const list = page.getByLabel('Notes list');
  const box = await list.boundingBox();
  expect(box?.height ?? 0).toBeLessThanOrEqual(361);
  await expect(page.getByRole('button', { name: 'Show more' }).first()).toBeVisible();
});

test('the bell counts due follow-ups', async ({ page, request }) => {
  await signUp(page, 'bell');
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  await request.post(`${API}/applications`, {
    headers: { authorization: `Bearer ${token}` },
    data: { company: 'Kuda', role: 'Engineer', followUpAt: '2020-01-01' },
  });
  await page.reload();
  await page.getByRole('button', { name: /1 follow-ups due/ }).click();
  await expect(page.getByText('Engineer, Kuda')).toBeVisible();
});

test('legal and missing pages render', async ({ page }) => {
  for (const [path, heading] of [
    ['/privacy', 'Privacy'],
    ['/terms', 'Terms'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  const missing = await page.goto('/no-such-page');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
JT_EOF

echo "write apps/web/src/app/error.tsx"
mkdir -p "apps/web/src/app"
cat > "apps/web/src/app/error.tsx" <<'JT_EOF'
'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Box
      component="main"
      sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3, textAlign: 'center' }}
    >
      <Box>
        <Typography variant="h2" component="h1">
          Something went wrong
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          The page failed to load. Try again, and if it keeps happening, reload the site.
          {error.digest ? ` (ref ${error.digest})` : ''}
        </Typography>
        <Button variant="contained" onClick={reset}>
          Try again
        </Button>
      </Box>
    </Box>
  );
}
JT_EOF

echo "write apps/web/src/app/not-found.tsx"
mkdir -p "apps/web/src/app"
cat > "apps/web/src/app/not-found.tsx" <<'JT_EOF'
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';

export default function NotFound() {
  return (
    <Box
      component="main"
      sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3, textAlign: 'center' }}
    >
      <Box>
        <Typography variant="h2" component="h1">
          Page not found
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          The address may be mistyped, or the page has moved.
        </Typography>
        <ButtonLink href={ROUTES.home} variant="contained">
          Go to the home page
        </ButtonLink>
      </Box>
    </Box>
  );
}
JT_EOF

echo "write apps/web/src/app/privacy/page.tsx"
mkdir -p "apps/web/src/app/privacy"
cat > "apps/web/src/app/privacy/page.tsx" <<'JT_EOF'
import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';

export const metadata: Metadata = { title: 'Privacy', alternates: { canonical: '/privacy' } };

export default function Page() {
  return (
    <LegalPage
      title="Privacy"
      updated="6 December 2026"
      sections={[
        {
          title: 'What we keep',
          body: 'Your email, your name if you give one, a scrambled form of your password (never the password itself), and everything you add: applications, notes, contacts and dates.',
        },
        {
          title: 'Who can see it',
          body: 'Only you, when signed in. Nobody else using JobTrack can read or change your records.',
        },
        {
          title: 'Email',
          body: 'We send password reset emails, and a daily reminder when a follow-up is due. You can turn reminders off in Settings. Emails are delivered through Brevo.',
        },
        {
          title: 'Cover letters',
          body: 'When you ask for a cover letter, the role, company, location and the text you type are sent to an AI service to write it. Nothing else from your account is sent.',
        },
        {
          title: 'Your control',
          body: 'Export your applications as a CSV file from the Applications page. Delete your account in Settings and everything in it is permanently removed.',
        },
        {
          title: 'Cookies and storage',
          body: 'JobTrack stores your sign-in and your theme choice in your browser. It does not use advertising or tracking cookies.',
        },
        {
          title: 'Questions',
          body: 'Contact the developer through the portfolio link in the footer of the home page.',
        },
      ]}
    />
  );
}
JT_EOF

echo "write apps/web/src/app/sitemap.ts"
mkdir -p "apps/web/src/app"
cat > "apps/web/src/app/sitemap.ts" <<'JT_EOF'
import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/signup`, priority: 0.8 },
    { url: `${site.url}/login`, priority: 0.5 },
    { url: `${site.url}/privacy`, priority: 0.3 },
    { url: `${site.url}/terms`, priority: 0.3 },
  ];
}
JT_EOF

echo "write apps/web/src/app/terms/page.tsx"
mkdir -p "apps/web/src/app/terms"
cat > "apps/web/src/app/terms/page.tsx" <<'JT_EOF'
import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';

export const metadata: Metadata = { title: 'Terms', alternates: { canonical: '/terms' } };

export default function Page() {
  return (
    <LegalPage
      title="Terms"
      updated="6 December 2026"
      sections={[
        {
          title: 'Using JobTrack',
          body: 'JobTrack is a free tool for organising your own job search. Keep your sign-in details private and use the service lawfully.',
        },
        {
          title: 'Your content',
          body: 'What you add belongs to you. You are responsible for it. Do not store anything you have no right to keep.',
        },
        {
          title: 'AI cover letters',
          body: 'Drafts are generated by an AI service and can contain mistakes. Read and edit every letter before you send it.',
        },
        {
          title: 'No guarantees',
          body: 'The service is free and provided as it is. It may be slow after a quiet spell, change, or stop, and emails or reminders can be delayed. Keep your own copy of anything important, using the CSV export.',
        },
        {
          title: 'Ending',
          body: 'You can delete your account at any time in Settings. Accounts that abuse the service may be removed.',
        },
      ]}
    />
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/ApplicationDetailPage.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/ApplicationDetailPage.tsx" <<'JT_EOF'
'use client';

import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useApplication, useDeleteApplication, usePatchApplication } from '@jobtrack/api-client';
import type { ApplicationDetail, Stage } from '@jobtrack/types';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { formatDate } from './dates';
import { ApplicationDialog, ContactDialog } from './dialogs';
import { ContactCard } from './ContactCard';
import { NotesPanel } from './NotesPanel';
import { CoverLetterCard } from './CoverLetterCard';
import { ConfirmDialog, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

function Detail({ item }: { item: ApplicationDetail }) {
  const router = useRouter();
  const patch = usePatchApplication();
  const remove = useDeleteApplication();
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'contact' | null>(null);
  const facts = [
    ['Location', item.location ?? 'Not set'],
    ['Salary range', item.salary ?? 'Not set'],
    ['Date applied', formatDate(item.appliedAt)],
    ['Follow up on', formatDate(item.followUpAt)],
  ];

  return (
    <>
      <PageHeader
        title={item.role}
        body={item.company}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" color="secondary" onClick={() => setDialog('edit')}>
              Edit
            </Button>
            <Button color="error" onClick={() => setDialog('delete')}>
              Delete
            </Button>
          </Stack>
        }
      />
      {patch.error && <Alert severity="error">{patch.error.message}</Alert>}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 3fr)' },
          alignItems: 'start',
        }}
      >
        <Stack spacing={2}>
          <Card>
            <CardContent sx={{ display: 'grid', gap: 1.5 }}>
              <TextField
                size="small"
                select
                label="Stage"
                value={item.stage}
                disabled={patch.isPending}
                onChange={(e) =>
                  patch.mutate({ id: item.id, input: { stage: e.target.value as Stage } })
                }
              >
                {STAGES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
              {facts.map(([label, value]) => (
                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}
                  >
                    {value}
                  </Typography>
                </Box>
              ))}
              {item.jobUrl && (
                <Link
                  href={item.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="subtitle2"
                  color="primary.dark"
                >
                  Open job post
                </Link>
              )}
            </CardContent>
          </Card>
          <Typography variant="h3" component="h2">
            Contacts
          </Typography>
          {item.contacts.map((c) => (
            <ContactCard key={c.id} contact={c} />
          ))}
          <Button variant="outlined" color="secondary" onClick={() => setDialog('contact')}>
            Add contact
          </Button>
        </Stack>
        <NotesPanel applicationId={item.id} notes={item.notes} />
      </Box>
      <Box sx={{ mt: 2 }}>
        <CoverLetterCard applicationId={item.id} />
      </Box>
      {dialog === 'edit' && (
        <ApplicationDialog application={item} onClose={() => setDialog(null)} />
      )}
      {dialog === 'contact' && (
        <ContactDialog applicationId={item.id} onClose={() => setDialog(null)} />
      )}
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete this application?"
        body="Its notes are deleted too. Linked contacts are kept."
        confirmLabel="Delete"
        busy={remove.isPending}
        error={remove.error}
        onClose={() => setDialog(null)}
        onConfirm={() =>
          remove.mutate(item.id, { onSuccess: () => router.replace(ROUTES.applications) })
        }
      />
    </>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApplication(id);
  return (
    <>
      <Box>
        <ButtonLink
          href={ROUTES.applications}
          color="secondary"
          size="small"
          startIcon={<ArrowBackRounded />}
        >
          All applications
        </ButtonLink>
      </Box>
      <QueryState query={query}>{(item) => <Detail item={item} />}</QueryState>
    </>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/ApplicationsPage.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/ApplicationsPage.tsx" <<'JT_EOF'
'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useApplications } from '@jobtrack/api-client';
import { useState } from 'react';
import { downloadCsv } from './exportCsv';
import { ApplicationRow } from './ApplicationRow';
import { ApplicationDialog } from './dialogs';
import { Empty, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

export function ApplicationsPage() {
  const query = useApplications();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('ALL');
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Applications"
        body="Every role you are tracking. Open one to add notes and contacts."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="secondary"
              disabled={!query.data?.length}
              onClick={() => query.data && downloadCsv(query.data)}
            >
              Export CSV
            </Button>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => setAdding(true)}>
              Add application
            </Button>
          </Stack>
        }
      />
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) 200px' },
        }}
      >
        <TextField
          size="small"
          label="Search company, role or location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <TextField
          size="small"
          select
          label="Stage"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <MenuItem value="ALL">All stages</MenuItem>
          {STAGES.map((s) => (
            <MenuItem key={s.value} value={s.value}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <QueryState query={query}>
        {(list) => {
          const term = search.trim().toLowerCase();
          const shown = list.filter(
            (a) =>
              (stage === 'ALL' || a.stage === stage) &&
              `${a.company} ${a.role} ${a.location ?? ''}`.toLowerCase().includes(term),
          );
          if (!list.length)
            return <Empty title="No applications yet" body="Add a role to start tracking it." />;
          if (!shown.length)
            return <Empty title="No matches" body="Try a different search or stage." />;
          return (
            <Stack spacing={1}>
              {shown.map((a) => (
                <ApplicationRow key={a.id} application={a} />
              ))}
            </Stack>
          );
        }}
      </QueryState>
      {adding && <ApplicationDialog onClose={() => setAdding(false)} />}
    </>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/DashboardShell.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/DashboardShell.tsx" <<'JT_EOF'
'use client';

import ContactsOutlined from '@mui/icons-material/ContactsOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import MenuRounded from '@mui/icons-material/MenuRounded';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Logo, ThemeSwitch } from '@jobtrack/ui';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
import { site } from '@/lib/site';

const links = [
  { label: 'Overview', href: ROUTES.dashboard, Icon: DashboardOutlined },
  { label: 'Applications', href: ROUTES.applications, Icon: WorkOutlineRounded },
  { label: 'Pipeline', href: ROUTES.pipeline, Icon: ViewKanbanOutlined },
  { label: 'Contacts', href: ROUTES.contacts, Icon: ContactsOutlined },
  { label: 'Follow-ups', href: ROUTES.followUps, Icon: EventAvailableOutlined },
  { label: 'Settings', href: ROUTES.settings, Icon: SettingsOutlined },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  function signOut() {
    // Leave first, so the page guard does not redirect to the login screen.
    router.push(ROUTES.home);
    window.setTimeout(logout, 300);
  }

  const sidebar = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5, gap: 2 }}>
      <Box sx={{ px: 1, pt: 0.5 }}>
        <Link href={ROUTES.dashboard} style={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo name={site.name} />
        </Link>
      </Box>
      <List component="nav" aria-label="Dashboard" disablePadding>
        {links.map(({ label, href, Icon }) => {
          const active = href === ROUTES.dashboard ? path === href : path.startsWith(href);
          return (
            <ListItemButton
              key={href}
              component={Link}
              href={href}
              selected={active}
              aria-current={active ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              <ListItemIcon>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ mt: 'auto' }}>
        <Paper variant="sunken" sx={{ p: 1.5, mb: 1 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.name || 'Your account'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="p">
            {user?.email}
          </Typography>
        </Paper>
        <ListItemButton onClick={signOut}>
          <ListItemIcon>
            <LogoutRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Log out" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)' },
        minHeight: '100dvh',
      }}
    >
      <Paper
        square
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100dvh',
          overflowY: 'auto',
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        {sidebar}
      </Paper>
      <Drawer open={open} onClose={() => setOpen(false)}>
        {sidebar}
      </Drawer>
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center',
            px: { xs: 2, md: 3 },
            py: 1,
            borderBottom: 1,
            borderColor: 'divider',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            bgcolor: 'background.default',
          }}
        >
          <IconButton
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuRounded />
          </IconButton>
          <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
            {links.find((l) => l.href !== ROUTES.dashboard && path.startsWith(l.href))?.label ??
              'Overview'}
          </Typography>
          <NotificationBell />
          <ThemeSwitch />
        </Stack>
        <Box
          component="main"
          sx={{
            p: { xs: 2, md: 3 },
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 2.5,
            maxWidth: 1280,
            alignContent: 'start',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/NotesPanel.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/NotesPanel.tsx" <<'JT_EOF'
'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useAddNote, useDeleteNote } from '@jobtrack/api-client';
import type { Note } from '@jobtrack/types';
import { useState, type FormEvent } from 'react';

/** Keep in step with the limits in the API. */
export const MAX_NOTES = 50;
export const MAX_NOTE_LENGTH = 2000;
const PREVIEW_LENGTH = 240;

function NoteItem({ note, onRemove }: { note: Note; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const long = note.body.length > PREVIEW_LENGTH || note.body.split('\n').length > 4;
  return (
    <Paper variant="sunken" sx={{ p: 1.5 }}>
      <Typography
        variant="body2"
        sx={{
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          ...(long &&
            !open && {
              display: '-webkit-box',
              WebkitLineClamp: 4,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }),
        }}
      >
        {note.body}
      </Typography>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {new Date(note.createdAt).toLocaleString()}
        </Typography>
        <Stack direction="row" spacing={0.5}>
          {long && (
            <Button
              size="small"
              color="secondary"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? 'Show less' : 'Show more'}
            </Button>
          )}
          <Button size="small" color="secondary" onClick={onRemove}>
            Remove
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function NotesPanel({ applicationId, notes }: { applicationId: string; notes: Note[] }) {
  const addNote = useAddNote(applicationId);
  const deleteNote = useDeleteNote();
  const [text, setText] = useState('');
  const full = notes.length >= MAX_NOTES;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() && !full) addNote.mutate(text, { onSuccess: () => setText('') });
  }

  const error = addNote.error ?? deleteNote.error;
  return (
    <Card>
      <CardContent sx={{ display: 'grid', gap: 1.5 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography variant="h3" component="h2">
            Notes
          </Typography>
          <Typography variant="caption" color={full ? 'error' : 'text.secondary'}>
            {notes.length} of {MAX_NOTES}
          </Typography>
        </Stack>
        <Stack component="form" onSubmit={submit} spacing={1} sx={{ alignItems: 'flex-end' }}>
          <TextField
            label="What happened?"
            multiline
            minRows={3}
            maxRows={8}
            value={text}
            disabled={full}
            onChange={(e) => setText(e.target.value)}
            helperText={
              full
                ? 'Note limit reached. Remove one to add another.'
                : `${text.length} of ${MAX_NOTE_LENGTH}`
            }
            slotProps={{ htmlInput: { maxLength: MAX_NOTE_LENGTH } }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!text.trim() || full || addNote.isPending}
          >
            Add note
          </Button>
        </Stack>
        {/* The list scrolls inside its own box, so a long history never stretches the page. */}
        <Box
          tabIndex={notes.length > 3 ? 0 : undefined}
          aria-label="Notes list"
          sx={{
            display: 'grid',
            gap: 1,
            maxHeight: 360,
            overflowY: 'auto',
            pr: notes.length > 3 ? 0.5 : 0,
          }}
        >
          {notes.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No notes yet.
            </Typography>
          )}
          {notes.map((n) => (
            <NoteItem key={n.id} note={n} onRemove={() => deleteNote.mutate(n.id)} />
          ))}
        </Box>
        {error && (
          <Typography color="error" variant="body2" role="alert">
            {error.message}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/NotificationBell.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/NotificationBell.tsx" <<'JT_EOF'
'use client';

import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useApplications } from '@jobtrack/api-client';
import type { Application } from '@jobtrack/types';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';
import { ROUTES } from '@/lib/routes';
import { formatDate, today } from './dates';

const ALERTS_KEY = 'jobtrack.browserAlerts';
const LAST_ALERT_KEY = 'jobtrack.lastAlert';

export const browserAlertsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window;

export function browserAlertsOn(): boolean {
  try {
    return (
      browserAlertsSupported() &&
      Notification.permission === 'granted' &&
      localStorage.getItem(ALERTS_KEY) === 'on'
    );
  } catch {
    return false;
  }
}

export function setBrowserAlerts(on: boolean) {
  try {
    localStorage.setItem(ALERTS_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: the choice just won't be remembered */
  }
}

/** Follow-ups that are due today or overdue, oldest first. Rejected roles are skipped. */
export function dueFollowUps(list: Application[] | undefined): Application[] {
  const now = today();
  return (list ?? [])
    .filter((a) => a.followUpAt && a.followUpAt <= now && a.stage !== 'REJECTED')
    .sort((a, b) => String(a.followUpAt).localeCompare(String(b.followUpAt)));
}

/** Shows a system notification once a day, while the dashboard is open and the person has allowed it. */
function useBrowserAlert(count: number) {
  useEffect(() => {
    if (!count || !browserAlertsOn()) return;
    try {
      if (localStorage.getItem(LAST_ALERT_KEY) === today()) return;
      localStorage.setItem(LAST_ALERT_KEY, today());
      new Notification(`${count} follow-up${count === 1 ? '' : 's'} due`, {
        body: 'Open JobTrack to see who to check back with.',
        icon: '/icon.svg',
      });
    } catch {
      /* some browsers only allow notifications from a service worker */
    }
  }, [count]);
}

export function NotificationBell() {
  const { data } = useApplications();
  const due = dueFollowUps(data);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  useBrowserAlert(due.length);

  return (
    <>
      <IconButton
        aria-label={
          due.length ? `Notifications, ${due.length} follow-ups due` : 'Notifications, none due'
        }
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <Badge color="primary" badgeContent={due.length} max={9}>
          <NotificationsNoneRounded />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 'min(340px, calc(100vw - 32px))', p: 2, mt: 1 } } }}
      >
        <Typography variant="subtitle2" component="h2" sx={{ mb: 1 }}>
          Follow-ups due
        </Typography>
        {due.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            You are all caught up.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {due.slice(0, 6).map((a) => (
              <Box key={a.id}>
                <Link
                  component={NextLink}
                  href={ROUTES.application(a.id)}
                  variant="subtitle2"
                  onClick={() => setAnchor(null)}
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {a.role}, {a.company}
                </Link>
                <Typography variant="caption" color="text.secondary" component="p">
                  Due {formatDate(a.followUpAt)}
                </Typography>
              </Box>
            ))}
            {due.length > 6 && (
              <Typography variant="caption" color="text.secondary">
                and {due.length - 6} more
              </Typography>
            )}
          </Stack>
        )}
        <Link
          component={NextLink}
          href={ROUTES.followUps}
          variant="body2"
          onClick={() => setAnchor(null)}
          sx={{ display: 'block', mt: 1.5, fontWeight: 700 }}
        >
          Open follow-ups
        </Link>
      </Popover>
    </>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/SettingsPage.tsx"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/SettingsPage.tsx" <<'JT_EOF'
'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  useChangePassword,
  useDeleteAccount,
  useUpdateProfile,
  useReminders,
  useSetReminders,
} from '@jobtrack/api-client';
import { useColorScheme } from '@mui/material/styles';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
import { browserAlertsOn, browserAlertsSupported, setBrowserAlerts } from './NotificationBell';
import { PageHeader } from './parts';

function SettingsCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardContent
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '2fr 3fr' },
        }}
      >
        <Box>
          <Typography variant="h3" component="h2">
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {body}
          </Typography>
        </Box>
        <Box>{children}</Box>
      </CardContent>
    </Card>
  );
}

function Profile() {
  const { user, updateUser } = useAuth();
  const save = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? '');
  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate({ name }, { onSuccess: updateUser });
  }
  return (
    <Stack component="form" onSubmit={submit} spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <TextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 80 } }}
      />
      <TextField label="Email" value={user?.email ?? ''} disabled />
      {save.error && <Alert severity="error">{save.error.message}</Alert>}
      {save.isSuccess && <Alert severity="success">Profile saved</Alert>}
      <Button type="submit" variant="contained" disabled={save.isPending}>
        Save profile
      </Button>
    </Stack>
  );
}

function BrowserAlerts() {
  const [on, setOn] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    setOn(browserAlertsOn());
    setDenied(browserAlertsSupported() && Notification.permission === 'denied');
  }, []);

  async function change(next: boolean) {
    if (!next) {
      setBrowserAlerts(false);
      setOn(false);
      return;
    }
    const permission = await Notification.requestPermission();
    setDenied(permission === 'denied');
    setBrowserAlerts(permission === 'granted');
    setOn(permission === 'granted');
  }

  if (!browserAlertsSupported()) {
    return (
      <Typography variant="body2" color="text.secondary">
        This browser does not support notifications.
      </Typography>
    );
  }
  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <FormControlLabel
        label="Show an alert on this device"
        control={<Switch checked={on} onChange={(e) => void change(e.target.checked)} />}
      />
      <Typography variant="caption" color="text.secondary">
        Shown once a day when you open the dashboard and a follow-up is due.
      </Typography>
      {denied && (
        <Alert severity="warning">
          Notifications are blocked for this site. Allow them in your browser's site settings, then
          try again.
        </Alert>
      )}
    </Stack>
  );
}

function Password() {
  const change = useChangePassword();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    change.mutate(
      { currentPassword: String(data.get('current')), newPassword: String(data.get('next')) },
      { onSuccess: () => form.reset() },
    );
  }
  return (
    <Stack
      component="form"
      method="post"
      onSubmit={submit}
      spacing={1.5}
      sx={{ alignItems: 'flex-start' }}
    >
      <TextField
        name="current"
        type="password"
        label="Current password"
        autoComplete="current-password"
        required
      />
      <TextField
        name="next"
        type="password"
        label="New password"
        autoComplete="new-password"
        helperText="At least 8 characters"
        required
        slotProps={{ htmlInput: { minLength: 8, maxLength: 72 } }}
      />
      {change.error && <Alert severity="error">{change.error.message}</Alert>}
      {change.isSuccess && <Alert severity="success">Password changed</Alert>}
      <Button type="submit" variant="contained" disabled={change.isPending}>
        Change password
      </Button>
    </Stack>
  );
}

function Reminders() {
  const query = useReminders();
  const save = useSetReminders();
  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <FormControlLabel
        label="Email me when follow-ups are due"
        control={
          <Switch
            checked={save.isPending ? Boolean(save.variables) : (query.data?.enabled ?? false)}
            disabled={query.isPending}
            onChange={(e) => save.mutate(e.target.checked)}
          />
        }
      />
      {(query.error ?? save.error) && (
        <Alert severity="error">{(query.error ?? save.error)?.message}</Alert>
      )}
    </Stack>
  );
}

function DeleteAccount() {
  const remove = useDeleteAccount();
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  function submit(event: FormEvent) {
    event.preventDefault();
    remove.mutate(password, {
      onSuccess: () => {
        router.push(ROUTES.home);
        window.setTimeout(logout, 300);
      },
    });
  }
  return (
    <>
      <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <Box component="form" method="post" onSubmit={submit}>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Your applications, notes and contacts are permanently removed. This cannot be undone.
            </Typography>
            <TextField
              type="password"
              label="Your password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {remove.error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {remove.error.message}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button color="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="error" disabled={remove.isPending}>
              Delete forever
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}

function Appearance() {
  const { mode, setMode } = useColorScheme();
  return (
    <Stack
      direction="row"
      useFlexGap
      spacing={1}
      role="group"
      aria-label="Theme"
      sx={{ flexWrap: 'wrap' }}
    >
      {(['light', 'dark', 'system'] as const).map((value) => (
        <Button
          key={value}
          variant={mode === value ? 'contained' : 'outlined'}
          color={mode === value ? 'primary' : 'secondary'}
          aria-pressed={mode === value}
          onClick={() => setMode(value)}
          sx={{ textTransform: 'capitalize' }}
        >
          {value}
        </Button>
      ))}
    </Stack>
  );
}

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" body="Your profile, security and appearance." />
      <SettingsCard title="Profile" body="The name shown in your dashboard.">
        <Profile />
      </SettingsCard>
      <SettingsCard title="Password" body="Use at least 8 characters.">
        <Password />
      </SettingsCard>
      <SettingsCard
        title="Reminders"
        body="One email a day, only when a follow-up is due or overdue. It reaches you even when the app is closed."
      >
        <Reminders />
      </SettingsCard>
      <SettingsCard
        title="Alerts"
        body="A notification on this device, besides the bell in the top bar."
      >
        <BrowserAlerts />
      </SettingsCard>
      <SettingsCard title="Appearance" body="Light, dark or your device setting.">
        <Appearance />
      </SettingsCard>
      <SettingsCard title="Delete account" body="Remove your account and everything in it.">
        <DeleteAccount />
      </SettingsCard>
    </>
  );
}
JT_EOF

echo "write apps/web/src/features/dashboard/exportCsv.ts"
mkdir -p "apps/web/src/features/dashboard"
cat > "apps/web/src/features/dashboard/exportCsv.ts" <<'JT_EOF'
import type { Application } from '@jobtrack/types';

const columns: [string, (a: Application) => string | null][] = [
  ['Company', (a) => a.company],
  ['Role', (a) => a.role],
  ['Stage', (a) => a.stage],
  ['Location', (a) => a.location],
  ['Salary', (a) => a.salary],
  ['Job link', (a) => a.jobUrl],
  ['Date applied', (a) => a.appliedAt],
  ['Follow up on', (a) => a.followUpAt],
];

/** Quotes a cell, and defuses spreadsheet formulas such as =HYPERLINK(...) typed into a field. */
function cell(value: string | null): string {
  let text = value ?? '';
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function applicationsToCsv(list: Application[]): string {
  const rows = [
    columns.map(([title]) => cell(title)),
    ...list.map((a) => columns.map(([, get]) => cell(get(a)))),
  ];
  return rows.map((row) => row.join(',')).join('\r\n');
}

export function downloadCsv(list: Application[]) {
  // The byte-order mark makes Excel read accented names correctly.
  const blob = new Blob(['﻿', applicationsToCsv(list)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `jobtrack-applications-${new Date().toLocaleDateString('en-CA')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
JT_EOF

echo "write apps/web/src/features/legal/LegalPage.tsx"
mkdir -p "apps/web/src/features/legal"
cat > "apps/web/src/features/legal/LegalPage.tsx" <<'JT_EOF'
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';

export interface LegalSection {
  title: string;
  body: string;
}

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, md: 6 } }}>
      <ButtonLink href={ROUTES.home} color="secondary" size="small">
        Back to JobTrack
      </ButtonLink>
      <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Last updated {updated}
      </Typography>
      <Box sx={{ display: 'grid', gap: 2.5, mt: 3 }}>
        {sections.map((s) => (
          <Box component="section" key={s.title}>
            <Typography variant="h3" component="h2" gutterBottom>
              {s.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {s.body}
            </Typography>
          </Box>
        ))}
      </Box>
    </Container>
  );
}
JT_EOF

echo "write apps/web/src/lib/content.ts"
mkdir -p "apps/web/src/lib"
cat > "apps/web/src/lib/content.ts" <<'JT_EOF'
export const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#workflow' },
  { label: 'FAQ', href: '#faq' },
] as const;
export const steps = [
  {
    tab: '1. Add',
    title: 'Save a role the moment you find it',
    body: 'Capture the company, title and link so a good opening does not disappear into your browser tabs.',
    fields: [
      { label: 'Company', value: 'Meridian' },
      { label: 'Role', value: 'Web developer' },
      { label: 'Stage', value: 'Wishlist' },
    ],
  },
  {
    tab: '2. Move',
    title: 'Move it forward as things change',
    body: 'Shift each role from wishlist to applied, interview and offer, or mark it rejected and carry on.',
    fields: [
      { label: 'Stage', value: 'Interview' },
      { label: 'When', value: 'Thursday, 10:00' },
      { label: 'Contact', value: 'Amara O.' },
    ],
  },
  {
    tab: '3. Follow up',
    title: 'Check back at the right time',
    body: 'Set a date to follow up and keep your notes beside it, ready for the next conversation.',
    fields: [
      { label: 'Follow up', value: 'Tuesday' },
      { label: 'Note', value: 'Ask about next round' },
      { label: 'Status', value: 'Waiting for reply' },
    ],
  },
] as const;
export const faqs = [
  {
    question: 'What can I do today?',
    answer:
      'Track applications through every stage, keep notes and contacts, schedule follow-ups and manage your account.',
  },
  {
    question: 'Which stages can an application be in?',
    answer: 'Wishlist, applied, interview, offer and rejected.',
  },
  {
    question: 'Are the numbers on this page real?',
    answer: 'No. The companies, people and numbers in the previews are sample data.',
  },
  {
    question: 'Can I use it on my phone?',
    answer: 'Yes. The pages adjust to small screens, and you can choose a light or dark theme.',
  },
  {
    question: 'How is my password stored?',
    answer: 'Only as a one-way hash. The password itself is never saved.',
  },
] as const;
export const footerGroups = [
  { title: 'Product', links: navLinks },
  {
    title: 'Account',
    links: [
      { label: 'Sign up', href: '/signup' },
      { label: 'Log in', href: '/login' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
] as const;
JT_EOF

echo "write packages/ui/src/landing/SiteFooter.tsx"
mkdir -p "packages/ui/src/landing"
cat > "packages/ui/src/landing/SiteFooter.tsx" <<'JT_EOF'
'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Logo } from './Logo';
import type { NavLink } from './SiteHeader';
export interface FooterGroup {
  title: string;
  links: readonly NavLink[];
}
export function SiteFooter({
  name,
  summary,
  groups,
  note,
}: {
  name: string;
  summary: string;
  groups: readonly FooterGroup[];
  note: ReactNode;
}) {
  return (
    <Paper component="footer" variant="ink" square sx={{ mt: 3, py: 5, borderRadius: 0 }}>
      <Container
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: {
            xs: 'repeat(2,minmax(0,1fr))',
            md: '2fr repeat(3, minmax(0,1fr))',
          },
        }}
      >
        <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, maxWidth: 360 }}>
          <Logo name={name} />
          <Typography variant="body2" sx={{ opacity: 0.72, mt: 1 }}>
            {summary}
          </Typography>
        </Box>
        {groups.map((group) => (
          <Box key={group.title} component="nav" aria-label={group.title}>
            <Typography variant="subtitle2" component="p" gutterBottom>
              {group.title}
            </Typography>
            {group.links.map((link) => (
              <Typography key={link.href} variant="body2" sx={{ py: 0.25 }}>
                <Link href={link.href} sx={{ opacity: 0.72 }}>
                  {link.label}
                </Link>
              </Typography>
            ))}
          </Box>
        ))}
        <Typography variant="caption" sx={{ opacity: 0.72, gridColumn: '1 / -1' }}>
          {note}
        </Typography>
      </Container>
    </Paper>
  );
}
JT_EOF

: 

echo "write pnpm-lock.yaml"
base64 -d <<'JT_EOF' | gunzip > pnpm-lock.yaml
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
BAA=
JT_EOF

pnpm install --frozen-lockfile
pnpm db:generate
pnpm lint
pnpm typecheck
pnpm test
NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-http://localhost:4000/api}" pnpm build

echo
echo "Section 10 applied and checked. Run: pnpm dev"
echo 'Then: git add . && git commit -m "feat: notes limits, notifications, export and polish" && git push'
