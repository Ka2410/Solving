# Product opportunity screen — 2026-12-19

## Scope and evidence standard

This is a fresh screening pass, not a claim of customer validation. The current `main` tree has 92 project directories. Ideas were screened against the visible project names and the 2026-12-18 open proposal/review PRs (#22 and #23); adjacent concepts were downgraded or rejected where an existing project already covers the job. Scores are prioritization hypotheses, not market-size estimates.

Scoring: six dimensions, each 1–5, total /30: pain/frequency, evidence of an existing workflow, differentiation, feasible MVP, reachable audience, and maintenance/privacy risk (5 = favorable). A high score does not authorize shipping without user/problem validation.

## 30 fresh hypotheses

| # | Area | Product hypothesis | Existing overlap / main risk | Score |
|---:|---|---|---|---:|
| 1 | Personal finance | **Renewal Ledger** — manual recurring-payment price history, next renewal forecast, annualized cost and trial-to-paid dates; local-only, no bank link | Subby, Bobby, Rocket Money and Renewlet already track recurring payments; wedge must be price-change history and Egyptian EGP/manual workflow | 25 |
| 2 | Small business | **MOQ Break-even** — compare supplier minimum-order quantities against storage, spoilage and cash tied up | ShelfPrice/PackValue and proposed quote tools are adjacent; needs a narrow perishables workflow | 24 |
| 3 | Household/admin | **Move-in Photo Index** — timestamped room/fixture photo checklist with captions and exportable handover index | Handover and ClaimFlow overlap with records; focus only on photo-to-room evidence indexing | 24 |
| 4 | Education | **Assignment Load Balancer** — distribute weekly study blocks from deadlines and estimated effort without cloud accounts | Jadwali/Revision Plan overlap; needs a workload balancing algorithm, not another calendar | 23 |
| 5 | Privacy/data portability | **Export Receipt** — generate a human-readable manifest and checksum list for a folder before sharing or archiving | DataPort/ReceiptVault Lite adjacent; narrow to provenance and integrity receipt | 23 |
| 6 | Accessibility | **Keyboard Path Recorder** — guided manual checklist to document keyboard-only completion of a web flow | AccessMap/ContrastLab cover accessibility; avoid claiming automated WCAG certification | 23 |
| 7 | Small business | **Cash Float Planner** — calculate opening till denominations from expected cash transactions and target change reserve | Qafla counts closing drawer; this is pre-shift denomination planning | 22 |
| 8 | Household/admin | **Appliance Filter Calendar** — schedule filter replacements by usage interval and keep part-size notes | HomeCare may overlap; needs evidence of distinct appliance/consumable workflow | 22 |
| 9 | Personal finance | **Installment Due-Date Buffer** — map installment dates against a user-entered income calendar and show tight weeks | Real Installment/Paycheck Egypt adjacent; must not imply credit advice | 22 |
| 10 | Education | **Lab Submission Packager** — build a local checklist and file manifest for code, screenshots and report deliverables | UploadReady/LaunchCheck adjacent; focus on academic lab rubric mapping | 22 |
| 11 | Consumer | **Return Window Calendar** — manually track purchase date, policy source and last return date | ClaimFlow overlaps; only proceed if policy-source and deadline workflow is genuinely distinct | 21 |
| 12 | Small business | **Delivery Zone Margin** — compare order margin after delivery fee by zone and minimum basket | Hassalty/Commute EG adjacent; needs merchant-specific workflow | 21 |
| 13 | Household/admin | **Water Tank Refill Log** — record refill date, volume and household usage to estimate next refill | WaterBill EG measures bills, not physical refill planning | 21 |
| 14 | Privacy | **Redaction Checklist** — identify common personal-data fields to inspect before sharing a document; user performs redaction | Stamp My Copy/UploadReady adjacent; cannot promise complete detection | 21 |
| 15 | Education | **Citation Coverage Map** — map report claims to source URLs and mark unsupported paragraphs | No direct project match; overlaps reference managers; must avoid pretending to verify source truth | 21 |
| 16 | Accessibility | **Plain Language Diff** — compare original and simplified text while preserving headings and key terms | TextDiff/Arabic Rescue adjacent; needs careful meaning-preservation caveat | 20 |
| 17 | Small business | **Shift Handover Exceptions** — list unresolved stock/cash/service exceptions for next shift | ShiftLog/Qafla overlap; scope only exception ownership and acknowledgement | 20 |
| 18 | Household/admin | **Shared Tool Checkout** — record borrowed household tools, borrower, due-back date and condition | Handover adjacent; low differentiation | 20 |
| 19 | Consumer | **Warranty Proof Completeness** — checklist whether receipt, serial, seller and warranty terms are captured | ClaimFlow/HomeCare overlap; likely duplicate | 19 |
| 20 | Education | **Prerequisite Gap Planner** — identify missing prerequisite topics from a user-provided course outline | Revision Plan/Jadwali adjacent; needs curriculum mapping data | 19 |
| 21 | Privacy | **Local File Retention Timer** — create a review list for exports/downloads with user-chosen deletion dates | DataPort/RestoreProof adjacent; browser cannot delete arbitrary files | 19 |
| 22 | Personal finance | **Cash Envelope Reconciler** — compare planned category envelopes with actual manual cash entries | Existing budgeting/expense apps abundant; no clear portfolio wedge | 18 |
| 23 | Small business | **Invoice Field Checklist** — preflight mandatory fields before sending an invoice | LatePay/ChequeBook adjacent; local legal rules vary | 18 |
| 24 | Accessibility | **Color Pair Notebook** — save tested foreground/background pairs and context notes | ContrastLab directly overlaps; reject as duplicate | 17 |
| 25 | Household/admin | **Cleaning Rotation Fairness** — distribute recurring chores by effort and household availability | HomeCare adjacent; low urgency and crowded category | 17 |
| 26 | Education | **Flashcard Coverage Audit** — detect topics with no revision cards from a syllabus checklist | Revision Plan adjacent; needs content quality safeguards | 17 |
| 27 | Privacy | **Consent Scope Register** — record which files were shared with whom and for what purpose | TrustCheck/ReceiptVault adjacent; could become sensitive personal data | 16 |
| 28 | Small business | **Supplier Contact Change Log** — track changes in bank/payment details and require independent verification notes | Fraud risk and operational complexity; must not imply verification | 16 |
| 29 | Consumer | **Travel Document Expiry Pack** — group passport/visa/insurance expiry reminders | Passport-EG proposed in PR #22; direct overlap, reject pending PR outcome | 15 |
| 30 | Developer | **CSP Policy Explainer** — compare a page's declared CSP with referenced local assets and explain blocked resources | QueryGuard/SchemaSentry adjacent; security correctness needs expert review | 15 |

## Top 10 shortlist

1. **Renewal Ledger (25/30).** A focused local-first ledger for recurring price drift, renewal dates, trial conversion and annualized cost. Search intent: subscription renewal tracker, track subscription price increases, متتبع الاشتراكات وتجديد الخدمات. The category is already served; only build if the price-history and manual EGP-first workflow are materially clearer than existing trackers.
2. **MOQ Break-even (24/30).** Translate minimum order quantity into cash tied up, storage cost and spoilage break-even. Search intent: minimum order quantity calculator, MOQ cost calculator, حساب الحد الأدنى للطلب.
3. **Move-in Photo Index (24/30).** A structured index of handover photos by room, fixture and defect, with a printable manifest. Search intent: apartment inspection photo checklist, move in inventory checklist.
4. **Assignment Load Balancer (23/30).** Convert deadlines and estimated effort into a feasible weekly workload, highlighting overload rather than just listing tasks. Search intent: assignment workload planner, study workload calculator.
5. **Export Receipt (23/30).** A local manifest with file names, sizes and SHA-256 checksums for a handoff/archive. Search intent: file checksum manifest generator, folder export inventory.
6. **Keyboard Path Recorder (23/30).** A human-led evidence worksheet for recording keyboard-only steps and failures. Search intent: keyboard accessibility testing checklist.
7. **Cash Float Planner (22/30).** Plan opening denominations from expected transaction mix and target change reserve. Search intent: cash float calculator, till float denominations.
8. **Appliance Filter Calendar (22/30).** A small consumable-replacement ledger, only if it avoids duplicating HomeCare.
9. **Installment Due-Date Buffer (22/30).** A calendar cash-flow view, not a loan recommendation or affordability verdict.
10. **Lab Submission Packager (22/30).** A rubric-driven local deliverables manifest, subject to differentiation from UploadReady and LaunchCheck.

## Competitor evidence for the strongest candidate

Renewal Ledger has a real category, but a crowded one:

- [Rocket Money recurring bills and subscriptions](https://help.rocketmoney.com/en/articles/2185531-managing-your-bills-and-subscriptions) detects recurring charges from connected bank/card accounts and supports manual additions. Its upcoming/calendar views are described in its help material.
- [Subby on Google Play](https://play.google.com/store/apps/details?id=com.slapp.subby) supports manual subscription entry, reminders, recurring spend summaries and local/device-oriented use without bank login; some import features are paid.
- [Bobby on the App Store](https://apps.apple.com/us/app/bobby-track-subscriptions/id1059152023) supports custom subscriptions, fixed-cost overview and due notifications.
- [Renewlet](https://github.com/zhiyingzzhou/renewlet) is a self-hosted open-source ledger with renewal reminders, budgets, import/export and multiple notification channels.

These sources demonstrate existing solutions, not unmet demand. A clone would fail the differentiation bar. The only plausible wedge is a deliberately small browser tool with manual entry, EGP-first totals, price-change timeline, trial conversion date and portable JSON/CSV, with no bank connection and honest browser-local storage limitations. This requires interviews or observed user examples before implementation.

## Discovery decision

**Do not ship a new project in this cycle.** The top candidates need validation, and several are adjacent to current projects or open PR #22. Next action should be a 5–8 person problem interview or a small anonymized sample of recurring subscription records (service, amount, billing interval, renewal date, prior price only; no account identifiers). If that cannot be obtained, improve an existing product instead of manufacturing demand.

## SEO and trust guardrails

Google's current guidance emphasizes helpful, people-first content and crawlable links, not mass-produced search pages. The repository should publish a landing page only after a working product and genuinely distinct explanation exist. See:
- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)

Technical SEO readiness is not evidence of indexing or ranking. Search Console data is not available in this run.
