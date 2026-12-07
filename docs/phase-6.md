# Phase 6 review: recording-inspired workspace and submission handoff

Checked 7 December 2026. The local app now follows the supplied Mapped recording's broad journey while retaining Proofr's own branding and factual limits: centered resume intake, a private dashboard, a compact left rail, a searchable ranked founder table with sourced dossier, a split draft editor with evidence, and a manual-status outreach board. Mobile layouts stack the panes and board. The dashboard reads actual session records; it does not show fabricated activity. A self-addressed test send never marks a founder contacted.

## Local verification

| Gate | Result |
| --- | --- |
| TypeScript | Passed, `npm run typecheck` |
| ESLint | Passed, `npm run lint` |
| Production build | Passed, `npm run build` (Node toolchain; sandbox required escalation for generated `.next` writes) |
| Isolated Neon migration | Passed, `npm run db:migrate:test` |
| Cumulative Vitest | 15 files passed, 1 skipped; 42 tests passed, 2 skipped, using bundled Node 24 after the proxy fix |
| Full Playwright | 13 passed, serial run against isolated Neon test app on port 3100; the 3 tracking/test-send cases passed again after the proxy fix |
| Founder research validator | Passed, five reviewed rows |
| Git whitespace check | Passed, `git diff --check` |

The added Playwright journey confirms profile save; dashboard profile state; ranked result, company source, and dossier; draft preparation, edit and reload; test-send confirmation and cancellation without sending; manual tracking save and reload. An outage test makes the dashboard show an error rather than false zero counts. Existing coverage checks cross-session isolation, reset, source links, draft preview/replace, request tampering, test-send guardrails, and 320 px page overflow.

## Visual review

- [Centered profile intake](evidence/profile-desktop.png): upload, pasted text, and manual facts remain visible in a clear two-step flow.
- [Ranked founder dossier](evidence/matches-dossier-desktop.png): search and city filter sit above a compact table; the adjacent dossier shows match reasons and source links.
- Draft editor, desktop and mobile: saved list, editor, and fact evidence keep the message and citations together. At 320 px, panes stack without page overflow. The browser tests cover these layouts; the screenshots are omitted from the public evidence because they displayed the configured private test recipient.
- [Manual outreach board, mobile](evidence/outreach-board-mobile.png): status columns stack and a saved follow-up card shows its note. Counts come from records. The screenshot shows no self test recorded for that draft.

The local screenshots were captured by Playwright. The in-app browser was unavailable to this chat, so the deployed visual checks used a headless browser run and inspected screenshots instead.

## Hosted and submission gates

The actual target is the existing [Railway service](https://proofr-production.up.railway.app/), with source repository `https://github.com/Ayansama/proofr.git`. The first deployment lacked `DATABASE_URL`; the owner added it. A disposable session proved the local direct Neon URL reached the same database as Railway. That database had only migrations `0000`–`0004`, so I applied the remaining checked-in migrations `0005`–`0009` through the direct URL and verified 10 journal entries, draft and test-send tables, and 50 directory records. The deployed proxy initially rejected same-site outreach PATCH requests; commit `7692df4` corrected the origin check while retaining cross-site rejection.

The hosted synthetic browser journey now passes: health 200, 50 directory records, confirmed profile, ranked founder and source, prepared and edited draft, test-send review and cancellation, manual tracking save and reload, fresh-session isolation, and reset. It sent no email. At 320 px, the hosted outreach page had no horizontal overflow and Tab reached a visible link. [Hosted dashboard](evidence/hosted-dashboard-desktop.png), [hosted founder dossier](evidence/hosted-matches-desktop.png), and [hosted mobile outreach board](evidence/hosted-outreach-mobile.png) were captured and inspected. These screenshots contain only fictional test-session data. The scripted hosted check is in `scripts/hosted-smoke.mjs` and requires explicit environment flags to run. A separate synthetic profile remained accessible through its original cookie after Railway deployed commit `4fec7b7`; that profile was then reset.

The separate methodology content is drafted in [methodology-draft.md](methodology-draft.md) using the brief's nine required headings. [The architecture note](architecture-and-data.md), [cost worksheet](cost-worksheet.md), and [walkthrough script](walkthrough.md) are ready. The owner chose to create the Google Doc independently, so its public link and access check remain with the owner. The ten-founder email audit found four exact published addresses in primary company or exchange documents, zero mailbox verifications, and zero addresses approved for internship outreach. The worksheet separates observed yield from illustrative labor and cash scenarios.

## Remaining limits

The directory is a 50-company curated snapshot; only 16 founder backgrounds are sourced. The rank is lexical evidence overlap and may miss semantic matches. Draft text still requires human judgment. The app has no real-founder send path, live hiring feed, production accounts, or bounce loop. A free-service idle cold start was not separately timed. The single Phase 5 test email was previously confirmed received by the project owner; it was not repeated in Phase 6. The public Google Doc link and its access check remain the owner's handoff step.
