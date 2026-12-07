# Proofr

A startup outreach workspace for the Proofr internship assignment. The local Phase 6 checkpoint provides isolated demo sessions, a sourced directory of 50 Indian technology companies and founders, resume intake, confirmed profiles, explainable matching, editable drafts, self-addressed test-send safeguards, and manual outreach tracking. The [Phase 6 review](docs/phase-6.md) distinguishes local verification from the pending hosted deployment.

The product method, dataset limits, and deployment design are in [`docs/methodology-draft.md`](docs/methodology-draft.md), [`docs/architecture-and-data.md`](docs/architecture-and-data.md), and [`docs/cost-worksheet.md`](docs/cost-worksheet.md). [`docs/walkthrough.md`](docs/walkthrough.md) is a short demo script. The assignment also requires a separate public Google Doc; the local draft is not that submission link.

## Stack

Next.js, TypeScript, Tailwind CSS, Drizzle ORM, Zod, Neon Postgres, Vitest, and Playwright. One Railway Node service hosts the UI and API routes.

## Local setup

1. Use Node.js 24 and run `npm ci`.
2. Create a Neon Postgres database. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the pooled Neon URL and `DATABASE_DIRECT_URL` to its direct URL. Never commit this file.
3. Run `npm run db:migrate` with `DATABASE_DIRECT_URL` set. The migrations are checked into `drizzle/`.
4. Run `npm run db:seed` to import the 50 directory records from `data/startups.json`. This is an explicit, repeatable operation; app startup does not seed.
5. Optionally set `GROQ_API_KEY` and `GROQ_MODEL`, plus `GEMINI_API_KEY` and `GEMINI_MODEL`. Extraction tries Groq, then Gemini, then manual entry. Drafting tries Groq, then Gemini, then a labeled template. Resume text and draft facts are sent to configured providers. Use synthetic data for local checks.
6. Run `npm run dev` and open `http://localhost:3000`.

Each browser receives an opaque, HttpOnly, same-site cookie. Only its SHA-256 hash is stored in Postgres. Sessions expire after 14 days. “Reset my demo” deletes the session and its private rows. A cleared cookie loses access to the previous session.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. `npm test` requires `TEST_DATABASE_URL` to point to a separate migrated and seeded Neon branch and fails clearly if it is absent. Use its direct connection string. Run `npm run db:migrate:test` before the database tests. `npm run test:unit` runs checks that do not need Postgres. Run `npx playwright test --workers=1`; its app uses the test branch on port 3100. `test-data/synthetic-resume.pdf` is a fictional sample for the upload journey.

## Railway

The existing service is [Proofr on Railway](https://proofr-production.up.railway.app/). Railpack reads `.node-version` to use Node 24 and detects the build and start scripts in `package.json`. Set `DATABASE_URL` to the pooled Neon URL and `DATABASE_DIRECT_URL` to the direct URL in Railway's service variables; keep all other keys there as secrets. Run `npm run db:migrate` against the direct URL before deploying a schema change, and run `npm run db:seed` explicitly after directory updates. Do not seed on application startup. Set the Railway health-check path to `/api/health`; that route returns 503 when the database cannot be reached. A 503 means the hosted journey is unavailable until the connection is repaired.

The directory shows source links, checked dates, and email provenance. A published email is **not** a verified mailbox or permission to contact someone. Founder background is left blank where a source did not establish it. The dataset and research limits are documented in `docs/phase-2.md`.

Founder discovery is documented in `docs/founder-discovery.md`. Research agents return review batches under `data/research/`; validate one with `npm run research:validate -- --file=...`, inspect the dry run with `npm run research:import -- --file=...`, and use `--apply` only after human review. The importer uses the direct Neon connection and never guesses or silently replaces a founder identity.

Profile import accepts a text PDF up to 5 MB, pasted text, or manual facts. A scanned PDF requires manual entry. The uploaded file is parsed in memory and never stored; extracted text is held until the profile is confirmed, then cleared. The matching score is a weighted evidence signal, not a probability or a hiring prediction. Missing founder facts contribute no points. See `src/lib/matching.ts` for the weights and rules.

Groq and Gemini extraction calls are available when their API keys and model IDs are configured. Provider output is validated with Zod and must be reviewed by the visitor. There is no founder email sending. Keep provider keys in environment settings, never in the repository.

## Drafts

From Matches, choose **Prepare a draft**. The draft editor shows the saved subject, message, generation provider, and the facts supplied to the writer with founder/company source links. Save edits before leaving. **Preview a new draft** keeps the saved version intact; **Replace saved draft** explicitly applies the preview. A changed profile or founder record marks an old draft as stale, while its original evidence snapshot remains visible. Groq and Gemini each receive one eight-second attempt before the template fallback. Evidence IDs are checked against supplied facts, but the visitor must still review every claim. Draft generation is capped at 10 per session and 100 globally in a rolling 24-hour window by default; `DRAFT_SESSION_LIMIT` and `DRAFT_GLOBAL_LIMIT` can override those limits. Usage stays counted globally after a demo reset.

For an isolated local walkthrough, run `node scripts/run-test-app.mjs` after setting `TEST_DATABASE_URL`; it starts on port 3100 and points the app at the test branch. This requires a Node version supported by the installed Next.js toolchain. `src/lib/draft-live.test.ts` runs only with `LIVE_DRAFT_SMOKE=1` and uses fictional facts to check each configured provider independently.

## Test sends and outreach

Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `TEST_RECIPIENT` on the server. The confirmation screen displays the fixed test recipient and exact saved subject/body. Browser requests cannot select a recipient. A database record reserves one attempt per draft before the HTTPS call, with a unique draft constraint and a matching Resend idempotency key. The recipient and message snapshot remain in the record even if the draft changes. A provider-accepted response means Resend accepted the request, not that it reached the inbox. Rejections are failed; timeouts and ambiguous responses are uncertain. The app does not retry automatically. Test sends are capped at 3 per session and 30 globally in a rolling 24-hour window by default. Override with `TEST_SEND_SESSION_LIMIT` and `TEST_SEND_GLOBAL_LIMIT`; the global count survives a demo reset.

Outreach tracks private notes and a manual founder contact status independently of test send state. A test send never changes founder contact status. With Resend's shared `onboarding@resend.dev` sender, the test recipient must be the Resend account address; use a verified sender domain for other recipients. Apply the Phase 5 migration to each target database before enabling the UI.
