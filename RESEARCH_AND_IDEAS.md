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

### Deferred validation

Parser and mitigation behavior have automated tests. The app has **not** been tested in real Excel/LibreOffice/Google Sheets installations or with real users. Validate benign fixtures through open/save/close/re-open in target applications and interview at least five developers or operations users before claiming spreadsheet compatibility.
