# Phase 2 directory review

Checked 6 December 2026. The directory contains 50 Indian technology companies and one named founder per company. Selection favors companies whose products involve software, data, APIs, AI, robotics, or other technical work relevant to internships. The records are in [`data/startups.json`](../data/startups.json); each includes a company and founder evidence URL, a checked date, and a reason for inclusion. Sector and city are research labels, not verified hiring claims.

The first research pass used public company pages, investor pages, press releases, and a few third-party profiles. A spot check replaced weak generic results with direct evidence for PhonePe, CRED, Zeta, Skyroot, Yulu, Zetwerk, and GreyOrange. It also corrected Whatfix from the late Khadim Batti to [current co-founder and CEO Vara Kumar](https://website.whatfix.com/newsroom/press-releases/whatfix-names-co-founder-vara-kumar-as-chief-executive-officer/); the seed removes that specific stale founder row. Some records still have broad company pages or third-party sources; a link supports the cited founder identity where checked, but this directory is not a guarantee of current employment, active hiring, or a reachable email. Sourced background is present for **16 of 50** founders. The other 34 backgrounds and missing locations are shown as unknown.

## Email research sample

The bounded sample searched public pages for founder names paired with company domains. No address was guessed from a name pattern or obtained from a paid enrichment service. Two specific addresses were found in published documents: Harshil Mathur in a [Shiprocket document](https://sr-website-01.shiprocket.in/sr-website/25-1A6zq1.pdf#page=27) and Geetha Manjunath in a [Government of India exhibitor directory](https://msh.meity.gov.in/assets/Broucher/G20_DIA_SUMMIT_2023_Exhibitor_Directory_v3.pdf#page=85). The dataset stores each address and exact source separately from founder match information. Both are marked `public_unverified`: syntax and company domain are plausible, but mailbox delivery and consent are unknown. Searches for Abhinav Asthana and Tanmai Gopal did not yield a confidently published founder-specific address in the sample; their email fields remain empty. No emails were sent.

## Verification

- `npm run db:migrate` and `npm run db:seed` succeeded on the isolated Neon test branch and the app branch. Repeating the seed did not create duplicate companies or founders.
- `npm test`: 13 tests passed with the final schema and dataset.
- `npm run typecheck`, `npm run lint`, and `npm run build` passed with the final code.
- `npx playwright test --workers=1`: 7 tests passed against the isolated test branch with the final code. Screenshots: `test-results/founder-detail.png` and `test-results/directory-mobile.png`. The tests allow a longer wait for Neon cold starts while retaining explicit loading, error, and result assertions.
- In-app browser walkthrough: passed in a fresh local app tab. The directory displayed 50 companies. Searching for Whatfix showed Vara Kumar and the founder detail page showed its background, source links, checked date, and explicit missing-email status. An unmatched search showed the empty state. Applying the Bengaluru filter returned 25 companies at `/discover?q=&sector=&city=Bengaluru`. A narrow viewport had no horizontal overflow; desktop layout was also inspected.

Phase 3 is out of scope until the user reviews and approves this phase.
