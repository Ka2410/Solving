# Product Research Addendum: Ten MVPs

Reviewed: 2026-12-12

This addendum records the first competitive checks made before implementing the ten MVPs. The products are intentionally scoped; the existence of an MVP is not evidence of product-market fit.

## 2026-12-16 discovery cycle

A fresh 30-concept pool, exclusion notes, top-ten screening and competitor references are recorded in [the 2026-12-16 idea review](competition/2026-12-16/IDEAS.md). These are hypotheses, not measured demand. No new product was forced through the build gate this cycle; the shipped code change is a regression fix to BillSplit's input validation.

## Competitive reality and differentiation

| Product | Established alternatives | What they already do well | Our narrow wedge | Explicit limitation |
| --- | --- | --- | --- | --- |
| BugPack | Sentry, GlitchTip, GitHub issue templates, browser devtools | Production error aggregation, issue tracking, team workflows | Local report assembly and pre-share secret review without an account or upload | Heuristic redaction cannot guarantee secrets are removed |
| EnvDoctor | envinfo, mise, asdf, nvm, language-specific version managers | Runtime inventory and version management | Explain pasted diagnostic output in plain language without running commands | Not a real machine scanner or auto-fixer |
| SchemaSentry | oasdiff, swagger-diff, APIDiff | Deep OpenAPI comparison, breaking-change rules, CI integration | A zero-install educational first pass with understandable checks | Not a replacement for oasdiff; no YAML or external refs |
| RestoreProof | restic check, Borg check, Kopia verify, cloud backup products | Repository consistency and backup integrity checks | Portable SHA-256 manifest for a selected set of files | Does not validate archive extraction or a complete application restore |
| LaunchCheck | Lighthouse, axe, Pa11y, html-proofer | Browser-based performance and accessibility testing, CI audits | Quick static HTML preflight with understandable checks | Not a full security, SEO, runtime or WCAG audit |
| DataPort | jq, csvkit, Miller, spreadsheet import/export | Powerful format processing and large-data pipelines | Simple browser conversion for small CSV/JSON exports | No proprietary application formats or attachment migration |
| PolicyDiff | diff tools, browser text comparison, policy monitoring services | Version comparison and change notifications | Paragraph-level readable comparison with local-only processing | No legal interpretation or significance assessment |
| AccessMap | axe-core, WAVE, Pa11y, Lighthouse | Mature accessibility rules and browser integration | Beginner-friendly static review of a few common HTML patterns | Automated checks cover only a subset of barriers |
| ReceiptVault Lite | Paperless-ngx, expense apps, warranty trackers | OCR, categorization, sync, reminders, document management | Small manual-first encrypted export workflow with no cloud account | No OCR, persistent database, or automatic reminders in this MVP |
| OpsRunbook | PagerDuty, Rootly, incident.io, runbook automation platforms | Incident lifecycle, integrations, collaboration | Tiny manual checklist with evidence-ready JSON export | No collaboration, alert ingestion, command execution, or audit-grade event store |

## Evidence consulted

- [oasdiff project and feature documentation](https://github.com/oasdiff/oasdiff): mature CLI and GitHub Action for OpenAPI diff and breaking-change checks.
- [oasdiff breaking-change documentation](https://github.com/oasdiff/oasdiff/blob/main/docs/BREAKING-CHANGES.md): demonstrates the breadth of compatibility rules required for a trustworthy contract checker.
- [oasdiff recent changes](https://www.oasdiff.com/whats-new): active maintenance and ongoing rule improvements show that API compatibility is a deep problem, not a few string comparisons.
- [Restic/Borg/Kopia comparative restore and verification analysis](https://www.melonslab.com/guides/restic-vs-borg-kopia): distinguishes metadata checks, full-data verification, and actual restore drills.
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
