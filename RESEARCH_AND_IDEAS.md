# Product Research Addendum: Ten MVPs

Reviewed: 2026-12-12

This addendum records the first competitive checks made before implementing the ten MVPs. The products are intentionally scoped; the existence of an MVP is not evidence of product-market fit.

## Competitive reality and differentiation

| Product | Established alternatives | What they already do well | Our narrow wedge | Explicit limitation |
| --- | --- | --- | --- | --- |
| BugPack | Sentry, GlitchTip, GitHub issue templates, browser devtools | Production error aggregation, issue tracking, team workflows | Local report assembly and pre-share secret review without an account or upload | Heuristic redaction cannot guarantee secrets are removed |
| EnvDoctor | envinfo, mise, asdf, nvm, language-specific version managers | Runtime inventory and version management | Explain pasted diagnostic output in plain language without running commands | Not a real machine scanner or auto-fixer |
| SchemaSentry | oasdiff, swagger-diff, APIDiff | Deep OpenAPI comparison, breaking-change rules, CI integration | A zero-install educational first pass with JSON-only narrow rules | Not a replacement for oasdiff; no YAML or external refs |
| RestoreProof | restic check, Borg check, Kopia verify, cloud backup products | Repository consistency and backup integrity checks | Portable SHA-256 manifest for a selected set of files | Does not validate archive extraction or a complete application restore |
| LaunchCheck | Lighthouse, axe, Pa11y, html-proofer | Browser-based performance and accessibility testing, CI audits | Quick static HTML preflight with understandable checks | Not a full security, SEO, runtime or WCAG audit |
| DataPort | jq, csvkit, Miller, spreadsheet import/export | Powerful format processing and large-data pipelines | Simple browser conversion for small CSV/JSON exports | No proprietary application formats or attachment migration |
| PolicyDiff | diff tools, browser text comparison, policy monitoring services | Version comparison and change notifications | Paragraph-level readable comparison with local-only processing | No legal interpretation or significance assessment |
| AccessMap | axe-core, WAVE, Pa11y, Lighthouse | Mature accessibility rules and browser integration | Beginner-friendly static review of a few common HTML patterns | Automated checks cover only a subset of barriers |
| ReceiptVault Lite | Paperless-ngx, expense apps, warranty trackers | OCR, categorization, sync, reminders, document management | Small manual-first encrypted export workflow with no cloud account | No OCR, persistent database, or automatic reminders in this MVP |
| OpsRunbook | PagerDuty, Rootly, incident.io, runbook automation platforms | Incident lifecycle, integrations, collaboration and automation | Tiny manual checklist with evidence-ready JSON export | No collaboration, alert ingestion, command execution, or audit-grade event store |

## Evidence consulted

