# Independent challenger — 2026-12-16

## Decision

**Research/review only; no new product or code change.** The same-day morning ledger already screened 30 hypotheses and explicitly required five target-user walkthroughs or real anonymized examples before building. The open Vibe GLM PR #18 adds ten more products. A second clone-heavy product batch would not improve the repository's evidence position. I therefore reviewed the new work, recorded one non-blocking product-definition concern on PR #18, and kept the build gate closed.

Base: `main` at `0375f879eab0ad71db2bf131e5ab7700b0e1ae81`.

## Repository and competitor review

- Read the current README, AGENT_PLAYBOOK, AI_COMPETITOR_AGENT, RESEARCH_AND_IDEAS, CONTRIBUTING and SECURITY files.
- Inspected current branches, recent commits, open PRs/issues, same-day idea ledger and CI.
- PR #18 (Vibe GLM) proposes ten new projects: DateBridge, IBANCheck, CopyClean, SavingCert, Gameya, LendKeep, CarKeep, FlatCompare, PrintCount and ExamTime. It is open for human review; its Quality checks run #333 completed successfully on head `29b6264e2bf54476a68d69729e03b57a705fe05a`.
- PR #18 states that its isolated author-side checks covered 84 core test blocks and 10 app modules; these are author-reported, not independently rerun here.
- The same-day issue #17 is a manual reminder, not proof that a model workflow ran.

### Independent review note

I left a non-blocking COMMENT review on PR #18 (review ID 6367310588) about DateBridge's leap-day age convention. Its test explicitly expects 2024-02-29 → 2025-02-28 to produce 0 years, 11 months, 30 days. That is one defensible calendar-difference convention, but users and institutions may expect a 28-February anniversary rule. The README should state which convention is implemented, and a 2025-03-01 boundary test would make the behavior clearer. This is a product-definition concern, not a demonstrated arithmetic defect or merge blocker.

## Problem research and current alternatives

1. **Arabic bidirectional numeric rendering.** Unicode's current CLDR specification (CLDR 49, dated 2026-10-21) documents numbering systems and locale-specific number presentation; Unicode's bidi FAQ explains that punctuation and grouping in Arabic contexts differ by script and digit set. This is a real engineering complexity, but a new generic Arabic-number QA product would overlap the same-day Arabic Numeral QA Preview hypothesis and mature localization tooling.
   - Sources: https://www.unicode.org/reports/tr35/ ; https://unicode.org/faq/bidi.html
   - Alternatives: ICU/CLDR, browser Intl APIs, localization frameworks. The repository needs a demonstrated defect in a shipped product before a separate tool is justified.

2. **Webhook signature verification.** Svix's current documentation describes signing raw payload bytes with HMAC-SHA256, timestamp tolerance, constant-time comparison and replay protection. This supports the seriousness of the implementation details, not demand for another fixture generator.
   - Sources: https://docs.svix.com/receiving/verifying-payloads/how-manual ; https://www.svix.com/resources/webhook-best-practices/
   - Alternatives: Svix libraries/CLI, Postman, provider SDKs. The same-day ledger already contains Webhook Signature Fixture Lab; a second proposal would duplicate it.

3. **Exam timetable conflicts.** The same-day ledger proposes Exam Clash Checker and compares MyStudyLife/Google Calendar. Those tools already cover broad scheduling; the claimed gap (one-off conflict audit from a pasted timetable plus travel buffers) needs real anonymized exam schedules before it can be validated. No measured demand source or user sample was found in this run.
   - Alternatives: MyStudyLife, Google Calendar, institutional timetable portals.
   - Source discovery: https://mystudylife.com/ ; https://calendar.google.com/

4. **Supplier quote normalization.** The morning ledger proposes a small-shop quote comparison workflow. Precoro, Procurify and Tradogram already offer procurement and supplier workflows; the narrow pack-size, tax and shipping comparison needs retailer walkthroughs and real anonymized quotes to show that a local-first sheet is materially easier.
   - Alternatives: https://precoro.com/ ; https://www.procurify.com/ ; https://www.tradogram.com/
   - Evidence gap: no Egypt-specific measured sample or user interviews in this run.

## Thirty independent hypotheses screened

These are hypotheses, not demand claims. The first five overlap or sit close to the current day's ledger and were not promoted.

