# Product discovery: 2026-12-16

These 30 concepts are a fresh screening pool against the current public project tree. Scores are directional judgments, not demand data. No interviews, search-volume exports, conversion analytics or paid-market research were available.

## Thirty fresh hypotheses

| # | Concept | Audience / job | Existing overlap or alternatives | Decision |
|---:|---|---|---|---|
| 1 | Exam Clash Checker | Students detect overlapping exams and insufficient travel gaps | Calendar apps, MyStudyLife, manual timetable | Shortlist; test with real university schedules |
| 2 | Course Prerequisite Map | Students see dependency paths before registration | Degree-audit systems, spreadsheets | Shortlist; institution-specific data is the risk |
| 3 | Grade Target Planner | Students calculate required scores across weighted assessments | Grade calculators, LMS gradebooks | Defer; crowded, easy to clone |
| 4 | Attendance Buffer Planner | Students understand remaining allowed absences | LMS attendance, spreadsheets | Shortlist; local policy must be user-entered |
| 5 | Lecture Coverage Matrix | Students map topics to lecture/tutorial/exam coverage | Notion, spreadsheets | Shortlist; evidence needed from actual courses |
| 6 | Supplier Quote Normalizer | Small shops compare differently packaged supplier offers | Procurement suites, spreadsheets | Shortlist; unit conversion and hidden fees are the wedge |
| 7 | Minimum Order Break-even | Small sellers compare delivery fees and minimum order thresholds | POS analytics, spreadsheets | Defer; overlaps pricing and inventory calculators |
| 8 | Delivery Zone Fee Planner | Small merchants document manual delivery bands | POS/delivery platforms, spreadsheets | Defer; location-specific operations required |
| 9 | Service Appointment Deposit Ledger | Repair shops track booking deposits against final invoices | Booking software, spreadsheets | Shortlist; distinct from work orders if kept narrow |
| 10 | Purchase Order Receipt Matcher | Small teams compare ordered vs received quantities | ERP/procurement systems | Shortlist; duplicate risk with inventory products |
| 11 | Freelancer Scope Change Log | Freelancers record agreed additions and client approvals | Project tools, email threads | Shortlist; evidence from freelancers required |
| 12 | Revision Round Counter | Freelancers track included vs extra revision rounds | Proposal/contract tools | Defer; close to QuoteKit and contract templates |
| 13 | Client Asset Handover Checklist | Agencies verify domains, source files and credentials handover | Project-management tools | Shortlist; security boundary must avoid storing secrets |
| 14 | Payment Milestone Calendar | Freelancers see due amounts across project milestones | Invoicing suites, spreadsheets | Defer; overlaps LatePay and QuoteKit |
| 15 | Utility Meter Splitter | Housemates allocate shared bills from start/end meter readings | Utility portals, spreadsheets | Shortlist; formula must support estimated and actual readings |
| 16 | Moving Box Inventory | Households label boxes and locate contents after moving | Moving apps, spreadsheets | Shortlist; QR labels and printable index are differentiators |
| 17 | Rental Move-out Evidence Checklist | Tenants organize room condition and dated evidence | Property-management apps, generic checklists | Defer; overlaps RentView/HomeCare and legal sensitivity |
| 18 | Home Energy Appliance Comparator | Households compare estimated appliance running cost | Energy calculators, manufacturer labels | Defer; Kilowatt Lab overlap |
| 19 | Shared Chore Rotation | Households rotate recurring duties fairly | Sweepy, Tody, shared calendars | Defer; crowded consumer app market |
| 20 | Annual Bill Sinking Fund | Households convert irregular yearly bills into monthly targets | Budget apps, spreadsheets | Shortlist; local-first simple planning wedge |
| 21 | Installment Commitment Calendar | Consumers see overlapping future installment obligations | Banking apps, BNPL dashboards | Defer; DebtPlan/Real Installment overlap |
| 22 | Cash Envelope Reconciliation | Households reconcile planned cash envelopes with actual spending | Budgeting apps, spreadsheets | Defer; broad personal finance category |
| 23 | Document Expiry Bundle | Families track expiry dates for non-sensitive household documents | Reminder apps, cloud drives | Defer; ReceiptVault Lite overlap and reminder limitations |
| 24 | Export Schema Mapper | Developers map fields between two JSON/CSV exports | jq, csvkit, ETL platforms | Shortlist; safe preview and repeatable mapping may differentiate |
| 25 | Duplicate Contact Review | Users inspect likely duplicate contact rows before merging | Contacts apps, dedupe tools | Defer; false merge risk and existing platform features |
| 26 | Data Retention Calculator | Small teams model storage growth under retention policies | Cloud calculators, spreadsheets | Shortlist; transparent assumptions, no cloud access |
| 27 | Arabic Numeral QA Preview | Developers compare Arabic-Indic, Eastern Arabic and Latin number rendering | Browser DevTools, localization libraries | Shortlist; focused RTL visual test cases |
| 28 | Keyboard Journey Recorder | QA testers document a keyboard-only path and blockers | axe, WAVE, browser DevTools | Defer; overlaps AccessMap and cannot certify accessibility |
| 29 | Webhook Signature Fixture Lab | Developers create deterministic signed webhook test fixtures | Postman, webhook.site, SDK docs | Shortlist; local fixture generation without receiving live traffic |
| 30 | Config Change Impact Checklist | Teams document affected services before a config rollout | Runbooks, change-management suites | Defer; overlaps OpsRunbook/LaunchCheck |

