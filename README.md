# Proofr

Proofr is a private workspace for finding relevant Indian startup founders and preparing thoughtful outreach. It brings a sourced company directory, profile matching, draft writing, and outreach tracking into one guided workflow.

## Local runtime

Proofr uses Node.js 24.22.3. Run `npm ci` (including development dependencies), then `npm run runtime` to verify the project runtime and `npm run dev` to start the app. The project installs its own Node executable, which npm scripts select automatically even if the terminal's bare `node` command points to an older system version. Use npm scripts for development, builds, tests, and database commands. Restart any server that was already running before this installation.

For deployment, the `engines.node` setting requires Node 24; `.node-version` and `.nvmrc` pin the tested version. A production install that omits development dependencies must provide Node 24 through its hosting environment.

## Features

- Browse a curated directory of 50 Indian technology companies and founders, with source links and checked dates.
- Build a profile from a text PDF, pasted resume text, or manual entry, then review the extracted facts before saving.
- See ranked founder matches with the specific profile and company signals behind each score.
- Generate and edit personalized outreach drafts using Groq or Gemini when configured, with a factual template fallback. Preview a replacement before changing a saved draft.
- Send a limited test email to a server-configured address through Resend. The app does not send email to founders.
- Track founder contact status and private notes separately from test email results.
- Work in an isolated demo session and reset its private data when finished.

## Architecture

- **Interface:** Next.js App Router, React, TypeScript, and Tailwind CSS. Pages in `src/app/` use components in `src/components/` for the profile, directory, matches, drafts, and outreach views.
- **Server:** Next.js route handlers in `src/app/api/` manage sessions, profile extraction, matching, drafts, test sends, and outreach. Domain logic lives in `src/lib/`.
- **Data:** Neon Postgres stores the curated directory and session-scoped profiles, drafts, notes, and send records. Drizzle ORM defines the schema in `src/db/schema.ts`; migrations live in `drizzle/`, and directory seed data lives in `data/startups.json`.
- **Integrations:** Groq and Gemini optionally extract profile facts and write drafts. Resend handles self-addressed test emails. Provider credentials and the fixed test recipient are configured on the server.
- **Flow:** A visitor confirms a profile, reviews evidence-based founder matches, prepares and edits a draft, optionally sends a test copy, and records manual outreach progress. An HttpOnly session cookie identifies the visitor's private data.
