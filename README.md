# Proofr

A startup outreach workspace for the Proofr internship assignment. Phases 1 and 2 provide the app shell, isolated demo sessions, health checks, and a sourced directory of 50 Indian technology companies and founders. Later phases add profile matching, drafts, and test sending.

## Stack

Next.js, TypeScript, Tailwind CSS, Drizzle ORM, Zod, Neon Postgres, Vitest, and Playwright. One Render web service hosts the UI and API routes.

## Local setup

1. Use Node.js 24 and run `npm ci`.
2. Create a Neon Postgres database. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the pooled Neon URL and `DATABASE_DIRECT_URL` to its direct URL. Never commit this file.
3. Run `npm run db:migrate` with `DATABASE_DIRECT_URL` set. The migrations are checked into `drizzle/`.
4. Run `npm run db:seed` to import the 50 directory records from `data/startups.json`. This is an explicit, repeatable operation; app startup does not seed.
5. Run `npm run dev` and open `http://localhost:3000`.

Each browser receives an opaque, HttpOnly, same-site cookie. Only its SHA-256 hash is stored in Postgres. Sessions expire after 14 days. “Reset my demo” deletes the session and its private rows. A cleared cookie loses access to the previous session.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. `npm test` requires `TEST_DATABASE_URL` to point to a separate migrated and seeded Neon branch and fails clearly if it is absent. Use its direct connection string. `npm run test:unit` runs checks that do not need Postgres. Run `npx playwright test --workers=1` with the app pointed at the test branch.

## Render

`render.yaml` defines one Node web service. Set `DATABASE_URL` and `DATABASE_DIRECT_URL` in Render's Environment settings. Run `npm run db:migrate` against the direct URL before deploying a schema change, and run `npm run db:seed` after directory updates; do not seed on application startup. `/api/health` returns 503 when the database cannot be reached. Render's free tier may spin down while idle.

The directory shows source links, checked dates, and email provenance. A published email is **not** a verified mailbox or permission to contact someone. Founder background is left blank where a source did not establish it. The dataset and research limits are documented in `docs/phase-2.md`.

Founder discovery is documented in `docs/founder-discovery.md`. Research agents return review batches under `data/research/`; validate one with `npm run research:validate -- --file=...`, inspect the dry run with `npm run research:import -- --file=...`, and use `--apply` only after human review. The importer uses the direct Neon connection and never guesses or silently replaces a founder identity.

There is no founder email sending or LLM call yet. Future provider keys must stay in Render environment settings.
