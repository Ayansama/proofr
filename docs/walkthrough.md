# Proofr walkthrough script

Use a fresh browser session and fictional applicant facts. Do not send to a founder.

1. Open the hosted app. Explain that the directory is 50 sourced Indian technology companies and that the workspace is private to this demo cookie.
2. Open Profile. Upload `test-data/synthetic-resume.pdf` or paste its text; show the proposed facts, correct one, then save the confirmed profile. Point out that the raw PDF is parsed in memory and is not stored.
3. Open Matches. Show the ranked list, score reasons, missing founder facts, source links and checked dates. Change one profile interest or preferred city, save, and show the ranking recompute.
4. Select a founder and open the dossier. Explain the distinction between company evidence, founder evidence, and an unverified published contact address. Select **Prepare a draft**.
5. Show the draft's provider label and fact list. Edit the subject and body, save, reload and show the edit persists. Preview a new draft, keep the saved version, then explain that replacement is an explicit separate action.
6. Open **Review test send**. Show that the recipient is fixed to the configured self inbox, the exact saved text appears, and no founder is contacted. Cancel the dialog; the prior Phase 5 real test was already completed and received by the project owner. Do not send another email for this walkthrough.
7. Open Outreach. Save a private note and manual contact status, reload, and show both persist. Explain that a test send does not change the founder contact status.
8. Open a second browser context to show it cannot see the first session's profile or draft. Mention that reset deletes session-owned data, while global rate-limit events remain.

If live model keys are unavailable, use manual profile completion and the visibly labeled template draft. If the database is unavailable, show the health check and the app's error state; do not portray an outage as an empty directory.

The code areas to explain are `src/lib/matching.ts` (deterministic evidence score), `src/lib/draft-generation.ts` (bounded provider cascade and evidence IDs), `src/lib/test-send.ts` (single reservation and idempotency), `src/lib/session.ts` (cookie and isolation), `drizzle/` (versioned schema), and `data/startups.json` (sourced dataset). The principal trade-off is an auditable small dataset and self-only send boundary rather than a large guessed contact list.