## Top-ten screening

Scoring dimensions, each 1–5: pain clarity, audience reach, differentiation, feasibility, privacy/safety, and maintenance. Scores are screening judgments; no search-volume or willingness-to-pay claim is implied.

| Rank | Concept | Pain | Reach | Difference | Feasible | Privacy | Maintain | Total /30 |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Supplier Quote Normalizer | 4 | 4 | 4 | 5 | 5 | 4 | 26 |
| 2 | Exam Clash Checker | 4 | 4 | 4 | 5 | 5 | 4 | 26 |
| 3 | Utility Meter Splitter | 4 | 4 | 4 | 5 | 5 | 4 | 26 |
| 4 | Webhook Signature Fixture Lab | 4 | 3 | 4 | 4 | 5 | 4 | 24 |
| 5 | Freelancer Scope Change Log | 4 | 4 | 3 | 5 | 5 | 3 | 24 |
| 6 | Moving Box Inventory | 3 | 4 | 4 | 5 | 5 | 3 | 24 |
| 7 | Arabic Numeral QA Preview | 3 | 3 | 5 | 5 | 5 | 3 | 24 |
| 8 | Annual Bill Sinking Fund | 4 | 4 | 3 | 5 | 5 | 3 | 24 |
| 9 | Course Prerequisite Map | 4 | 3 | 4 | 4 | 5 | 3 | 23 |
| 10 | Purchase Order Receipt Matcher | 4 | 3 | 3 | 4 | 5 | 3 | 22 |

## Competitor evidence and gaps

- **Education scheduling:** [MyStudyLife](https://mystudylife.com/) and [Google Calendar](https://calendar.google.com/) cover broad scheduling and reminders. The potential gap is a one-off conflict audit of a pasted exam timetable, including user-entered travel buffers, without requiring account setup. Validate against real university exam PDFs before building.
- **Supplier comparison:** [Precoro](https://precoro.com/), [Procurify](https://www.procurify.com/) and [Tradogram](https://www.tradogram.com/) offer broader procurement workflows. A tiny comparison worksheet could focus on unit normalization, shipping, tax and pack-size math, but interviews with Egyptian small retailers are essential.
- **Utility allocation:** [Splitwise](https://www.splitwise.com/), [Tricount](https://www.tricount.com/features) and [Spliit](https://spliit.app/) handle shared expenses. A meter-specific calculation flow could distinguish itself with reading dates, consumption units and an auditable split formula, but it must not claim to calculate official utility tariffs without verified tariffs.
- **Webhook fixtures:** [Postman](https://www.postman.com/) and [Webhook.site](https://webhook.site/) support API testing and request inspection; [Svix](https://www.svix.com/) documents webhook signing patterns. A local fixture generator could focus on reproducible HMAC test payloads, never capturing production secrets or receiving live callbacks.
- **Freelancer scope records:** [Bonsai](https://www.hellobonsai.com/) and [HoneyBook](https://www.honeybook.com/) provide broader client/project workflows. A lightweight change log is only useful if it creates a clear approval/export artifact and does not pretend to be a legally binding signature.

## Build gate

No finalist is promoted to a product this cycle. Before selecting one, collect at least five target-user walkthroughs or real anonymized examples, confirm the exact task and current workaround, and compare the result against at least three maintained alternatives. Prefer a deterministic offline tool with a narrow promise. Do not build another generic calculator or checklist just to increase the project count.
