# Founder discovery and public contact provenance

This is the research playbook for extending the 50-company directory. The goal is a small, defensible dataset, not an indiscriminate scrape. Government portals establish that an entity exists or has a recognition record; they do not prove that a director is a founder. Founder identity, current role, background, funding, and contact channels each need their own evidence.

## Source ladder

1. **Legal and recognition discovery.** Start with [MCA Company Master Details](https://mcacdm.nic.in/company-master-details) for the legal name, status, state, industry classification and company identifiers. Use MCA's [View Public Documents guidance](https://www.mca.gov.in/MCA21/dca/WebHelp/Help_MCA21_English.pdf#page=35) when a filing is needed; expect a captcha and possible document fees. Use [Startup India's DPIIT validation page](https://www.startupindia.gov.in/content/sih/en/startupgov/validate-startup-recognition.html) and [NSWS Startup Recognition by DPIIT](https://www.nsws.gov.in/portal/approval-details/ministry-of-commerce-and-industry/dpiit/startup-recognition-by-dpiit) to check recognition claims. A CIN, director listing or DPIIT certificate is an identity signal, not proof of founder status.
2. **Founder and role evidence.** Prefer the company's own team, governance, investor-relations, annual-report or prospectus pages. For listed companies, use company-hosted SEBI, BSE or NSE filings. Use accelerator, university, conference or investor pages as corroboration. Keep historical founder status separate from a current title.
3. **Funding-led discovery.** Monitor company and investor announcements first. Use funding trackers and startup publications such as [StartupFeed's funding section](https://startupfeed.in/category/funding-deals/) to find candidates, then trace each candidate back to a company announcement, filing or investor release. A funding article is a lead, not final proof.
4. **Public contact channels.** Check the company's contact, press, partnerships and leadership pages; public event or accelerator documents; and official announcements. Store an exact published address only when the source displays it. A contact form or `press@`/`partnerships@` inbox is a valid organizational route. Never generate `firstname@domain`, copy a personal address from an unrelated profile, or treat a provider's guessed pattern as evidence.

Reddit and practitioner blogs are useful for discovering search paths. For example, discussions describe manually combining LinkedIn, Product Hunt and public spreadsheets, while other practitioners warn that stealth startups may have no domain and that founder titles change as companies grow. These posts are workflow hints only; they must never be used as proof of a founder's identity, current role or email. Treat a search-provider result as a candidate that still needs a source and a separate verification state.

## Evidence rules

- Use at least one direct source for founder identity. Use a second source when the role is current, the company has changed names, or the sources disagree.
- Record the exact claim, URL, and `checkedAt` date. Do not turn a director listing into a founder claim without another source.
- Keep `founderIdentityVerified`, `currentAssociation`, and `emailStatus` separate. A published address is not a confirmed mailbox.
- If a source is blocked, stale, or only a search snippet, mark the row `needs_review`; do not silently promote it to verified.
- No outreach is sent during research. Phase 5's self-only test send remains the only allowed send in this assignment.

## Review batch format

Give Gemini or another research agent a batch of existing slugs and require this shape:

```json
[
  {
    "slug": "existing-company-slug",
    "founderName": "Exact existing founder name",
    "founderIdentityVerified": true,
    "currentAssociation": "current",
    "founderRole": "Current role or Founder",
    "founderBackground": "Only directly sourced facts, or null",
    "founderSource": "https://direct-founder-identity-source.example",
    "roleSource": "https://direct-current-role-source.example",
    "backgroundSources": ["https://source-for-background.example"],
    "checkedAt": "YYYY-MM-DD",
    "email": null,
    "emailSource": null,
    "emailStatus": "not_found",
    "reviewNotes": "Contradictions or unresolved gaps"
  }
]
```

`emailStatus` may be `not_found`, `public_unverified`, `domain_checked`, or `confirmed`. The importer never invents an address, and it never clears an existing address when a later batch reports `not_found`; that requires a human review decision.

## Implemented review gate

The repository now includes a validator and a safe Neon importer:

```text
npm run research:validate -- --file=data/research/founder-batch-1.reviewed.json
npm run research:import -- --file=data/research/founder-batch-1.reviewed.json
npm run research:import -- --file=data/research/founder-batch-1.reviewed.json --apply
```

The first import command is a dry run. `--apply` is required for a database write and uses `DATABASE_DIRECT_URL`. The validator rejects duplicate slugs, unknown companies, silent founder identity changes, non-HTTPS evidence, and emails without a direct source. The current reviewed batch is stored at `data/research/founder-batch-1.reviewed.json` and has not been imported into Neon.

## Measuring the cost per 1,000 founders

Measure a real sample rather than claiming a database-wide rate. For each row, record research minutes, paid lookup credits, public email found, mailbox verification result, and unresolved status. Then report:

```text
estimated cost per 1,000
= 1,000 × (average research hours per founder × labor rate
          + average paid lookup cost per founder
          + average verification cost per founder)
```

Report labor, paid tools, and unverified addresses separately. The assignment asks for the cost model per 1,000 founders; it does not require importing 1,000 founders into the demo database.