- [oasdiff project and feature documentation](https://github.com/oasdiff/oasdiff): mature CLI and GitHub Action for OpenAPI diff and breaking-change checks.
- [oasdiff breaking-change documentation](https://github.com/oasdiff/oasdiff/blob/main/docs/BREAKING-CHANGES.md): demonstrates the breadth of compatibility rules required for a trustworthy contract checker.
- [oasdiff recent changes](https://www.oasdiff.com/whats-new): active maintenance and ongoing rule improvements show that API compatibility is a deep problem, not a few string comparisons.
- [Restic/Borg/Kopia comparative restore and verification analysis](https://www.melonslab.com/guides/restic-vs-borg-vs-kopia): distinguishes metadata checks, full-data verification, and actual restore drills.
- [Backup verification guidance and practical drills](https://revisit.tech/blog/backups-in-2026-revisit-restic-borgbackup-and-kopia-before-you-trust-another-backup-job/): reinforces that an integrity check is not equivalent to proving a usable restore.
- [APIDiff](https://github.com/Dukotah/apidiff): a close browser-based competitor; confirms that a generic OpenAPI diff UI is not a defensible differentiator by itself.
- [Accessibility audit tool comparison](https://www.humanstandards.org/accessibility/testing-audit-tools/): outlines the complementary strengths and limitations of axe, Lighthouse, WAVE, and Pa11y.

## Product decisions

1. SchemaSentry is deliberately positioned as a learning/demo subset. For real CI enforcement, use established engines such as oasdiff until this project has broad conformance fixtures and rule coverage.
2. RestoreProof uses the term "integrity manifest" precisely. A real restore drill must restore into an isolated target and validate application-level behavior.
3. LaunchCheck and AccessMap are separate only because they answer different jobs: launch readiness vs accessible interaction. They should not grow into competing generic scanners.
4. ReceiptVault Lite must not add persistent storage or sync casually. A later release needs a documented threat model, key derivation, recovery UX, and explicit handling of lost passwords.
5. OpsRunbook must not execute arbitrary shell commands in its browser MVP. Execution would require a separate trusted runner, permissions model, and audit design.

## Next validation experiments

- Ask 5 developers to prepare a real bug report using BugPack and measure time saved plus redaction misses.
- Ask 5 developers to diagnose a real environment failure using EnvDoctor; record incorrect or vague recommendations.
- Compare SchemaSentry findings against oasdiff on a fixed OpenAPI regression corpus; publish false negatives and false positives.
- Test RestoreProof against changed, missing, renamed, and same-size altered files; then separately design a sandboxed restore drill.
- Run LaunchCheck and AccessMap on a small set of real static sites and compare findings against axe and Lighthouse.
- Test DataPort on exports with quotes, CRLF, Unicode, empty cells, duplicate headers, and nested JSON.
- Compare PolicyDiff results against hand-reviewed policy edits; do not infer legal impact.
- Threat-model ReceiptVault Lite before adding persistence, sharing, or OCR.
- Run an OpsRunbook checklist during a simulated incident and assess whether the exported record is useful to a reviewer.

## Go / no-go rule

A project advances beyond MVP only when it has: reproducible test fixtures, a documented user problem, evidence from real users, a defensible distinction from the closest maintained alternative, and an explicit security/privacy review. A demo that merely works is not enough.


## First autonomous idea-discovery cycle (2026-12-12)

### Candidate pool: 30 hypotheses, not demand claims

| # | Candidate | Pain hypothesis | Decision |
|---:|---|---|---|
| 1 | CSV Sentinel | Spreadsheet formula risks in shared exports | Selected: OWASP guidance and real security reports |
| 2 | SQL Migration Review | Lock-heavy or destructive schema changes | Defer: mature PostgreSQL linters |
| 3 | Webhook Payload Diff | Compare webhook retries and payload drift | Defer: integration context needed |
| 4 | Log Secret Scrubber | Tokens leak into shared logs | Defer: overlaps BugPack and EnvShield |
| 5 | API Error Contract Mapper | Inconsistent backend error shapes | Defer: crowded space |
| 6 | Feature Flag Cleanup Report | Stale flags accumulate | Defer: source parsing required |
| 7 | Time Zone Meeting Auditor | Unreasonable meeting hours | Defer: calendar tools dominate |
| 8 | Invoice Payment Reminder Ledger | Freelancers lose overdue invoice follow-up | Defer: overlaps QuoteKit |
| 9 | Warranty Expiry Organizer | Lost warranty dates and receipts | Defer: overlaps ReceiptVault Lite |
| 10 | Accessible Form Error Tester | Missing labels and unclear errors | Defer: overlaps AccessMap |
| 11 | Dependency License Snapshot | Hidden transitive license obligations | Defer: mature scanners |
| 12 | Markdown Link Rot Checker | Broken documentation links | Defer: established CLI tools |
| 13 | JSON Schema Fixture Generator | Repetitive valid/invalid fixtures | Defer: existing generators |
| 14 | Email Header Explainer | Confusing authentication/routing headers | Defer: protocol UX needed |
| 15 | Browser Storage Inspector | Hard-to-understand browser storage | Defer: DevTools solve this |
| 16 | Screenshot PII Blur Queue | PII leaks in support screenshots | Defer: image false-negative risk |
| 17 | DNS Change Planner | Fear of breaking DNS migrations | Defer: provider-specific live checks |
| 18 | Backup Retention Calculator | Retention/storage tradeoff errors | Defer: adjacent existing tools |
| 19 | Meeting Notes Action Extractor | Tasks lost in notes | Reject: generic AI wrapper |
| 20 | Study Spaced-Repetition Planner | Syllabus-to-study planning | Defer: broad market, evidence needed |
| 21 | Arabic CSV Encoding Inspector | Arabic export corruption | Defer: cellsafe already targets Arabic/UTF-8 |
| 22 | Product SKU Normalizer | Supplier SKU inconsistency | Defer: domain interviews needed |
| 23 | Return Policy Comparator | Confusing return terms | Defer: freshness/jurisdiction complexity |
| 24 | Privacy Policy Change Watch | Meaningful policy changes hidden | Defer: overlaps PolicyDiff |
| 25 | PDF Metadata Inspector | Hidden author/device metadata | Defer: robust parser needed |
| 26 | Image EXIF Batch Cleaner | Location metadata in shared photos | Defer: adjacent to UploadReady |
| 27 | Cron Timezone Explainer | DST schedule confusion | Defer: overlaps CronPilot |
| 28 | Form CSV Import Validator | Import failures discovered too late | Defer: overlaps CleanSheet/DataPort |
| 29 | Open Redirect Test Fixture | Reproducible redirect validation | Defer: user evidence needed |
| 30 | Incident Timeline Merger | Manual timestamp reconciliation | Defer: overlaps OpsRunbook |

### Scoring rubric

Finalists use 1–5 scores: problem evidence (25%), severity/frequency (20%), differentiation (20%), feasibility (15%), usefulness/reach (10%), maintenance/security posture (10%). Scores are screening judgments, not market measurements.

### Selected finalist: CSV Sentinel

| Criterion | Score | Reason |
|---|---:|---|
| Problem evidence | 5/5 | OWASP WSTG covers formula prefixes, quote/separator breakout, Unicode variants, and save/re-open caveats; public security reports document real export findings |
| Severity/frequency | 4/5 | CSV exports are common in admin/support/finance; impact depends on recipient and spreadsheet settings |
| Differentiation | 3/5 | Libraries and CLI scanners are strong; wedge is a no-install local artifact review UI |
| Feasibility | 5/5 | Static browser parser and downloadable output, no backend |
| Usefulness/reach | 4/5 | Relevant to developers and operations staff |
| Maintenance/security | 4/5 | Small offline app; heuristics and mitigations are explicitly limited |

**Decision:** ship one focused MVP, not ten shallow variations. It does not replace server-side export hardening, source-code scanning, or spreadsheet-specific testing.

### Competitive comparison

- **OWASP WSTG / CSV Injection:** authoritative security explanation and testing checklist, not a ready-to-use artifact scanner.
- **cellsafe:** Python package for auditing and safe CSV writing, including encoding features; requires Python/package usage.
- **csvfend:** Go static-analysis gate for risky CSV-writing source code; scans source patterns rather than a selected CSV artifact.
- **go-safe-csv-writer:** Go library for safe CSV writing; aimed at application developers rather than manual artifact review.

### Sources

- OWASP WSTG: https://wstg.owasp.org/latest/11-Injection/18-CSV_Injection/
- OWASP CSV Injection: https://owasp.org/www-community/attacks/CSV_Injection
- Netresearch TimeTracker security issue #318 (2026-06-10): https://github.com/netresearch/timetracker/issues/318
- OpenProject advisory: https://github.com/opf/openproject/security/advisories/GHSA-fv8m-h8hc-57gq
- cellsafe: https://pypi.org/project/cellsafe/
- csvfend: https://github.com/jay-tank/csvfend
- go-safe-csv-writer: https://github.com/samber/go-safe-csv-writer

Public topic listings were discovery signals only; the comparison relies on OWASP and project documentation, not star counts.

## Higher-reach product shortlist (2026-12-13)

These are product hypotheses for ordinary users, not claims that nobody has built them. The first version should be useful without a paid API, a custom backend, or a new account. Every idea still needs user interviews and comparison with maintained alternatives before it grows beyond an MVP.

| Product hypothesis | User job | Existing landscape / realistic wedge | Solo-first delivery | Main risk |
|---|---|---|---|---|
| **Before You Pay** | Check a suspicious message, link, or offer before sharing information or paying | Device spam filters and reputation databases already exist; a privacy-first Arabic explanation plus safe next steps may be more useful than an unexplained red/green verdict | Local rules, safe-link inspection, sourced verification checklist; never claim a link is guaranteed safe | False reassurance can cause financial harm; must say “unknown” when evidence is weak |
| **ClaimFlow** — selected | Assemble a warranty follow-up from purchase facts, issue history, and evidence | Home inventory apps store purchases and warranties; ClaimFlow focuses on preparing a reviewable follow-up file and calendar reminder | Static, Arabic-first web app; local text and downloadable Markdown/ICS | Cannot interpret law or attach evidence in this MVP |
| **BillScope** | Understand why a monthly bill changed and prepare a clear query | Subscription ledgers such as Wallos track renewals and cost; compare invoice line items and price changes instead | Local manual entry / pasted text first, then carefully scoped PDF parsing | Invoice formats vary; avoid financial or legal conclusions |
| **Restore Coach** | Confirm that a backup can restore a real file, not just that an archive exists | RestoreProof verifies selected file integrity; the larger gap is an approachable, isolated restore drill | Start with a guided local checklist and sandboxed sample restore | Must never overwrite user files; platform permissions differ |
| **Family Emergency Binder** | Find essential household instructions and contacts during a disruption | Password managers and cloud drives each cover only part of this job; a printable, offline, encrypted emergency pack could connect it | Browser-only draft/export with local encryption and printable copy | Sensitive data and key recovery require a threat model before launch |
| **Fix-It Path** | Troubleshoot a common appliance or home-device problem safely | Search engines mix useful manuals with unreliable advice; link each step to the exact manufacturer source and stop at unsafe actions | Curated model-agnostic decision trees plus source links | Source maintenance and physical safety; no electrical or medical repair instructions |
| **Food First** | Use food already at home before buying more | Recipe apps often start with browsing; pantry-first meal planning and a low-friction “use next” list can focus on household waste | Local inventory, expiry reminders while open, printable shopping list | Food safety and date advice must cite official regional sources |
| **RightsRoute** | Understand the official steps and documents for one common public procedure | Generic search results are hard to trust; a narrow guide with official links, plain Arabic, and visible review dates can be safer | Start with one Egyptian procedure and link directly to official pages | Rules change; no legal advice or guessed requirements |
| **Data Exit Kit** | Export a service account and preserve usable copies before moving away | Archive and import tools exist for individual services; the differentiator is a tested migration path per service with checksums and open formats | Support one import/export format at a time, offline | Service exports change and may contain secrets or private data |
| **RentProof** | Document a rental home's condition at handover and move-out | Photo storage alone does not create a useful timeline; package dated room-by-room notes and original evidence | Local PWA, timestamped notes, print/export report | Timestamps can be edited; must not claim evidentiary or legal certainty |
| **CareCircle Notes** | Keep family appointment logistics and questions in one place | Calendar apps track dates but not a lightweight visit-preparation checklist; focus on user-written questions and follow-up tasks | No diagnosis, dosage, or medical record advice; local checklist/export | Health data is highly sensitive; defer persistence/sync until reviewed |
| **Return Window Reminder** | Avoid missing a seller's stated return deadline | Existing reminder apps are generic; attach the user's own policy source and purchase evidence to a chosen date | Calendar export and policy link, no automatic legal deadline claims | Seller policies and local law vary; user confirms dates |
| **Home Energy Diary** | Find which household activities correlate with higher utility use | Energy dashboards often need smart meters; simple manual readings and tariff-aware comparisons can help people without connected devices | Local readings and a versioned, region-specific tariff pack | Tariffs change; estimates must be visibly labeled and sourced |
| **Shared Repair Library** | Borrow rarely used tools and keep track of who has them | General marketplaces are broad; a private, invite-only neighborhood tool library can emphasize availability and return tracking | First as a local printable catalog; shared reservations need a backend | Community safety, location privacy, and spam controls |
| **Plain-Language Form Helper** | Understand a form before submitting it and avoid missing fields | Generic form builders create more forms; this guides the user through one specific, official form and checks completeness locally | Start with one form, published source and field-by-field explanations | Forms change; never collect or submit identity data automatically |
| **Household Handoff** | Give another family member a clear, short list of tasks when away | To-do apps are mature; the wedge is a temporary, printable handoff for pets, plants, deliveries, and household routines | Local checklist with date range and emergency contacts | Avoid collecting unnecessary personal/location data |

### ClaimFlow: shipped MVP, differentiation still unvalidated

ClaimFlow is a real consumer workflow without a server, account, OCR service, or automatic access to personal messages. It organizes facts, evidence checklists, an editable follow-up message, and a calendar reminder. It does not determine eligibility or legal deadlines. Its differentiation is **not established**: [Petty Tracker](https://github.com/petty-foss-dev/Petty-Tracker) already supports on-device receipts and warranty-claim PDF export, while [Warracker](https://github.com/patelakhil/myWarracker) provides end-to-end claim status, documents, and localized workflows. Those projects are stronger, broader alternatives. ClaimFlow should be positioned only as an Arabic-first, no-account, one-shot follow-up packet, and should be revisited after user feedback; do not expand into inventory management.

### Candidate worth exploring next: VisitReady

Help a person prepare questions and organize their own notes before a clinician visit, then export a concise checklist. This does not diagnose, recommend treatment, or store medical records. [WHO describes health literacy as a determinant of people's ability to access, understand, appraise, and use health information](https://www.who.int/news-room/fact-sheets/detail/health-literacy). The hypothesis still needs comparison against appointment-preparation apps and interviews with patients and clinicians before a build is approved. Keep the initial version local-only and make the clinician the source for medical decisions.

### Evidence and crowded categories

- The [FTC's 2025 imposter-scam report](https://www.ftc.gov/news-events/news/press-releases/2026/06/ftc-data-show-people-reported-losing-3-point-5-billion-imposter-scams-2025) is evidence of harm in the United States, not a proxy for Egyptian prevalence. ScamGuard needs local research and a fail-safe “cannot tell” response.
- [Wallos](https://github.com/ellite/Wallos) is a maintained open-source example of subscription tracking and reminders. A generic subscription ledger is not a defensible new product wedge; BillScope must focus on bill changes and transparent comparisons.
- [Homebox](https://github.com/sysadminsmedia/homebox) represents the existing home inventory/warranty field. ClaimFlow must stay focused on the follow-up packet and validate that people need this workflow.
- [Petty Tracker](https://github.com/petty-foss-dev/Petty-Tracker) directly overlaps receipt organization and warranty-claim PDF export; [Warracker](https://github.com/patelakhil/myWarracker) covers claim lifecycle management. The simpler Arabic one-off flow is a hypothesis to test, not a claim of category novelty.
- Scam analysis is also an active category: [Windshock Lens](https://github.com/windshock/lens) performs on-device link and page triage using local models and security rules. Any “Before You Pay” project needs a clear audience and task wedge, sourced explanations, and a safe “unknown” outcome to justify existing beside such tools.
- The [Pocket shutdown and export deadline](https://www.techradar.com/computing/websites-apps/pocket-shuts-down-today-heres-how-to-get-your-data-before-the-app-closes-plus-the-3-best-alternatives) illustrates data lock-in risk, while existing read-later replacements mean Data Exit Kit should solve portability rather than create another reading list.

**Decision rule:** reach is not the same as originality. Prefer one complete, sourced and tested product slice over a gallery of shallow clones. Static projects can be authored, tested, and deployed autonomously to GitHub Pages; multi-user synchronization, background alerts, native device integrations, and paid services need infrastructure that Pages does not provide.

### Deferred validation

Parser and mitigation behavior have automated tests. The app has **not** been tested in real Excel/LibreOffice/Google Sheets installations or with real users. Validate benign fixtures through open/save/close/re-open in target applications and interview at least five developers or operations users before claiming spreadsheet compatibility.
