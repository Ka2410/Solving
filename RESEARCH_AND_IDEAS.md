# Research Notes & Product Idea Backlog

Last reviewed: 2026-12-12

This document records product patterns observed in widely adopted open-source projects and a ranked backlog for Solving. It is a discovery queue, not a promise that every idea should be built.

## What successful repositories teach us

The star counts below are dated snapshots, not quality scores or growth guarantees.

| Reference | Adoption signal | Product lesson |
| --- | ---: | --- |
| [build-your-own-x](https://github.com/codecrafters-io/build-your-own-x) | 568k+ stars (2026-12-10 snapshot) | Teach by building real systems; organize content around outcomes and technologies. |
| [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | 550k+ stars (2026-12-10 snapshot) | Curation itself can be a product when quality rules and navigation are strong. |
| [public-apis](https://github.com/public-apis/public-apis) | 504k+ stars (2026-12-10 snapshot) | A searchable, maintained catalog can remove discovery friction for a large audience. |
| [freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | 460k+ stars (2026-12-10 snapshot) | A coherent learning journey and a clear first success matter more than a pile of disconnected features. |
| [system-design-primer](https://github.com/donnemartin/system-design-primer) | 380k+ stars (2026-12-10 snapshot) | Explain difficult topics with structure, examples, exercises, and reusable reference material. |
| [Uptime Kuma](https://github.com/louislam/uptime-kuma) | 95k+ stars (self-hosted category snapshot, 2026-12-05) | Solve one operational pain end-to-end; show a real demo, screenshots, install path, integrations, motivation, and contribution guidance. |
| [awesome-selfhosted](https://github.com/awesome-selfhosted/awesome-selfhosted) | 343k+ stars (2026-12-05 snapshot) | Cover a real domain broadly, but keep taxonomy, inclusion rules, and maintenance visible. |

### Patterns to copy, not code

1. **One-sentence value proposition:** a visitor should understand the user, pain, and outcome immediately.
2. **Fast first success:** the first useful result should happen in minutes, ideally without account creation.
3. **Evidence in the README:** screenshots, demo, sample input/output, supported platforms, limitations, and reproducible setup.
4. **Trust as a feature:** explicit data-flow statements, privacy defaults, safe failure behavior, and no exaggerated claims.
5. **A narrow wedge with room to grow:** ship one workflow exceptionally well before adding adjacent features.
6. **Community ergonomics:** predictable structure, tests, issue templates, contribution rules, releases, and a clear roadmap.
7. **Maintenance is product work:** stale data, broken links, unsupported platforms, and unclear limitations erode trust.

Stars are an outcome signal, not a product strategy. We should also watch repeat usage, successful task completion, issue quality, forks, outside contributions, and whether users recommend the tool without prompting.

## Current portfolio diagnosis

Solving currently contains 15 focused browser tools. The strongest shared traits are low-friction use, local processing, small scope, and independent projects. The main portfolio gap is category concentration: many tools are developer/data utilities, while people operating websites, teams, small businesses, and learning workflows are less represented.

New projects should broaden the audience without diluting the shared engineering bar. Avoid making another formatter, converter, calculator, or generic dashboard unless research shows a distinct unmet need.

## Ranked product opportunities

Scores are directional discovery scores (1-5), not market-size estimates. Priority combines pain frequency, audience breadth, differentiation potential, MVP feasibility, and fit with the current portfolio.

| Priority | Idea | Primary user and recurring pain | Differentiated MVP | Key risk / validation |
| --- | --- | --- | --- | --- |
| 1 | **BugPack** | Developers and support teams lose time collecting reproducible bug reports; logs often contain secrets. | Local-first diagnostic bundle builder: paste logs, add environment/runtime details, redact likely secrets, preview every field, export a shareable Markdown/JSON bundle. | Redaction can miss secrets. Test against a curated secret corpus; never auto-upload; make review mandatory. |
| 2 | **EnvDoctor** | Developers lose time debugging broken local environments, PATH issues, wrong runtime versions, occupied ports, and package-manager conflicts. | Read-only CLI diagnostics with plain-language explanations, confidence levels, and safe copyable fixes; support Node/Python first. | Platform-specific behavior. Start with a narrow supported matrix and fixture-based tests. |
| 3 | **SchemaSentry** | API and data teams discover breaking schema changes late. | Compare OpenAPI/JSON Schema snapshots, classify breaking vs non-breaking changes, show affected fields, and provide CI-friendly JSON output. | Existing tools are strong. Validate a focused gap such as readable impact explanations and migration hints. |
| 4 | **RestoreProof** | Teams assume backups work but rarely verify that they can restore. | Safe backup verification workflow: inspect archive, restore into an isolated temporary directory, verify hashes/counts, produce a report, never modify the source backup. | Destructive operations and archive bombs. Strict size limits, sandboxing, no extraction traversal, and explicit safety boundaries are mandatory. |
| 5 | **LaunchCheck** | Indie developers and small businesses launch sites with missing metadata, broken assets, weak headers, or accessibility issues. | Local CLI audit for static sites: metadata, local links/assets, CSP/security headers where available, image alt text, and basic accessibility checks; actionable HTML report. | Overlap with Lighthouse and existing scanners. Differentiate through offline/local repo checks and beginner-friendly fixes. |
| 6 | **DataPort** | People get trapped in apps because exports are inconsistent, duplicated, or hard to migrate. | Local-first import/preview/transform tool for a deliberately small set of common export formats, preserving timestamps and attachments where possible. | Format sprawl. Support only two formats initially and prove lossless round trips with fixtures. |
| 7 | **PolicyDiff** | Users cannot easily understand what changed when a service updates its privacy policy or terms. | Compare two policy versions, highlight changed clauses, categorize data collection/retention/sharing changes, and preserve source links and dates. | Legal interpretation risk. Present evidence and plain-language summaries, never legal advice or definitive legal conclusions. |
| 8 | **AccessMap** | Small teams struggle to turn accessibility findings into a prioritized fix list. | Scan a local page/build, group WCAG-related findings by user impact, show the exact element and a suggested code-level fix. | False positives and incomplete automated coverage. Label heuristics and require manual review for subjective criteria. |
| 9 | **ReceiptVault Lite** | Freelancers and households lose receipts, warranty dates, and purchase details. | Private local-first receipt organizer with manual entry, searchable metadata, warranty reminders exported as calendar files, and encrypted export. | OCR accuracy and sensitive financial data. Start without cloud sync and make encryption/export behavior explicit. |
| 10 | **OpsRunbook** | Small teams repeat incident response steps from scattered notes and forget what was done. | Versioned, executable checklists with timestamps, owner, evidence attachments, and a post-incident export. | Workflow overlap with project-management tools. Focus on lightweight incident runbooks, not a general task manager. |

## Recommended build sequence

1. **BugPack** first: clear developer pain, useful as a standalone tool, and a strong opportunity to demonstrate privacy engineering.
2. **EnvDoctor** second: recurring developer pain with a practical CLI distribution path.
3. **SchemaSentry** third: deeper engineering value and a natural CI integration path.
4. **RestoreProof** fourth: high-impact reliability problem, but only after a careful security design and adversarial test suite.

Do not start all four at once. Ship one complete product, observe usage and feedback, then choose the next.

## Required discovery gate before implementation

For each candidate:

- Identify at least three existing solutions and compare their workflows, pricing/licensing, maintenance, and gaps.
- Find evidence of recurring pain: issue discussions, support threads, repeated workarounds, or credible user reports.
- Define one primary user and one measurable job-to-be-done.
- State why the proposed MVP is meaningfully different from the closest alternative.
- Define privacy, security, accessibility, and failure-mode requirements before coding.
- Build a small vertical slice and test it with realistic fixtures.
- Publish screenshots, a live demo or reproducible local demo, installation steps, limitations, and a roadmap.
- Revisit the idea if the differentiation cannot be demonstrated.

## Research references

- [MostStarred: top 1,000 repositories, 2026-12-10 snapshot](https://moststarred.com/stars)
- [OpenCurious: open-source projects by industry](https://www.opencurious.com/explore-open-source)
- [OSS Charts: developer tools](https://osscharts.com/topic/developer-tools/)
- [OSS Charts: self-hosted projects](https://osscharts.com/topic/self-hosted/)
- [Uptime Kuma README and product demo](https://github.com/louislam/uptime-kuma)
- [Public APIs contribution-led catalog](https://github.com/public-apis/public-apis)
- [Awesome Selfhosted taxonomy and contribution guide](https://github.com/awesome-selfhosted/awesome-selfhosted)
