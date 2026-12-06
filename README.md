# Proofr

A startup outreach workspace for the Proofr internship assignment. Phase 1 provides the app shell, four work areas, persistent demo sessions, and database health checks. Later phases add the researched directory (50 Indian startups), profile matching, drafts, and test sending.

## Stack

Next.js, TypeScript, Tailwind CSS, Drizzle ORM, Zod, Neon Postgres, Vitest, and Playwright. One Render web service hosts the UI and API routes.

## Local setup

1. Use Node.js 24 and run `npm ci`.
2. Create a Neon Postgres database. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the pooled Neon URL and `DATABASE_DIRECT_URL` to its direct URL. Never commit this file.
3. Run `npm run db:migrate` with `DATABASE_DIRECT_URL` set. The migration is checked into `drizzle/`.
4. Run `npm run dev` and open `http://localhost:3000`.

Each browser receives an opaque, HttpOnly, same-site cookie. Only its SHA-256 hash is stored in Postgres. Sessions expire after 14 days. “Reset my demo” deletes the session and its private rows. A cleared cookie loses access to the previous session.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. `npm test` requires `TEST_DATABASE_URL` to point to a separate migrated database and fails clearly if it is absent. `npm run test:unit` runs checks that do not need Postgres. Run `npx playwright test` with the app and test database available.

## Render

`render.yaml` defines one Node web service. Set `DATABASE_URL` and `DATABASE_DIRECT_URL` in Render's Environment settings. Run `npm run db:migrate` against the direct URL before deploying a schema change; do not seed on application startup. `/api/health` returns 503 when the database cannot be reached. Render's free tier may spin down while idle.

Phase 1 has no founder email sending or LLM calls. Future provider keys must stay in Render environment settings.
