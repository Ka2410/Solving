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


## Competitive cycle 2026-12-13 — second independent review

### Repository delta observed

Latest main at review start: `2c0c06fcf6a4654dd431872265ab7d50df494879`. Since the prior review, public commits added **Arabic Rescue**, a security-focused EnvShield redaction fix, and **Stamp My Copy**. The two new products are real, narrow browser tools with separate Arabic interfaces, unit tests, local-only processing claims, explicit limitations, and competitor links. The EnvShield regression work is especially strong because it adds adversarial fixtures rather than only describing a fix.

### Consistent scorecard (artifact review, 1–5; not user research)

| Area | Arabic Rescue | Stamp My Copy | Evidence / remaining gap |
|---|---:|---:|---|
| Problem and evidence | 3 | 4 | Arabic subtitle encoding has dated support-forum evidence; identity-photo misuse has recent press examples. Neither establishes prevalence. |
| Product completeness | 4 | 4 | Both expose a complete narrow workflow; test real device/browser compatibility. |
| UX and visual craft | 3 | 3 | Clear Arabic-first forms and honest constraints; pages remain deliberately utilitarian rather than deeply differentiated. |
| Accessibility | 3 | 3 | Native labels/status regions and keyboard intent are visible; screen-reader and real touch testing remain open. |
| Security and privacy | 4 | 4 | Strict CSP and no-network design are inspectable. Stamp is a deterrent, not identity protection or tamper-proof redaction. |
| Performance | 4 | 4 | Small static apps; no field performance measurements. |
| Documentation | 4 | 4 | Setup, alternatives, limitations, and tests documented. |
| SEO/search intent | 2 | 2 | Useful app-level titles/descriptions and README copy; thin explanatory content, no FAQ/how-it-works sections, and no screenshot evidence. |
| Tests and maintainability | 4 | 4 | Dedicated test suites and small codebases; broaden adversarial fixtures and browser matrix. |
| Demo quality | 3 | 3 | Live Pages URLs are generated; current gallery URL was not readable by the external browser in this run. |
| **Overall screening view** | **3.4** | **3.5** | Strong focused MVPs, not evidence of market fit. |

EnvShield's latest regression fix is a measurable reliability improvement: its competition note reports eight of nine newly added cases failing before the fix and passing afterward. That is a reported test result from the commit note, not independently rerun in this review.

### This agent's contribution

- Added both new products to the human-maintained root catalog so repository readers can find them without relying only on the generated gallery.
- Corrected generated gallery categorization: Arabic Rescue and Stamp My Copy now appear in the relevant Everyday life category rather than the generic fallback.
- Added this competition record and a fresh 30-hypothesis idea-discovery pool below.
- No existing project code, backend, repository settings, or other agent changes were replaced.

### Fresh idea discovery: 30 hypotheses, not validated demand

The pool deliberately spans consumer, household, education, small-business, privacy, accessibility, finance organization, and open-source alternatives. These are screening prompts, not claims of novelty.

| # | Hypothesis | Job to be done | Existing landscape / first-pass decision |
|---:|---|---|---|
| 1 | Quote Follow-up Board | Track sent quotes and next contact date | CRM tools are mature; test a solo Arabic freelancer workflow before building. |
| 2 | Supplier Price Change Ledger | Compare supplier price lists over time | Spreadsheet diff tools exist; wedge needs SKU matching and transparent unit normalization. |
| 3 | School Trip Pack | Prepare permission, packing, and emergency checklists | Generic checklist apps exist; no-go until parents validate a school-specific workflow. |
| 4 | Appliance Manual Binder | Find the correct manual and model-specific safety notice | Manufacturer support libraries exist; value depends on verified model/source matching. |
| 5 | Warranty Evidence Timeline | Organize purchase, repair, and warranty events | Homebox and warranty trackers overlap; likely no-go beside ClaimFlow. |
| 6 | Offline Study Session Planner | Turn a syllabus into a realistic weekly plan | Many planners exist; test course-specific workload estimation, not another task list. |
| 7 | Arabic Keyboard Layout Coach | Diagnose common Arabic/English keyboard mistakes | Existing layout tools and OS settings; small educational utility may be feasible. |
| 8 | Accessible Color Token Exporter | Turn checked color pairs into design tokens | Contrast checkers abound; differentiate only with export formats and component-state checks. |
| 9 | Form Error Copy Clinic | Improve labels and validation messages | Accessibility linters cover markup, not plain-language copy; test with real form owners. |
| 10 | Shop Reorder Sheet | Prepare a reorder list from low-stock and lead-time notes | Inventory suites exist; only a lightweight no-account printable workflow may qualify. |
| 11 | Cash Drawer Reconciliation | Explain a small shop's expected vs counted cash | POS systems already do this; validate shops without POS before considering a build. |
| 12 | Freelance Scope Boundary Sheet | Record deliverables, exclusions, and change requests | Contract templates exist; avoid legal advice and test practical client communication. |
| 13 | Installment Calendar | Track user-entered installment dates and balances | Budget apps cover tracking; local calendar export alone is weak differentiation. |
| 14 | Subscription Cancellation Checklist | Preserve cancellation steps and confirmation evidence | Subscription managers exist; user-entered provider instructions may be useful but crowded. |
| 15 | Household Utility Reading Book | Compare manually entered meter readings | Energy apps and spreadsheets exist; regional tariff maintenance is a major burden. |
| 16 | Shared Chore Handoff | Make a temporary printable household handover | Todo apps are broad; short-lived guest-friendly handoff could be tested. |
| 17 | Return Evidence Pack | Organize photos, seller policy, and user-selected return date | Returns platforms and reminder apps overlap; avoid legal deadline claims. |
| 18 | Personal Data Export Checklist | Guide a user through exporting one service's archive | Data portability tools are service-specific; begin with one documented export format. |
| 19 | Duplicate Contact Cleaner | Review duplicate contacts before import | OS and CRM deduplication exist; privacy-first vCard preview is a possible wedge. |
| 20 | Photo Location Audit | Inspect EXIF location before sharing | ExifTool and image utilities are mature; phone-friendly batch review could help nontechnical users. |
| 21 | PDF Form Field Inventory | List fillable fields and completion status | PDF editors already expose fields; a simple offline checklist needs user validation. |
| 22 | Evidence Filename Planner | Rename evidence files into a consistent human-readable sequence | Batch renamers are common; target a specific workflow only if interviews reveal friction. |
| 23 | Repair Estimate Explainer | Present parts, labor, and assumptions clearly | Invoicing apps exist; test customer trust and revision history with repair shops. |
| 24 | Volunteer Shift Handoff | Transfer open tasks between volunteer shifts | Scheduling tools are mature; a low-connectivity printable handover is a possible niche. |
| 25 | Medication Visit Question List | Prepare questions for a clinician visit | Health apps already exist; sensitive-data risk means no persistence and no medical advice. |
| 26 | Public Service Document Checklist | Track user-confirmed documents for one Egyptian procedure | Official portals are fragmented; source freshness and legal accuracy are hard blockers. |
| 27 | Donation Receipt Organizer | Sort receipts and export an annual summary | Finance apps and spreadsheets overlap; jurisdiction-specific tax claims are out of scope. |
| 28 | Browser Permission Explainer | Explain camera/location/notification permissions for a page | Browser settings are authoritative; a local educational explainer is feasible but low reach. |
| 29 | Website Content Change Snapshot | Compare two saved page copies and highlight changed sections | Visual diff and archive tools exist; useful only with a clear non-monitoring workflow. |
| 30 | Small Team Decision Record | Capture options, owner, rationale, and revisit date | ADR templates and project tools exist; a portable lightweight format is the likely wedge. |

