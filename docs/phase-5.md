# Phase 5 review: self-addressed test sends and outreach tracking

## Scope

- Resend HTTPS test send only. `TEST_RECIPIENT` is read on the server, shown before confirmation, and never accepted from the browser. No founder email path exists.
- Confirmation displays the exact saved subject and body. The server requires those values and the saved update timestamp to still match, then stores the exact database snapshot before calling Resend.
- `test_sends.draft_id` has a unique index. A serialized Neon reservation enforces rolling 24-hour session and global limits. The record ID is the Resend `Idempotency-Key`. A draft has one test attempt; the UI disables the control after an attempt. No automatic retry follows a timeout or ambiguous provider response.
- Records distinguish `pending`, `provider_accepted`, `failed`, and `uncertain`. Accepted means Resend accepted the API request, not inbox delivery. Outreach keeps this separate from manual founder contact status and private notes. Test send history and global usage survive demo reset.

## Verification

| Check | Result |
| --- | --- |
| TypeScript | Passed, `npm run typecheck` |
| ESLint | Passed, `npm run lint` |
| Production build | Passed, `npm run build` |
| Neon test branch migration | Passed, `npm run db:migrate:test` |
| Vitest | 14 files passed, 1 skipped; 37 tests passed, 2 skipped, using Node 24 |
| Playwright | 11 passed, serial run against the isolated Neon test app on port 3100 |
| Git diff check | Passed, no whitespace errors |

Tests cover fixed-recipient request validation, cross-session draft access, exact edited snapshot, concurrent reservation and database uniqueness, session and global limits, provider rejection and timeout handling without retry, note and manual-status persistence, disabled repeat control, and 320 px mobile overflow. The existing draft test now accepts either a configured writer or the template fallback.

## In-app browser walkthrough

The confirmation showed the configured self address, exact edited subject and body, and that no founder would be contacted. One click produced `provider_accepted`. Outreach showed the same saved message, an accepted status with delivery not claimed, and actual founder contact status still **Not contacted**. A private note persisted after reload. At 320 px, the page had no horizontal overflow (`scrollWidth` 305). The user separately confirmed the test email arrived in the configured inbox. This is user-reported receipt; the app did not observe a delivery event.

Automatic approval review rejected a second browser send click because it could cause another external email if the guard failed. No second browser send occurred. Concurrent reservation, unique-index, and UI-disabled tests provide the duplicate-prevention evidence.

## Limits and operations

- Apply migration `0009_loose_meltdown.sql` to each target database before enabling this release. Only the Neon test branch was migrated for this phase.
- Resend's shared testing sender can send only to the account address; other test destinations require a verified sender domain.
- A process interruption after reservation can leave a `pending` row. Treat it as uncertain operationally and inspect Resend before taking any action. The app will not resend it.
- The Modern Web Guidance CLI could not fetch its npm package in the sandbox (`ENOTFOUND` and no offline cache); installed Next.js docs, React guidance, accessibility checks, and browser inspection were used instead.
