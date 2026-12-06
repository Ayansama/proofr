# Phase 4 draft review

Checked 6 December 2026. This checkpoint adds per-session, editable founder drafts. The generator receives confirmed profile facts, sourced founder and company facts, and the displayed match reason. It tries Groq, then Gemini, then a visibly labeled template. Each provider gets one bounded request. Structured output must pass Zod validation, and cited evidence IDs must belong to the supplied facts. Prose still requires human review; these checks do not prove every claim is true.

Drafts retain the facts and citations used when they were generated. A profile or directory change flags the saved draft as stale. Regeneration creates a separate preview; the saved subject and body remain intact until the visitor explicitly replaces them. Initial creation and replacement use database conflict/version guards so a late response cannot overwrite an intervening edit. Rolling 24-hour session and global generation limits are stored in Neon; reset does not erase the global usage record. No email sending is implemented in this phase.

## Verification

- Applied versioned migrations 0005–0008 to the isolated Neon test branch with `npm run db:migrate:test`.
- `npm run typecheck`, `npm run lint`, and `npx.cmd -y node@22 node_modules\next\dist\bin\next build --webpack` passed.
- `npx.cmd -y node@22 node_modules\vitest\vitest.mjs run`: 12 test files passed, 1 skipped; 34 tests passed, 2 skipped. Coverage includes provider failure and timeout, fallback, evidence validation, ownership, edits, stale snapshots, generation limits, and reset behavior.
- With `LIVE_DRAFT_SMOKE=1`, two synthetic live tests passed independently against the configured Groq and Gemini models. The generated text was reviewed for unsupported school, residence, work, and hiring claims. Model behavior can vary on later requests.
- `npx.cmd -y node@22 node_modules\@playwright\test\cli.js test --workers=1`: 10 tests passed against the isolated test app, including draft generation, edit persistence, cache, preview, replacement, session isolation, and mobile layout.
- In-app browser: reopened an isolated synthetic profile and draft, edited the subject, saved, refreshed and saw the edit persist. A Groq preview appeared separately; choosing **Keep saved draft** preserved the edit. A second preview followed by **Replace saved draft** updated the saved subject, body, provider, and referenced facts. At 320 px viewport width, the draft and evidence panel remained usable with no horizontal overflow (`scrollWidth` and `clientWidth` were both 305 px). A separate in-app walkthrough with provider keys disabled showed the labeled template fallback.

## Limits

- Founder facts depend on the Phase 2 source dataset, whose links and freshness require continued review.
- The live model checks used fictional profile data. A visitor must review all wording before any future test send.
- This checkpoint has not been deployed to Render. Test sending and outreach tracking belong to Phase 5 after approval.