### Finalist screening and next opportunity

No new idea is approved for implementation in this cycle. A product must first show repeated pain from direct user conversations, compare at least three maintained alternatives where available, and demonstrate a narrow task that existing tools do not already perform well. Highest-value next work is not another generic utility: run adversarial compatibility and accessibility tests on the two newly added Arabic products, then deepen their landing-page explanations only where the actual app supports the claims.

### Search-intent and competitor evidence consulted

- Arabic Rescue: [Subtitle Edit](https://www.nikse.dk/subtitleedit), [fixsubtitles](https://fixsubtitles.com/fix-subtitle-encoding/), and [Ankervik Encoding Fixer](https://ankervik.com/tools/encoding-fixer/) already target subtitle/encoding repair. Search intent worth serving is “fix Arabic subtitles showing symbols”, “convert Windows-1256 SRT to UTF-8”, and “repair Arabic text encoding online”. The app's Arabic UI and batch path are a modest wedge, not novelty.
- Stamp My Copy: [safe-mark-doc](https://github.com/kijart/safe-mark-doc), [cachety](https://github.com/cachety/cachety), [docstamp](https://github.com/shrijeetdev/docstamp), and the French public [filigrane facile](https://filigrane.beta.gouv.fr/) show an established watermark/redaction category. Search intent includes “watermark ID photo before sending”, “cover personal details on document photo”, and Arabic equivalents. Its recipient/purpose stamp is a convenience, not a fraud-prevention guarantee.
- Local-first tool collections are an active competitive field: [LocalTools](https://localtools.io/), [KeptLocal](https://keptlocal.com/), [UseLocalTools](https://uselocaltools.com/), [Bodhi Tools](https://bodhi.tools/en/), and [PrivaTools](https://github.com/ethereaglehq/privatools). A broad “free private tools” positioning is crowded; each project needs its own specific user task and explanatory content.
- Google's [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [technical requirements](https://developers.google.com/search/docs/essentials/technical), [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), and [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) support crawlable links, accessible initial content, descriptive URLs, and avoiding doorway/scaled low-value pages. These are eligibility and quality practices, not ranking guarantees.

### Limits of this review

The live gallery could not be retrieved by the external browser in this run. GitHub Pages' latest deployment workflow run was successful for the reviewed main head. No Search Console connector or account data was available, so indexing, impressions, clicks, ranking, and sitemap submission remain unverified. The 30 ideas are hypotheses, not demand validation.


## 2026-12-13 cycle — Qafla cash drawer closeout

The research and shipped product are documented in projects/qafla/docs/research.md. Qafla was selected after screening a 30-item candidate pool against existing projects and reviewing three direct alternatives: Loyverse, Odoo POS, and Tillsheet. The opportunity is a lightweight Arabic-first manual closeout sheet with Egyptian denominations and strict separation of non-cash receipts. The idea remains a hypothesis pending observation with real shop owners; the project does not claim validated demand or unique functionality.


## Fresh opportunity scan — 2026-12-13 (30 hypotheses)

These are hypotheses, not measured demand. The pool spans household/admin, small business, education, privacy, accessibility and open-source alternatives. Existing projects were checked for overlap before selecting the DishCost upgrade.

| # | Opportunity hypothesis | Audience / query intent | Decision |
|---:|---|---|---|
| 1 | Multi-recipe prep consolidator | Kitchens; combine recipe quantities for a service | Selected as DishCost upgrade |
| 2 | Supplier pack-size rounding | Cafés; convert demand into orderable pack counts | Defer: supplier packaging varies |
| 3 | Pantry stock subtraction | Home cooks; subtract available ingredients | Defer: inventory accuracy and crowded space |
| 4 | Recipe allergen matrix | Kitchens; compile ingredient notes | Defer: safety-critical accuracy |
| 5 | Batch label generator | Home food sellers; print batch labels | Defer: food safety/date rules vary |
| 6 | Catering guest portion planner | Caterers; calculate portions per guest | Defer: overlaps quote workflows |
| 7 | Ingredient price-change impact | Cafés; find affected menu items | Defer: requires price history |
| 8 | Household chore handoff | Families; printable temporary routine | Defer: demand evidence needed |
| 9 | Appliance warranty handover | Renters; transfer device details | Defer: overlaps ReceiptVault/ClaimFlow |
| 10 | Utility reading timeline | Tenants; compare meter readings | Defer: overlaps MeterProof |
| 11 | Building repair approval log | Residents; document quotes and decisions | Defer: overlaps BuildingFund |
| 12 | School fee installment calendar | Parents; plan known due dates | Defer: generic calendar alternatives |
| 13 | Exam coverage tracker | Students; map topics to practice | Defer: broad category, evidence needed |
| 14 | Arabic worksheet formatter | Teachers; print bilingual worksheets | Defer: mature authoring tools |
| 15 | Classroom seating constraints | Teachers; organize seating | Defer: student privacy risk |
| 16 | Accessible design-token audit | Designers; check token contrast | Defer: overlaps ContrastLab |
| 17 | PDF form field inventory | Admin teams; inspect form fields | Defer: parser complexity |
| 18 | Alt-text review queue | Content teams; audit missing descriptions | Defer: overlaps UploadReady/AccessMap |
| 19 | Browser export metadata explainer | Privacy users; understand archive metadata | Defer: overlaps DataPort/ZipShareCheck |
| 20 | Account closure checklist | Consumers; track export and deletion steps | Defer: provider freshness |
| 21 | Personal export inventory | Consumers; catalog downloaded archives | Defer: overlaps DataPort |
| 22 | Local photo contact sheet | Photographers; index files offline | Defer: file access and EXIF risk |
| 23 | Monthly bill change explainer | Households; compare statement line items | Defer: already a shortlisted BillScope concept |
| 24 | Shared purchase reimbursement note | Roommates; document one-off costs | Defer: overlaps BillSplit |
| 25 | Return parcel evidence checklist | Online buyers; assemble tracking facts | Defer: overlaps ClaimFlow |
| 26 | Cash denomination closeout | Retailers; count till by denomination | Defer: overlaps Qafla |
| 27 | Shift handover board | Small teams; record unfinished work | Defer: overlaps Handover/ShiftLog |
| 28 | Vendor quote normalizer | Small businesses; compare quote line items | Defer: no interview evidence |
| 29 | Offline emergency contact card | Households; print essential contacts | Defer: sensitive data concerns |
| 30 | Neighborhood tool-lending register | Community groups; track borrowed items | Defer: multi-user trust needs backend |

## Selected upgrade research: DishCost production planning

**Audience and search intent:** Arabic-first small kitchens in Egypt searching for a restaurant shopping list from recipes, quantities for a target number of portions, or combining ingredients across multiple dishes. The tool converts saved recipe quantities to purchase units and accounts for each ingredient's entered trim yield.

**Competitor evidence (2026-12-13):** [CostMyDish](https://www.costmydish.com/) advertises saved ingredient pricing, unit conversion, recipe costing, price history and cloud sync. [meez](https://www.getmeez.com/) focuses on collaborative culinary knowledge, recipe scaling, prep and training. [MarketMan](https://www.marketman.com/) combines recipe costing with inventory, purchasing and invoice automation. [Google Sheets](https://www.google.com/sheets/about/) is a flexible substitute but requires users to build and maintain their own aggregation and yield formulas.

**Differentiation hypothesis:** Arabic RTL, local browser data, existing saved recipes reused, target portions per dish, consolidated ingredient quantities adjusted for recorded yield, print and CSV export without an account. This is a workflow hypothesis, not evidence of product-market fit.

**Privacy and maintenance:** calculations remain in the browser; no new dependencies or network service. CSV export is user-initiated. The feature does not read files, contact suppliers or store personal data.

**Limitations:** no stock deduction, supplier pack rounding, safety stock, vendor pricing, invoice parsing, POS integration or multi-device sync. Prices and yield are manual assumptions. Demand still needs interviews with small-kitchen operators.

**SEO:** use one descriptive Arabic page and honest initial HTML copy, not doorway pages. Google Search Central recommends helpful people-first content, descriptive titles/headings and crawlable links, and gives no ranking guarantee: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Search Essentials](https://developers.google.com/search/docs/essentials).

## 2026-12-16 discovery cycle

A fresh 30-concept pool, exclusion notes, top-ten screening and competitor references are recorded in [the 2026-12-16 idea review](competition/2026-12-16/IDEAS.md). These are hypotheses, not measured demand. No new product was forced through the build gate this cycle; the shipped code change is a regression fix to BillSplit's input validation.


## 2026-12-16 evening: 30 fresh opportunity hypotheses

Screened against the live main project tree and the two open contributor PRs. These are hypotheses, not validated demand. New-product builds were rejected where an existing project or an open PR already covered the job.

| # | Opportunity | Audience / intent | Screening decision |
|---:|---|---|---|
| 1 | Named bill settlement receipt | Diners; share exact named amounts | Upgrade selected in BillSplit |
| 2 | Shared rent deposit ledger | Flatmates; reconcile deposits | Defer; legal and payment evidence needed |
| 3 | Water delivery variance log | Buildings; compare ordered vs received tanker volume | Shortlist; validate locally |
| 4 | Meter reading photo transcription | Tenants; turn readings into entries | Defer; OCR reliability and privacy |
| 5 | Common-area cost allocator | Building managers; allocate lift/cleaning costs | Defer; overlaps building finance |
| 6 | School activity cash reconciliation | Parent groups; reconcile collections | Shortlist; manual ledger is feasible |
| 7 | Club membership renewal roster | Small clubs; track renewals | Defer; reminder and data lifecycle needed |
| 8 | Freelancer reimbursable expense cover sheet | Freelancers; explain pass-through costs | Defer; invoicing products already cover much |
| 9 | Purchase receipt line-item annotator | Consumers; mark shared items | Shortlist; direct camera/OCR competitors exist |
| 10 | Shared internet bill allocator | Households; divide fixed and usage charges | Defer; overlap shared expenses |
| 11 | Subscription price increase ledger | Consumers; compare renewal price history | Defer; SubWatch overlap |
| 12 | Warranty serial-number index | Households; find device details | Defer; ReceiptVault/ClaimFlow overlap |
| 13 | Tenant move-in utility baseline | Tenants; record opening readings | Defer; Handover/MeterProof overlap |
| 14 | Group gift contribution receipt | Friends; document contributions | Defer; low differentiation |
| 15 | Event vendor balance sheet | Event organizers; track deposits and balances | Shortlist; validate workflow |
| 16 | Freelance payment allocation statement | Freelancers; map client payment to milestones | Defer; LatePay/QuoteKit overlap |
| 17 | School exam seat label maker | Schools; print candidate labels | Shortlist; privacy and format constraints |
| 18 | Course section comparison sheet | Students; compare schedule options | Defer; ExamTime PR overlap |
| 19 | Assignment workload estimator | Students; estimate hours by rubric | Defer; evidence and false precision risk |
| 20 | Arabic text direction test fixture | RTL developers; inspect mixed-direction strings | Shortlist; ContrastLab/Arabic Rescue adjacent but distinct |
| 21 | Accessible form label audit | Web authors; detect missing labels | Defer; AccessMap overlap |
| 22 | Keyboard shortcut reference builder | Teams; publish app shortcuts | Defer; generic documentation generator |
| 23 | Browser download audit checklist | Privacy users; inspect exported files | Defer; DataPort/ZipShareCheck overlap |
| 24 | Local JSON schema sample maker | Developers; generate valid fixture data | Shortlist; schema tools are mature |
| 25 | Webhook retry timeline simulator | Developers; reason about retry schedules | Shortlist; CronPilot/Runbook boundary needs care |
| 26 | Data retention cost worksheet | Small teams; estimate storage savings | Defer; assumptions are provider-specific |
| 27 | Household appliance handover card | Renters; record condition and serials | Defer; Handover overlap |
| 28 | Repair shop quote comparison sheet | Consumers; compare labor/parts assumptions | Defer; QuoteKit/FlatCompare PR overlap |
| 29 | Small charity donation acknowledgment | Volunteer treasurers; create receipts | Defer; compliance and tax claims |
| 30 | Plain-language cancellation evidence pack | Consumers; record provider, date and confirmation | Shortlist; provider instructions go stale |

### Competitive validation for the selected BillSplit upgrade

- [Splitwise](https://www.splitwise.com/) offers ongoing group balances and expense tracking. It is broader than a one-off named receipt.
- [Tricount](https://www.tricount.com/features) supports shared group/trip expenses and settlement. Its group workflow is more comprehensive than a quick copyable result.
- [Spliit](https://spliit.app/) is an open-source alternative for shared expenses. Its existence makes a generic splitter a poor opportunity.
- The narrow upgrade selected is named, exact, copyable one-time settlement output inside the existing BillSplit calculator. Feasibility and maintenance are low; names are ephemeral page state and never sent or stored. No account, backend, payments or messaging integration is claimed.

### Search and quality guidance

Potential intents: “split restaurant bill with names”, “copy per-person bill breakdown”, and “share exact bill shares”. The landing page continues to explain the actual calculator; no keyword-only pages are added. Google Search Essentials recommends helpful, reliable, people-first pages and crawlable links: https://developers.google.com/search/docs/essentials. Sitemap guidance says to list preferred canonical URLs: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap.

### Evidence and remaining work

Competitor feature pages establish existing alternatives, not demand. No search-volume exports, Search Console data, user interviews or conversion data were available. Validate the named-receipt flow with at least five small groups before adding item-level custom splits. Technical SEO and live indexing are separate; indexing and ranking remain unverified.


## 2026-12-17 — Butagaz comparison regression review

The current-day 32-hypothesis screen is maintained in [competition/2026-12-17/IDEAS.md](competition/2026-12-17/IDEAS.md). For this run, repository quality evidence outranked another speculative product: the latest CI log isolated one failing Butagaz assertion. The current government-set depot prices are EGP 300 for 12.5 kg and EGP 600 for 25 kg effective 10 December 2026, making both EGP 24/kg; the UI should therefore show no savings at the defaults. The test's custom comparison uses EGP 580 for the 25 kg cylinder, making that cylinder cheaper per kg and placing the positive saving on the first (best) sorted row. Sources: [Al-Masdar, 10 Dec 2026](https://www.almasdar.com/176912), [Youm7, 10 Dec 2026](https://www.youm7.com/story/2026/12/10/الجريدة-الرسمية-تنشر-قرارًا-جديدًا-بأسعار-أسطوانات-البوتاجاز-والغاز-الصب/7650155). This is a regression-test correction, not new demand validation.

## 2026-12-25 — Tasleem: website project handoff record

**Audience and intent:** Arabic-speaking freelance web developers and small studios preparing a website/app handoff. Primary search intent: Arabic website project handover checklist / محضر تسليم مشروع موقع.

**Evidence and alternatives reviewed (2026-12-25):**
- Dropbox freelancer offboarding checklist: https://www.dropbox.com/resources/freelancer-offboarding-checklist — practical guidance on final scope, deliverables, context and permissions.
- FileCheckout website handoff checklist: https://www.filecheckout.com/blog/website-handoff-checklist-for-freelancers — website-specific items including source, accounts, database and design assets.
- Lineproof freelance project handoff checklist: https://getlineproof.com/freelance-project-handoff-checklist/ — emphasizes ownership, acceptance, open work and support boundaries.
- Checklister client handover PDF: https://checklist.com/downloads/pdf/client-project-handover-checklist.pdf — printable checklist with roles, scope and acceptance basis.

**Differentiation hypothesis:** a compact Arabic RTL browser tool that tracks five technical closeout stages, shows completion, and exports a portable Markdown record without signup, network calls or credential collection. The alternatives are mostly articles or static templates; this tool turns the workflow into an interactive local checklist. This is a product hypothesis, not validated demand.

**Risks and limits:** it cannot verify live links, actual account ownership, access transfer, payment or legal acceptance. The export explicitly states these limits. Do not put secrets in the report.


## 2026-12-25 — Fresh opportunity scan and Tasleem security improvement

### 32 candidate opportunities reviewed

Reviewed the dated public candidate set contributed in PR #38, file competition/2026-12-25/IDEAS.md. It contains 32 hypotheses, cross-checked against the current 124-project main tree:

1. Newborn feeding/diaper/sleep log (radea)
2. Egypt child vaccination schedule (laqahati)
3. Local EXIF viewer/remover (basma-exif)
4. Home blood-pressure log (daghty)
5. Classroom seat assignment with constraints (maqadi)
6. Arabic Leitner flashcards (bitaqati)
7. Arabic typing speed/accuracy practice (naqrati)
8. Annualized job-offer comparison (offer-compare-ar)
9. Multiplication-table practice (darbati)
10. Fair elder-care rota (nubati)
11. Gold/cash zakat calculator
12. Egyptian tiered utility bill calculator
13. Umrah budget planner
14. Used-car inspection
15. Subscription renewal reminder
16. Text version comparison
17. Document copy-stamp
18. Shift planner
19. Unit-price shelf comparison
20. Upload file/link preflight
21. Translator token counter
22. Egypt train timetable
23. Schengen requirements guide
24. SMS transaction classifier
25. Arabic text normalization
26. Egyptian savings certificate return calculator
27. Exam revision planner
28. Freelancer hourly-rate calculator
29. DPI/print-size converter
30. Medication reminder
31. WHO child growth percentile chart
32. Pregnancy week calculator.

This is a screening set, not proof of 32 validated markets. Several overlap main products (zakat, waterbill-eg, umrah-fund, usedcarcheck, subwatch, textdiff, stamp-my-copy, shiftlog, shelfprice, uploadready, tokenlens, train-eg, schengen-ar, smsqisma, tanqih, savingcert, revision-plan and sa3a). Medical calculations were deferred for safety and data-quality reasons. The ten candidate implementations remain on an open PR and are not published products.

### Why improve Tasleem instead of adding another app

Tasleem already creates a handoff record and explicitly warns users not to put passwords/API keys in it. That relied on the user noticing the warning. A local pre-export guard is a bounded improvement with no external service, account or upload.

Competitor evidence:
- Dropbox freelancer offboarding (https://www.dropbox.com/resources/freelancer-offboarding-checklist), reviewed 2026-12-25: scope completion, deliverables and secure file/access handoff.
- Lineproof handoff checklist (https://getlineproof.com/freelance-project-handoff-checklist/), reviewed 2026-12-25: deliverable versions, owners, open items, support limits and retention.
- Checklister client handover (https://checklist.com/client-project-handover-checklist), reviewed 2026-12-25: customizable handoff, acceptance basis, access tests and print/export.
- GitGuardian detector documentation (https://docs.gitguardian.com/secrets-detection/quick_start), reviewed 2026-12-25: specific/generic detectors, post-validation and placeholder filtering.
- TruffleHog (https://github.com/trufflesecurity/trufflehog), reviewed 2026-12-25: broad source scanning and provider verification. These are materially more comprehensive than Tasleem's limited pattern tripwire.

### Implemented boundary

Tasleem checks only user-entered project/client/owner/URL/notes fields for selected common token/key formats and generic secret-like assignments. It returns detector labels only, blocks copy/download while a match is present, and runs entirely in the browser. It does not scan repositories, attachments, browser storage or every possible credential format; it cannot prove a report is safe. Users should not paste secrets into handoff notes at all.

### Search guidance checked
- Google Search Essentials: https://developers.google.com/search/docs/essentials
- People-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Crawlable links: https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- Sitemap best practices: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap

No SEO landing page or keyword doorway was added in this cycle.


## 2026-12-26 — Daily discovery: small workflow gaps

Screened 30 directions across small business, education, household administration, personal finance, privacy/data portability, accessibility and local-first utilities. The full candidate table, overlap decisions and top ten are in [competition/2026-12-26/IDEAS.md](competition/2026-12-26/IDEAS.md).

The strongest small-business signal was a 21 Dec 2026 discussion about comparing supplier offers with different pack sizes, minimums, delivery charges and usable-unit costs: https://www.reddit.com/r/smallbusiness/comments/1yq3jgl/trying-to-organize-suppliers-and-pricing/. Existing products already cover this space deeply: Sorsivo, Boa Procurement, Proceny, CostRift and TradeBeyond. PackValue and QuoteKit also overlap locally, so no standalone product is justified.

Return-window tracking is crowded. ReturnMate, SnapReturn, ReturnGuard and Returno advertise reminders, receipt capture and refund status. ReceiptVault Lite and ClaimFlow cover adjacent workflows. Do not create another return tracker.

For accessibility, Pa11y provides CLI/CI/dashboard tooling and WAVE combines automated findings with human evaluation. AccessMap should remain an explicitly narrow source-level teaching aid until its results are benchmarked against mature tools.

### Sources
- Supplier comparison discussion (21 Dec 2026): https://www.reddit.com/r/smallbusiness/comments/1yq3jgl/trying-to-organize-suppliers-and-pricing/
- Sorsivo: https://sorsivo.com/solutions/supplier-quote-comparison
- Boa Procurement: https://www.useboa.com/procurement/quote-comparison
- Proceny: https://proceny.com/features/quote-comparison
- CostRift: https://costrift.com/compare-supplier-quotes
- Pa11y: https://pa11y.org/
- WAVE: https://wave.webaim.org/
- Google Search Central SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google crawlable links: https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- Google sitemap guidance: https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview


## Fresh opportunity screen — 2026-12-26 (30 hypotheses)

These are discovery hypotheses, not evidence of demand. Scores are qualitative feasibility/risk notes; no market-size or search-volume claims are made.

| # | Opportunity | Audience / locale | Query intent | Existing gap / decision | Feasibility | Privacy / maintenance |
|---:|---|---|---|---|---|---|
| 1 | Supplier invoice line matcher | Small retailers / Egypt/Arabic | match supplier invoice rows to purchase orders | manual matching | low | local CSV parsing; no finance credentials |
| 2 | School fee installment calendar | Parents/schools / Egypt/Arabic | school fees installment planner | generic calendar apps | low | manual amounts only |
| 3 | Shared appliance warranty timeline | Households / Global/Arabic | warranty expiry tracker | warranty apps | medium | local reminders/export only |
| 4 | Accessible PDF reading order checklist | Educators/admins / Arabic/English | PDF reading order checker | PAC, Acrobat | medium | manual file inspection |
| 5 | Rental move-in meter record | Tenants / Egypt/Arabic | move in utility meter record | generic notes | low | local photos/notes |
| 6 | Freelance scope change ledger | Freelancers / Arabic/English | scope change approval log | project management suites | low | local export |
| 7 | Food allergen cross-contact planner | Small kitchens / Arabic | allergen prep checklist | enterprise kitchen systems | high | safety-critical; no medical claims |
| 8 | Care shift handover board | Families / Arabic | caregiver shift handover checklist | care platforms | medium | sensitive household data |
| 9 | Public transport fare comparer | Commuters / Egypt/Arabic | commute fare comparison | maps/transit apps | medium | requires maintained fare data |
| 10 | Student exam topic confidence map | Students / Arabic | exam topic confidence tracker | flashcard apps | low | local-only learning data |
| 11 | Small shop supplier price history | Retailers / Egypt/Arabic | supplier price history spreadsheet | inventory suites | medium | manual entries; no scraping |
| 12 | Home maintenance part compatibility log | Homeowners / Arabic | appliance spare part compatibility | manufacturer portals | medium | manual model numbers |
| 13 | Personal document expiry bundle | Families / Egypt/Arabic | family document expiry checklist | calendar apps | low | sensitive document metadata |
| 14 | Community event volunteer rota | Organizers / Arabic | volunteer shift rota | When2Meet, SignUpGenius | medium | no accounts in MVP |
| 15 | Arabic keyboard shortcut trainer | Learners / Arabic | Arabic typing shortcut practice | typing tutors | low | no personal data |
| 16 | Accessible color token auditor | Frontend teams / Global | design token contrast audit | Stark, axe | medium | computed colors require browser |
| 17 | Website form field inventory | Agencies / Arabic/English | website form inventory export | browser devtools | low | static HTML only |
| 18 | Local data retention register | Small organizations / Arabic/English | data retention schedule template | OneTrust, spreadsheets | high | legal/compliance implications |
| 19 | Invoice payment allocation planner | Freelancers / Arabic | allocate partial payments to invoices | accounting suites | medium | manual figures only |
| 20 | Used device condition report | Resellers / Arabic | used phone condition checklist | marketplace templates | low | manual inspection |
| 21 | Household bulk purchase split | Families / Arabic | bulk grocery split calculator | split bill apps | low | local only |
| 22 | Classroom accommodation note planner | Teachers / Arabic | classroom accommodation planning | LMS tools | high | sensitive disability data |
| 23 | Website redirect chain worksheet | Developers / Global | redirect chain analyzer | Screaming Frog | medium | requires URL fetch |
| 24 | Privacy notice change highlighter | Consumers / Arabic/English | privacy policy change comparison | Polisis, diff tools | medium | no legal interpretation |
| 25 | Water tank refill log | Households / Egypt/Arabic | water tank refill tracker | generic logs | low | local data |
| 26 | Workshop job photo checklist | Repair shops / Arabic | repair job before after checklist | shop software | low | local images only |
| 27 | Medication schedule print sheet | Caregivers / Arabic | medicine schedule printable | medication apps | high | health safety risk |
| 28 | Donation receipt organizer | NGOs / Arabic | donation receipt log | accounting tools | medium | sensitive donor data |
| 29 | Arabic subtitle line-length checker | Video editors / Arabic | subtitle line length checker Arabic | Subtitle Edit | low | local SRT parsing |
| 30 | Website heading and landmark outline | Frontend teams / Arabic/English | HTML landmark outline checker | axe, WAVE | low | static source only |

### Selected improvement: AccessMap ID-reference integrity
AccessMap already checks common static HTML accessibility patterns. The next bounded gap was unresolved references in `label[for]` and ARIA IDREF/IDREFS attributes. The shipped check is local, dependency-free, and explicitly scoped to pasted source snapshots. It does not infer runtime DOM state or certify WCAG conformance.

### Competitor validation (checked 2026-12-26)
- WAVE (WebAIM): browser extension, online checker and paid API; useful visual feedback, but automated results still need human interpretation. https://wave.webaim.org/
- axe-core / axe DevTools (Deque): mature rule engine and developer integrations; still cannot decide every context-dependent accessibility requirement. https://github.com/dequelabs/axe-core
- Pa11y: open-source automated accessibility testing for CI and command-line workflows. https://pa11y.org/
- Equalify: open-source multi-page HTML/PDF scanning, scheduled audits and blocker tracking. https://github.com/EqualifyEverything/equalify
- W3C WAI tools list and selection guidance explain tool capabilities and limitations: https://www.w3.org/WAI/test-evaluate/tools/list/ and https://www.w3.org/WAI/test-evaluate/tools/selecting/
- Stanford's accessibility testing guidance notes automated tools can miss issues and that manual testing is necessary: https://uit.stanford.edu/accessibility/testing/tools

### Decision
No new standalone idea was selected. The existing AccessMap workflow had a concrete, testable gap and was cheaper to improve than shipping another generic checker. Audience: frontend developers and small agencies working with static HTML; language: English now, with Arabic guidance a later validation question. Query intent: check missing HTML label/ARIA references. Cost: low, no runtime dependencies. Privacy: pasted HTML stays in the current browser; no network request is added. Maintenance: regex/static source heuristic only.

### SEO / content policy
No landing-page route or metadata changed in this release. Google Search Central's current people-first guidance was checked on 2026-12-26: https://developers.google.com/search/docs/fundamentals/creating-helpful-content . We avoided creating 30 thin landing pages; these ideas are recorded for prioritization only. Technical SEO and indexing remain separate; no Search Console evidence is available.


## Fresh opportunity screen — 2026-12-27 (30 hypotheses)

Screened during this run across household/admin, small business, education, personal finance, privacy/data portability, accessibility and open-source maintenance. These are hypotheses, not validated demand. “Defer” means the concept overlaps an existing Solving tool or requires evidence/integrations beyond a safe MVP.

| # | Area | Opportunity | Audience / language | Query intent | Feasibility and boundary |
|---:|---|---|---|---|---|
| 1 | Household | Appliance serial/model inventory with warranty evidence | Households / Arabic | Find model number and warranty organizer | Medium; local notes, no manufacturer lookup |
| 2 | Household | Move-out room condition checklist | Renters / Arabic | Rental move-out inspection checklist | Low; photo checklist only |
| 3 | Household | Shared freezer batch/date ledger | Families / Arabic | Freezer food date tracker | Low; manual entries, no food-safety guarantee |
| 4 | Household | Water filter cartridge change log | Households / Arabic | Water filter replacement reminder | Low; user-supplied intervals |
| 5 | Household | Home paint color and batch register | Homeowners / Global | Save wall paint color codes | Low; local export |
| 6 | Small business | Supplier delivery discrepancy log | Retail / Arabic | Record short or damaged deliveries | Low; no supplier integration |
| 7 | Small business | Cash purchase receipt-to-job allocator | Repair shops / Arabic | Allocate material receipts to jobs | Medium; manual accounting only |
| 8 | Small business | Pop-up stall stock count sheet | Micro-retail / Arabic | Temporary stall stock count | Low; overlaps inventory tools, defer |
| 9 | Small business | Service quote expiry tracker | Freelancers / Arabic | Track quotation validity dates | Low; overlaps CRM, defer |
| 10 | Small business | Reusable packaging deposit ledger | Food vendors / Arabic | Track reusable container deposits | Medium; needs local workflow validation |
| 11 | Education | Oral exam practice timer and rubric | Students / Arabic | Oral exam practice rubric | Low; no grading claims |
| 12 | Education | Lab equipment checkout sheet | Schools / Arabic | Track borrowed lab equipment | Low; local-only |
| 13 | Education | Citation DOI/URL field completeness check | Students / English/Arabic | Check bibliography completeness | Medium; no DOI API lookup |
| 14 | Education | Study group session notes exporter | Students / Arabic | Study group meeting notes template | Low; generic notes, weak differentiation |
| 15 | Education | Offline spelling dictation practice | Learners / Arabic | Arabic spelling dictation practice | Medium; audio and curriculum maintenance |
| 16 | Personal finance | Irregular income envelope planner | Freelancers / Arabic | Budget irregular freelance income | Medium; no bank sync |
| 17 | Personal finance | Installment due-date collision calendar | Households / Arabic | View overlapping installment dates | Low; overlaps finance planners, defer |
| 18 | Personal finance | Shared utility bill contribution ledger | Households / Arabic | Split household utility contributions | Low; overlaps BillSplit, defer |
| 19 | Personal finance | Refund evidence checklist | Consumers / Arabic | Prepare online purchase refund evidence | Low; legal rules vary |
| 20 | Personal finance | Subscription price-change log | Consumers / Arabic | Track subscription price increases | Low; overlaps SubWatch, defer |
| 21 | Privacy | Image filename privacy scrubber | Consumers / Global | Remove personal details from filenames | Low; local batch rename plan |
| 22 | Privacy | Clipboard sensitive-data timer guide | Developers / Global | Reduce accidental secret exposure | Medium; browser permissions risks |
| 23 | Privacy | Local JSON schema minimizer | Developers / Global | Remove unused fields from JSON samples | Medium; schema inference limits |
| 24 | Privacy | Data export field dictionary generator | Small teams / Global | Document personal-data export fields | Medium; legal review needed |
| 25 | Accessibility | ARIA live-region inventory | Frontend teams / Global | Find live regions in HTML | Low; static-only caveat |
| 26 | Accessibility | Keyboard focus order annotation sheet | Frontend teams / Global | Document keyboard focus sequence | Low; manual annotation |
| 27 | Accessibility | Accessible error-message checklist | Frontend teams / Global | Review form validation messages | Low; complements AccessMap |
| 28 | Open source | Self-hosted status-page incident note formatter | Maintainers / Global | Format status incident updates | Low; overlaps ops tools, defer |
| 29 | Open source | License notice inventory from package lock | Developers / Global | Review dependency license inventory | High; license parsing accuracy |
| 30 | Open source | Changelog fragment validator | Maintainers / Global | Validate changelog release sections | Low; niche developer utility |

### Selected improvement: static source false-positive reduction in AccessMap

The selected audience is frontend developers and small agencies pasting HTML snapshots for a first-pass review. The intent is to check common HTML accessibility issues without uploading source. A specific defect was that comments, scripts, and styles could contain strings resembling tags and be interpreted as active markup. Removing these non-markup regions before the existing checks is a small, testable correction with no new runtime dependency.

### Competitor evidence (checked 2026-12-27)

- WAVE offers an online checker and browser extensions, including rendered/dynamic-page review. AccessMap does not offer rendered page inspection or WAVE's visual annotation: https://wave.webaim.org/
- axe-core is a mature accessibility engine designed for integration into test environments; AccessMap's heuristic scanner is not a substitute: https://github.com/dequelabs/axe-core
- Pa11y provides automated accessibility testing through CLI/CI workflows; AccessMap remains a paste-and-review static snapshot: https://pa11y.org/
- W3C WAI lists evaluation tools and explicitly cautions that tools cannot evaluate all accessibility aspects; human judgement is required: https://www.w3.org/WAI/test-evaluate/tools/list/ and https://www.w3.org/WAI/test-evaluate/tools/selecting/
- UK DWP guidance also notes automated tools are a starting point, not a guarantee: https://accessibility-manual.dwp.gov.uk/tools-and-resources/automated-accessibility-testing

### Engineering and privacy assessment

Implementation cost is low: a deterministic preprocessor plus fixtures. Maintenance risk remains moderate because regex is not a full HTML tokenizer and malformed/unclosed raw-text elements need future parser-level handling. No HTML leaves the browser, no account is required, and no source is persisted. Search intent is narrow: “ignore script/comment HTML in accessibility source checker”; no separate landing page was justified.

### Search guidance checked 2026-12-27

Google Search Central says content should be useful, original and people-first, and that technical eligibility does not guarantee crawling, indexing or ranking. This functional fix does not warrant a new SEO page or metadata change: https://developers.google.com/search/docs/fundamentals/creating-helpful-content and https://developers.google.com/search/docs/essentials.


## 2026-12-28 — Fresh opportunity screen and Qafla competitor check

### Thirty fresh hypotheses screened
These are idea hypotheses, not validated demand. The screen was used to avoid shipping a duplicate when a correctness improvement had clearer value.

| # | Area | Hypothesis | Initial disposition |
|---:|---|---|---|
| 1 | Consumer | Warranty expiry timeline from receipt photos | Defer; needs OCR accuracy and reminders |
| 2 | Consumer | Product recall lookup by barcode | Defer; reliable recall feeds required |
| 3 | Consumer | Return-window tracker with proof checklist | Defer; policy varies by merchant |
| 4 | Consumer | Shared appliance repair history | Defer; low urgency for one-off users |
| 5 | Consumer | Travel document expiry planner | Defer; sensitive data handling |
| 6 | Small business | Petty-cash voucher register | Defer; overlaps cash books |
| 7 | Small business | Stocktake variance worksheet | Defer; needs item import and units |
| 8 | Small business | Supplier price-change ledger | Defer; overlaps purchasing spreadsheets |
| 9 | Small business | Shift handover note with sign-off | Defer; overlaps task/shift logs |
| 10 | Small business | Cash collection route sheet | Defer; local route and cash-security concerns |
| 11 | Education | Lab equipment checkout register | Defer; needs multi-user coordination |
| 12 | Education | Group assignment contribution log | Defer; trust and dispute concerns |
| 13 | Education | Exam timetable collision checker | Defer; calendar import needed |
| 14 | Education | Citation completeness checker for student drafts | Defer; source parsing limitations |
| 15 | Education | Offline Arabic dictation worksheet | Defer; audio/content maintenance |
| 16 | Household/admin | Appliance maintenance interval log | Defer; overlaps generic reminders |
| 17 | Household/admin | Shared utility meter reading ledger | Defer; overlaps household bill tools |
| 18 | Household/admin | School fee schedule organizer | Defer; school-specific formats |
| 19 | Household/admin | Document expiry checklist for a family | Defer; sensitive document storage |
| 20 | Household/admin | Rotating shared chores board | Defer; coordination and sync needed |
| 21 | Personal finance | Irregular income cash runway planner | Defer; overlaps budget tools |
| 22 | Personal finance | Installment affordability stress test | Defer; assumptions could mislead |
| 23 | Personal finance | Debt payoff scenario comparison | Defer; crowded category |
| 24 | Personal finance | Cash envelope allocation worksheet | Defer; overlaps budget planners |
| 25 | Privacy/data portability | PDF metadata inspection and scrubber | Defer; format/security edge cases |
| 26 | Privacy/data portability | Local contacts export deduplicator | Defer; vCard parsing and data sensitivity |
| 27 | Privacy/data portability | Browser bookmark export normalizer | Defer; browser export variants |
| 28 | Accessibility | Heading outline and skipped-level inspector | Research further; static/dynamic gap |
| 29 | Accessibility | Keyboard focus sequence worksheet | Defer; rendered DOM needed |
| 30 | Open-source alternative | Local incident handoff note builder | Defer; overlaps OpsRunbook |

### Qafla alternative evidence (checked 2026-12-28)
- Posflect documents POS shift opening and closing with expected-vs-counted cash and shift history: https://posflect.com/docs/pos-checkout/shifts/
- QuantDev offers both a cash-register closeout worksheet and a denomination count sheet: https://quantdev.co/en/tools/cash-register-close and https://quantdev.co/en/tools/cash-count-template
- RH Now offers a daily retail register/payment reconciliation worksheet covering opening float, refunds, paid-outs and variance: https://rhnow.com/pages/retail-register-reconciliation
- Fuze Store includes an end-of-day cash count template with denomination rows and variance: https://www.fuze-store.com/resources

These alternatives confirm the task is real but also show that Qafla is not a novel category. Its defensible scope is an Arabic-first, Egyptian-pound, no-account worksheet for a manual closeout, not a POS replacement. No search-volume, conversion, or field-demand data was available. The chosen work this cycle is correctness hardening, not a new product.


### 2026-12-28 — Qafla amount-format regression

A focused input-format review found that the parser rejected `1,250` because a lone comma was always treated as a decimal separator. The parser now distinguishes an unambiguous three-digit thousands grouping from decimal-comma input. Regression cases cover Western and Arabic separators, grouped integers, mixed thousands/decimal notation, decimal comma, and malformed grouping.

Current competitor references rechecked:
- [Loyverse shift management](https://help.loyverse.com/help/shift-management-loyverse-pos) documents expected-versus-actual cash reconciliation, cash in/out, and shift reports.
- [Odoo POS 16](https://www.odoo.com/documentation/16.0/applications/sales/point_of_sale.html) documents denomination-based cash counting during closing control.
- [Tillsheet](https://apps.apple.com/eg/app/tillsheet-count-money/id6806662791) describes per-denomination closeout, blind count, saved protocol and offline use.

The opportunity remains a narrow Arabic/Egyptian-pound manual closeout worksheet. No field validation, market-size or search-volume evidence is claimed. Google Search Central people-first guidance (updated 2026-10-05) supports prioritizing a useful correction over creating another thin landing page: https://developers.google.com/search/docs/fundamentals/creating-helpful-content.


## 2026-12-29 — Fresh idea screen (30 hypotheses, not demand claims)

The current catalog already contains 127 projects. This screen deliberately favors extensions or narrow workflow ideas over another generic calculator. Concepts were checked against the existing project names and the public alternatives below. No item is treated as validated demand.

| # | Area | Fresh hypothesis | Initial disposition |
|---:|---|---|---|
| 1 | Consumer | Parcel failed-delivery evidence pack | Defer: overlaps general receipt/document capture; validate courier-specific workflow first |
| 2 | Consumer | Household shared recurring-charge split calendar | Defer: overlaps SubWatch and BillSplit |
| 3 | Consumer | Used-appliance condition checklist with photo evidence | Explore: distinct from UsedCarCheck and HomeCare |
| 4 | Consumer | Utility meter reading drift detector | Defer: WaterBill/GasBill/Kilowatt tools cover adjacent calculations |
| 5 | Consumer | Event vendor deposit and cancellation ledger | Explore: narrow evidence workflow, but interview event organizers first |
| 6 | Small business | Supplier lead-time variance notebook | Explore: operational data gap; validate against reorder and QuoteKit workflows |
| 7 | Small business | Purchase-order versus delivered-quantity discrepancy sheet | Explore: concrete receiving workflow; compare with inventory/POS suites |
| 8 | Small business | Cash float handover with dual sign-off | Defer: overlaps Qafla and Tasleem |
| 9 | Small business | Food prep yield and waste variance log | Defer: overlaps DishCost and CookPower |
| 10 | Small business | Customer credit promise-to-pay follow-up board | Defer: overlaps Hassalty and LatePay |
| 11 | Education | Lab equipment checkout and return evidence | Explore: distinct from general Jadwali/exam planning |
| 12 | Education | Group assignment contribution log with export | Defer: needs anti-surveillance and consent design |
| 13 | Education | Exam accommodation request checklist | Explore cautiously: avoid collecting sensitive diagnoses or health details |
| 14 | Education | Syllabus change impact tracker | Explore: version diff for course dates and assessment weights |
| 15 | Education | Lab practical station reset checklist | Explore: low-risk repeatable workflow for teaching labs |
| 16 | Household/admin | Appliance filter and consumable compatibility notebook | Defer: HomeCare already covers maintenance records |
| 17 | Household/admin | Rental move-in photo-to-room index | Explore: distinguish from Tasleem handover and RentView |
| 18 | Household/admin | Home renovation variation-order ledger | Explore: scope, approval and cost deltas without becoming a full PM suite |
| 19 | Household/admin | Shared building water-tank cleaning log | Explore: local facility workflow, validate with building managers |
| 20 | Personal finance | Bank fee statement line-item explainer | Explore: narrow fee taxonomy, no account connection |
| 21 | Personal finance | Cash-envelope allocation rehearsal | Defer: overlaps DebtPlan and SavingCert |
| 22 | Personal finance | Installment early-settlement comparison | Defer: overlaps RealInstallment |
| 23 | Personal finance | Household irregular-expense sinking-fund planner | Defer: overlaps UmrahFund/SavingCert |
| 24 | Privacy/data portability | Batch filename and metadata disclosure report | Defer: overlaps Basma EXIF and DataPort |
| 25 | Privacy/data portability | PDF redaction leak checker for hidden text layers | Explore: meaningful privacy gap; compare with mature PDF redaction tools before implementation |
| 26 | Privacy/data portability | Browser export package manifest and missing-file audit | Explore: complements DataPort without claiming automatic migration |
| 27 | Accessibility | Static HTML custom-element/native-tag boundary regression suite | Selected as AccessMap quality improvement; reduces false positives in current scanner |
| 28 | Accessibility | Accessible-name IDREF graph visualizer | Defer: overlaps AccessMap; could be a focused next extension after differential tests |
| 29 | Accessibility | Form validation error-summary association checker | Explore: real gap, but requires careful static-vs-rendered labeling |
| 30 | Open-source alternatives | Local-first changelog and release-note evidence builder | Defer: overlaps CommitSmith; needs a clearly distinct audience |

### Evidence and shortlist rationale

- **AccessMap quality opportunity:** axe-core supports browser, static and in-memory testing; Pa11y and Pa11y CI support rendered URL/local-file workflows and CI/sitemap runs; WAVE provides rendered-page evaluation and browser extensions. Their capabilities make a differential corpus more valuable than expanding AccessMap's heuristic rule count. Sources: [axe-core](https://github.com/dequelabs/axe-core), [Pa11y](https://pa11y.org/), [Pa11y CI](https://github.com/pa11y/pa11y-ci), [WAVE](https://wave.webaim.org/).
- **PDF redaction verification:** shortlisted only for research; do not claim safe redaction without testing text extraction, metadata, embedded files, annotations and visual overlays against established PDF tooling.
- **Receiving discrepancy notebook:** shortlist for user interviews, not a build decision; compare with inventory systems and spreadsheet workflows before proceeding.
- **Search intent:** initial query families are task-based (e.g. “check PDF redaction hidden text”, “compare purchase order to delivery quantity”, “track supplier lead time variance”) and problem-aware. No keyword-volume, ranking or demand claims are made.
- **Decision:** ship no new product from this screen. Improve AccessMap's correctness first because the repository already has a relevant product and the defect is reproducible.


## 2026-12-29 — Qafla report-integrity finding

A source-level review found a concrete reporting defect: the browser form collected card and digital payment totals, but the UI adapter passed only cash movement fields to the calculation model. The report consequently displayed zero for non-cash totals even when the user entered values. The adapter now forwards both fields; the calculation continues to exclude them from physical drawer cash. This is a correctness fix, not evidence of user demand.

Competitor evidence checked 2026-12-29: [Loyverse shift management](https://help.loyverse.com/help/shift-management-loyverse-pos), [TillClosr](https://tillclosr.com/), [TIJAR shift close](https://tijar.app/en/features/shift-close-cash-count), [DOKUNTAG Cash Close](https://publish.dokuntag.com/en/apps/cash-close). Public descriptions indicate that cash counting, expected-versus-actual reconciliation and reporting are established features. Qafla's narrow differentiation remains a lightweight Arabic, no-account browser worksheet; no competitor comparison proves product-market fit.

Thirty fresh opportunity hypotheses reviewed across consumer, small-business, education, household/admin, personal finance, privacy and accessibility: warranty register; rental handover checklist; freezer expiry rotation; household meter handover; recurring bill calendar; school consent pack; Arabic spelling drills; spaced-recall planner; tutor attendance slips; supplier delivery discrepancy log; reusable-container deposit ledger; repair intake tickets; tailoring measurement card; market-stall margin sheet; freelancer irregular-income planner; invoice due-date tracker; subscription cancellation checklist; bank CSV column mapper; privacy-safe file renamer; local document redaction checklist; personal-data export manifest; accessible form label checker; keyboard-flow recorder; contrast token linter; caption QA checklist; plain-language PDF checker; offline medication list template; family document expiry tracker; shared household inventory; volunteer rota planner. These remain hypotheses and were not shipped without stronger user evidence.

Google Search Central checked 2026-12-29: create people-first content and use crawlable descriptive links; avoid search-first thin pages. [Helpful content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).


# Fresh opportunity screen — 2027-01-01

This pass screened 30 small, bounded opportunities across consumer, small-business, education, household, finance, privacy and accessibility workflows. They are hypotheses, not validated demand. The screen was used to avoid duplicating existing Solving products and the ten candidates currently visible in open PR #52.

| # | Opportunity hypothesis | Audience / intent | Screen decision |
|---:|---|---|---|
| 1 | Gross sales roll-up across cash/card/wallet at shift close | Egyptian shop cashier; Arabic cash close report | Shipped as a Qafla report enhancement; no new app |
| 2 | Supplier quote normalization by unit and delivery cost | Small retailers; compare supplier quotations | Defer; adjacent quote-comparison SaaS is established and scope needs real sample quotes |
| 3 | Delivery short/overage evidence sheet | Small shops; record supplier delivery mismatch | Explore; distinguish from invoice/accounting suites with a printable offline proof sheet |
| 4 | Customer-credit ageing by promised date | Neighborhood shops; track informal receivables | Defer; overlaps accounting/credit-ledger products and needs privacy safeguards |
| 5 | Perishable batch expiry board | Grocers; expiry date and FIFO reminder | Explore only with real inventory workflow evidence; avoid duplicating stock tools |
| 6 | Petty-cash voucher pack | Microbusinesses; printable petty cash log | Defer; generic forms are easy to copy and low differentiation |
| 7 | Repair intake and device condition handover | Phone repair shops; intake checklist | Explore; requires field interviews and evidence of dispute frequency |
| 8 | Supplier statement discrepancy checklist | Bookkeepers; reconcile supplier statements | Defer; higher accounting correctness and CSV-format burden |
| 9 | Shift handover exceptions board | Small retail teams; record unresolved shift issues | Defer; overlaps handover and shop operations tools |
| 10 | Daily gross-margin snapshot from manual inputs | Small merchants; calculate sales less cost | Defer; avoid presenting unaudited inputs as accounting truth |
| 11 | Oral-reading practice log | Arabic teachers/parents; track reading fluency | Explore; needs careful child privacy and no diagnosis claims |
| 12 | Classroom accommodation handoff sheet | Teachers; communicate non-sensitive learning supports | Explore cautiously; avoid collecting sensitive student health data |
| 13 | Exam seating plan with accessibility constraints | Schools; printable seating arrangement | Defer; existing classroom/attendance products and complex constraints |
| 14 | Lab equipment checkout sheet | School labs; track borrowed equipment | Explore; narrow paper-to-digital gap, validate school process |
| 15 | Parent trip-consent pack | Schools; bilingual printable consent forms | Defer; legal wording varies by jurisdiction |
| 16 | Lesson timing and materials checklist | Tutors; plan a class session | Reject as low differentiation without a specific teaching workflow |
| 17 | Family appliance maintenance calendar | Households; filter/service interval tracker | Explore; adjacent home-maintenance products exist, needs offline-simple wedge |
| 18 | Moving-day utility meter handover log | Renters; document readings and photos | Explore; local utility process and evidence requirements need validation |
| 19 | Emergency household contact card | Families; printable emergency contact sheet | Defer; sensitive data and many existing templates |
| 20 | Warranty claim evidence bundle | Consumers; organize receipt/date/serial/evidence | Defer; overlaps receipt/claim products already in Solving |
| 21 | Subscription renewal cost calendar | Households; identify upcoming recurring charges | Defer; overlaps finance trackers and bank-linked budget apps |
| 22 | Envelope budget closeout without bank sync | Privacy-focused households; offline cash envelope review | Defer; crowded category with Actual Budget, Goodbudget and GnuCash |
| 23 | Irregular-income bill buffer planner | Freelancers; allocate volatile income to due bills | Explore; local currency and irregular-pay assumptions need interviews |
| 24 | Shared household savings milestone sheet | Couples/families; offline goal contributions | Defer; needs collaboration/sync or careful single-device boundary |
| 25 | Bank CSV category-mapping preflight | Personal finance users; clean export before import | Explore; support only documented formats and keep files local |
| 26 | Contact export duplicate/field-loss preview | Migrating users; inspect VCF/CSV before import | Defer; overlaps VCard Check and DataPort |
| 27 | File-manifest portability verifier | Privacy-conscious users; verify exported files by hashes | Defer; overlaps RestoreProof and existing checksum tools |
| 28 | Local PDF redaction preflight | Freelancers; check visible/metadata leakage | Explore only if true redaction can be performed safely; avoid false security claims |
| 29 | Plain-language Arabic form explainer | Public-service applicants; understand form fields | Explore; source-specific accuracy and frequent form changes create maintenance cost |
| 30 | Keyboard-only interaction rehearsal checklist | Small web teams; manually verify focus order and dialogs | Defer; overlaps AccessMap and established tools such as Silktide/WAVE/axe |

## Finalist validation and build choice

The most defensible immediate improvement was not a new standalone product. Qafla already captures cash, card and digital sales separately, but its closeout report did not present the combined gross-sales total. The narrow upgrade adds that total without changing the physical-cash equation.

Public competitor evidence checked 2027-01-01:

- [TillClosr](https://tillclosr.com/): denomination counts, over/short checks, deposit log and multi-drawer plans; stronger multi-drawer workflow, subscription pricing, not an Arabic no-account single-tab utility.
- [TIJAR Offline](https://tijar.app/en/features/shift-close-cash-count): offline POS editions and shift cash counting; broader POS workflow and paid one-time licence, not a minimal independent browser closeout sheet.
- [CounterClose](https://apps.apple.com/us/app/counterclose/id6832674644): offline cash/card ledger, credit balances and daily closes; iPhone-focused app rather than a lightweight Arabic web report.
- [CashClerk](https://getcashclerk.com/): multi-account cashbook, receivables/payables, recurring items and exports; broader account-based business ledger.
- [Loyverse shift management](https://help.loyverse.com/help/shift-management-loyverse-pos): POS shift and cash-management workflow; requires adopting its POS environment.

These are feature comparisons from public descriptions, not hands-on tests or evidence of competitor defects. No competitor is claimed to lack a feature unless the public source makes that absence clear. Egyptian demand remains unvalidated; the U.S. SMB survey cited in the competition log is directional context only.

## Google Search guidance checked 2027-01-01

Reviewed [Google Search Essentials](https://developers.google.com/search/docs/essentials), [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), and [sitemap best practices](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). This product enhancement does not create a thin SEO landing page or alter canonical/robots/sitemap rules. Search visibility is not guaranteed by technical readiness.