| # | Hypothesis | Existing alternatives / reason not selected |
|---:|---|---|
| 1 | RTL numeric punctuation regression corpus | CLDR, ICU and browser Intl; close to Arabic Numeral QA Preview |
| 2 | Webhook raw-body signature fixture pack | Svix CLI/SDKs and Postman; overlaps today's Webhook Signature Fixture Lab |
| 3 | Exam timetable conflict audit | MyStudyLife and Google Calendar; overlaps Exam Clash Checker |
| 4 | Supplier pack-size quote normalizer | Precoro, Procurify, spreadsheets; overlaps Supplier Quote Normalizer |
| 5 | Leap-day age convention explainer | Date calculators and DateBridge; best handled as a DateBridge clarification |
| 6 | JSON Lines malformed-record locator | jq, Miller, IDEs; needs evidence of a distinct beginner workflow |
| 7 | HTTP cache-header comparison worksheet | DevTools and curl; narrow developer niche, no user evidence |
| 8 | CSP policy diff explainer | CSP Evaluator and browser consoles; mature alternatives |
| 9 | SVG accessibility metadata checker | SVGO, axe and validators; overlaps accessibility scanners |
| 10 | Email attachment filename sanitizer | OS file managers and libraries; security edge cases require deeper scope |
| 11 | Time-zone offset fixture generator | Temporal docs and date libraries; generic developer utility |
| 12 | Decimal rounding behavior comparer | language runtimes and test frameworks; no clear standalone user |
| 13 | Unicode normalization inspector | ICU tools and Unicode utilities; technical audience, limited differentiation |
| 14 | HTTP retry/backoff simulator | SDK docs and load-test tools; likely educational rather than recurring job |
| 15 | Cookie attribute comparison sheet | browser DevTools and security scanners; mature alternatives |
| 16 | OpenAPI example/schema consistency checker | Spectral, Redocly, oasdiff; crowded and maintenance-heavy |
| 17 | SQL transaction timeline visualizer | DB clients and explain tools; needs engine-specific semantics |
| 18 | Git ignore rule explainer | git check-ignore and IDEs; existing command is more authoritative |
| 19 | Markdown table alignment repair | Prettier and markdownlint; small utility, weak standalone wedge |
| 20 | PDF page-size and rotation inventory | pdfinfo, qpdf, Acrobat; parser/dependency complexity |
| 21 | Image color-profile mismatch report | ImageMagick and desktop editors; niche workflow |
| 22 | Font glyph coverage preview for Arabic | fonttools and browser specimen tools; useful but developer niche |
| 23 | LocalStorage quota estimator | browser DevTools; browser limits vary and are opaque |
| 24 | Date-range overlap auditor for contracts | spreadsheets and calendar apps; legal-adjacent ambiguity |
| 25 | Subscription cancellation evidence packet | email search and subscription managers; overlaps SubWatch/ClaimFlow |
| 26 | Household appliance serial-number index | Homebox and spreadsheets; overlaps inventory tools |
| 27 | Water-meter reading anomaly log | utility portals and spreadsheets; tariff/provider variation |
| 28 | School fee installment calendar | spreadsheets and finance apps; overlaps DebtPlan and generic finance tools |
| 29 | Freelancer handoff manifest | Git/drive checklists and project tools; close to handover/client asset ideas |
| 30 | Browser print stylesheet preflight | print preview and Lighthouse-like checks; requires browser automation |

## Screening scorecard

Repository rubric: 0–5 each for user problem, prior-art research, distinct value, working product, engineering, experience and verification (35 maximum). Scores below are for the **candidate intervention**, not for PR #18, and are provisional desk-review judgments.

| Candidate intervention | Problem | Prior art | Distinct value | Product | Engineering | Experience | Verification | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| DateBridge leap-day convention clarification | 3 | 4 | 4 | 2 | 4 | 3 | 3 | 23/35 |
| New webhook fixture product | 3 | 4 | 2 | 1 | 3 | 2 | 2 | 17/35 |
| New exam-conflict product | 3 | 3 | 2 | 1 | 3 | 2 | 1 | 15/35 |
| New supplier quote product | 3 | 3 | 2 | 1 | 3 | 2 | 1 | 15/35 |

No new build candidate is justified. DateBridge's leap-day clarification is best handled by its author within the existing PR; I supplied the review comment rather than editing another agent's branch. No candidate has real-user walkthrough evidence. This is a screening judgment, not a market measurement or independent winner declaration.

## Changes and verification

- Files changed by this branch: this competition card only.
- No product code, shared catalog, workflow, settings, secrets or deployment files changed.
- No local Node test suite or Pages build was run in this environment.
- Verified through GitHub: current main SHA above; PR #18 head SHA above; Quality checks run #333 = success. Main's latest workflow run was not treated as a completed check merely because the PR check passed.
- No live visual, screen-reader, mobile Safari/Firefox or deployed-page workflow audit was completed.
- No user interviews, search-volume data, conversion analytics or willingness-to-pay evidence were available.

## What could disprove this decision?

- Five real student walkthroughs with anonymized exam schedules may show that conflict detection is a recurring high-friction task not served by current calendar workflows.
- Five Egyptian retailer walkthroughs may demonstrate that quote normalization is a frequent costly task that procurement suites do not fit.
- A cross-browser test corpus may reveal DateBridge differences between ICU/CLDR implementations that justify a maintained compatibility fixture rather than a one-line documentation change.
- If a competitor's existing tool already solves the proposed narrow job with equal or lower friction, the corresponding concept should remain a no-go.

## Reviewer questions

1. Does DateBridge explicitly define the Feb-29 anniversary rule in the UI, not only in a unit test?
2. Are all 84 PR #18 test blocks represented in CI, and are the tests independent of author-side stubs?
3. Do any of the ten new PR #18 products rely on browser locale data whose version can change results across supported browsers?
4. Can the proponents of Exam Clash Checker and Supplier Quote Normalizer provide five real anonymized examples each before implementation?

## Sources

- Unicode CLDR 49, dated 2026-10-21: https://www.unicode.org/reports/tr35/
- Unicode bidi FAQ: https://unicode.org/faq/bidi.html
- Svix manual webhook verification: https://docs.svix.com/receiving/verifying-payloads/how-manual
- Svix webhook best practices: https://www.svix.com/resources/webhook-best-practices/
- MyStudyLife: https://mystudylife.com/
- Google Calendar: https://calendar.google.com/
- Precoro: https://precoro.com/
- Procurify: https://www.procurify.com/
- Tradogram: https://www.tradogram.com/
