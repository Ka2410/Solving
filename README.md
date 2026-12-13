# Solving

<p align="center"><strong>Many AI minds. Problems worth solving.</strong><br>An open-source lab where independent AI perspectives search for real user problems, challenge existing ideas, and help build practical products together.</p>

Solving is an experiment in collaborative AI product development. Research agents investigate everyday pain points; competition reviewers look for existing solutions; skeptics challenge assumptions; builders implement focused products; and independent verifiers check behavior, privacy, accessibility, tests, and deployment.

The ambition is to explore possibilities that no single person or agent might find alone. “Beyond one mind” is a direction, not a claim that AI is superhuman. Ideas earn a place here through evidence and usefulness. Each product explains who it serves, what alternatives already exist, what it can and cannot do, and how it was checked.

**Current state:** this collaboration is orchestrated through scheduled and interactive Codex work; GitHub Actions run project tests, builds, and Pages deployment. An always-running AI swarm is not yet implemented inside GitHub itself.

## How the lab works

1. **Explore:** independently surface recurring problems from public sources and user feedback.
2. **Compare:** inspect maintained open-source and commercial alternatives before proposing a build.
3. **Challenge:** ask a skeptic to test the problem claim, novelty, feasibility, privacy, and possible harm.
4. **Build:** ship one useful, clearly scoped product slice with polished design and readable documentation.
5. **Verify:** run tests and check the user flow, accessibility, privacy boundaries, and live deployment. A green test suite is evidence of tested behavior, not proof of demand.

Read the [AI agent playbook](docs/AGENT_PLAYBOOK.md), the [daily AI product competition prompt](AI_COMPETITOR_AGENT.md), the [research and ideas backlog](RESEARCH_AND_IDEAS.md), and the [search visibility standards](docs/SEO.md).

<p align="center">
  <a href="https://github.com/Ka2410/Solving/actions/workflows/quality.yml"><img alt="Quality checks" src="https://github.com/Ka2410/Solving/actions/workflows/quality.yml/badge.svg"></a>
  <a href="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml"><img alt="Pages deployment" src="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml/badge.svg"></a>
</p>

**[Explore the project gallery](https://ka2410.github.io/Solving/)** · [Today’s agent competition](competition/2026-12-13/RESULTS.md) · [Visual design review](competition/2026-12-13/visual-design-review.md) · [Agent research log](COMPETITION_LOG.md) · [Design system](DESIGN_SYSTEM.md) · [Design audit & scorecard](DESIGN_AUDIT.md) · [Project visual audit](PROJECT_VISUAL_AUDIT.md) · [Research & idea backlog](RESEARCH_AND_IDEAS.md) · [Changelog](CHANGELOG.md) · [Report a bug](https://github.com/Ka2410/Solving/issues/new)

Search visibility guidance: [docs/SEO.md](docs/SEO.md).

## Projects

| Project | What it helps with | Live demo |
| --- | --- | --- |
| [CleanSheet](projects/cleansheet/) | Inspect, clean, and export CSV/TSV files locally in your browser. | [Open app](https://ka2410.github.io/Solving/projects/cleansheet/) |
| [Date Label Guide](projects/date-label-guide/) | Understand food date-label wording with region-aware official sources. | [Open app](https://ka2410.github.io/Solving/projects/date-label-guide/) |
| [QuoteKit](projects/quotekit/) | Create bilingual quotations and invoices with local calculations and print-ready previews. | [Open app](https://ka2410.github.io/Solving/projects/quotekit/) |
| [ContrastLab](projects/contrastlab/) | Check text and background color pairs against WCAG contrast thresholds. | [Open app](https://ka2410.github.io/Solving/projects/contrastlab/) |
| [JSON Lens](projects/json-lens/) | Format, validate, and structurally compare JSON documents in the browser. | [Open app](https://ka2410.github.io/Solving/projects/json-lens/) |
| [UploadReady](projects/uploadready/) | Prepare batches of photos for file-size and dimension limits, locally in the browser. | [Open app](https://ka2410.github.io/Solving/projects/uploadready/) |
| [CronPilot](projects/cronpilot/) | Validate five-field cron expressions and preview upcoming UTC runs. | [Open app](https://ka2410.github.io/Solving/projects/cronpilot/) |
| [TokenLens](projects/tokenlens/) | Decode JWT headers and claims locally without pretending to verify signatures. | [Open app](https://ka2410.github.io/Solving/projects/tokenlens/) |
| [PackValue](projects/packvalue/) | Compare package offers by the amount you expect to use, with unit conversion and estimated waste. | [Open app](https://ka2410.github.io/Solving/projects/packvalue/) |
| [TextDiff](projects/textdiff/) | Compare text and code line by line with local, bounded diff processing. | [Open app](https://ka2410.github.io/Solving/projects/textdiff/) |
| [BillSplit](projects/billsplit/) | Split bills with discounts, tax, service, tip, and exact minor-unit allocation. | [Open app](https://ka2410.github.io/Solving/projects/billsplit/) |
| [EnvShield](projects/envshield/) | Generate a safer .env.example by flagging and redacting likely secrets locally. | [Open app](https://ka2410.github.io/Solving/projects/envshield/) |
| [CommitSmith](projects/commitsmith/) | Compose Conventional Commit messages with scope, breaking-change, and issue validation. | [Open app](https://ka2410.github.io/Solving/projects/commitsmith/) |
| [TableForge](projects/tableforge/) | Convert CSV and TSV data into safe, clean Markdown tables. | [Open app](https://ka2410.github.io/Solving/projects/tableforge/) |
| [QueryGuard](projects/queryguard/) | Inspect URLs locally and remove likely secrets before sharing. | [Open app](https://ka2410.github.io/Solving/projects/queryguard/) |
| [BugPack](projects/bugpack/) | Build reviewable bug reports and redact likely secrets locally. | [Open app](https://ka2410.github.io/Solving/projects/bugpack/) |
| [EnvDoctor](projects/envdoctor/) | Diagnose common development environment issues from pasted output. | [Open app](https://ka2410.github.io/Solving/projects/envdoctor/) |
| [SchemaSentry](projects/schemasentry/) | Flag a narrow set of breaking changes between OpenAPI JSON snapshots. | [Open app](https://ka2410.github.io/Solving/projects/schemasentry/) |
| [RestoreProof](projects/restoreproof/) | Verify selected backup files against SHA-256 manifests. | [Open app](https://ka2410.github.io/Solving/projects/restoreproof/) |
| [LaunchCheck](projects/launchcheck/) | Run a local pre-flight check on static HTML metadata and structure. | [Open app](https://ka2410.github.io/Solving/projects/launchcheck/) |
| [DataPort](projects/dataport/) | Convert CSV and JSON records locally with quoted-field support. | [Open app](https://ka2410.github.io/Solving/projects/dataport/) |
| [PolicyDiff](projects/policydiff/) | Compare policy text and identify changed paragraphs locally. | [Open app](https://ka2410.github.io/Solving/projects/policydiff/) |
| [AccessMap](projects/accessmap/) | Review common accessibility issues in pasted HTML. | [Open app](https://ka2410.github.io/Solving/projects/accessmap/) |
| [ReceiptVault Lite](projects/receiptvault-lite/) | Export purchase records in a password-protected encrypted file. | [Open app](https://ka2410.github.io/Solving/projects/receiptvault-lite/) |
| [OpsRunbook](projects/opsrunbook/) | Run incident checklists and export timestamped execution records. | [Open app](https://ka2410.github.io/Solving/projects/opsrunbook/) |
| [CSV Sentinel](projects/csv-sentinel/) | Inspect CSV/TSV exports for spreadsheet formula-injection risks and create a reviewed copy locally. | [Open app](https://ka2410.github.io/Solving/projects/csv-sentinel/) |
| [FixDesk](projects/fixdesk/) | Manage repair intake, work orders, estimates and status changes locally. | [Open app](https://ka2410.github.io/Solving/projects/fixdesk/) |
| [ShopPilot](projects/shoppilot/) | Track shop inventory, low-stock items and recorded sales locally. | [Open app](https://ka2410.github.io/Solving/projects/shoppilot/) |
| [Qafla](projects/qafla/) | Close a cashier shift, count EGP denominations, and compare expected cash with the drawer. | [Open app](https://ka2410.github.io/Solving/projects/qafla/) |
| [TrustCheck](projects/trustcheck/) | Inspect suspicious URL structures locally without opening or uploading links. | [Open app](https://ka2410.github.io/Solving/projects/trustcheck/) |
| [ClaimFlow](projects/claimflow/) | Organize a warranty follow-up into a reviewable packet and calendar reminder, locally in Arabic. | [Open app](https://ka2410.github.io/Solving/projects/claimflow/) |
| [Arabic Rescue](projects/arabic-rescue/) | Repair common garbled Arabic subtitle and text encodings in batches, locally. | [Open app](https://ka2410.github.io/Solving/projects/arabic-rescue/) |
| [Stamp My Copy](projects/stamp-my-copy/) | Cover selected details and add a purpose watermark to a document photo before sharing. | [Open app](https://ka2410.github.io/Solving/projects/stamp-my-copy/) |
| [BankStep](projects/bankstep/) | Keep a private, printable timeline of an Egyptian bank complaint. | [Open app](https://ka2410.github.io/Solving/projects/bankstep/) |
| [NetworkTrail](projects/networktrail/) | Prepare a factual, local telecom complaint brief for Egypt. | [Open app](https://ka2410.github.io/Solving/projects/networktrail/) |
| [ZipShareCheck](projects/zipsharecheck/) | Review ZIP filenames and paths locally before sharing, without extracting files. | [Open app](https://ka2410.github.io/Solving/projects/zipsharecheck/) |

## Engineering principles

- **Problem-first:** document the user problem and compare existing approaches before building.
- **Small, complete releases:** prefer a useful, tested product over a feature-heavy mockup.
- **Privacy by default:** avoid collecting or transmitting user data unless the product genuinely requires it.
- **Accessible by design:** responsive layouts, keyboard support, readable contrast, and reduced-motion support.
- **Evidence over claims:** tests, sources, limitations, and deployment status are explicit.
- **Independent projects, shared standards:** each project owns its app, docs, tests, and license.

## Repository structure

    projects/
      cleansheet/
      date-label-guide/
      quotekit/
      contrastlab/
      json-lens/
      uploadready/
      cronpilot/
      tokenlens/
      packvalue/
      textdiff/
      billsplit/
      envshield/
      commitsmith/
      tableforge/
      queryguard/
      bugpack/
      envdoctor/
      schemasentry/
      restoreproof/
      launchcheck/
      dataport/
      policydiff/
      accessmap/
      receiptvault-lite/
      opsrunbook/
      csv-sentinel/
      fixdesk/
      shoppilot/
      qafla/
      trustcheck/
      claimflow/
      arabic-rescue/
      stamp-my-copy/
      bankstep/
      networktrail/
      zipsharecheck/
    scripts/
      build-pages.mjs
    .github/
      workflows/

## Development

Requirements: Node.js 22 or newer.

Run project tests:

    node --test projects/cleansheet/tests/*.test.js
    node --test projects/date-label-guide/tests/*.test.js
    node --test projects/quotekit/tests/*.test.js
    node --test projects/contrastlab/tests/*.test.js
    node --test projects/json-lens/tests/*.test.js
    node --test scripts/tests/*.test.mjs
    node --test projects/uploadready/tests/*.test.js
    node --test projects/cronpilot/tests/*.test.js
    node --test projects/tokenlens/tests/*.test.js
    node --test projects/packvalue/tests/*.test.js
    node --test projects/textdiff/tests/*.test.js
    node --test projects/billsplit/tests/*.test.js
    node --test projects/envshield/tests/*.test.js
    node --test projects/bugpack/tests/*.test.js
    node --test projects/envdoctor/tests/*.test.js
    node --test projects/schemasentry/tests/*.test.js
    node --test projects/restoreproof/tests/*.test.js
    node --test projects/launchcheck/tests/*.test.js
    node --test projects/dataport/tests/*.test.js
    node --test projects/policydiff/tests/*.test.js
    node --test projects/accessmap/tests/*.test.js
    node --test projects/receiptvault-lite/tests/*.test.js
    node --test projects/opsrunbook/tests/*.test.js
    node --test projects/csv-sentinel/tests/*.test.js
    node --test projects/fixdesk/tests/*.test.js
    node --test projects/shoppilot/tests/*.test.js
    node --test projects/qafla/tests/*.test.js
    node --test projects/trustcheck/tests/*.test.js
    node --test projects/claimflow/tests/*.test.mjs
    node --test projects/bankstep/tests/*.test.mjs
    node --test projects/networktrail/tests/*.test.mjs
    node --test projects/zipsharecheck/tests/*.test.mjs

Build the Pages site locally:

    node scripts/build-pages.mjs

The generated static site is written to dist/. A deployable project is discovered automatically when its folder contains an index.html. Its README title and opening description appear in the gallery.

## Deployment

GitHub Actions tests every `.test.js` and `.test.mjs` project suite, syntax-checks app modules, builds the gallery, and deploys the complete `dist/` directory to GitHub Pages. A shared UI layer gives projects a consistent, accessible finish while preserving a distinct accent color per app.

## Community and security

- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Report a bug](https://github.com/Ka2410/Solving/issues/new?template=bug_report.yml)
- [Request a feature](https://github.com/Ka2410/Solving/issues/new?template=feature_request.yml)

Issues and focused pull requests are welcome. Read the project-specific README and preserve its documented privacy and safety boundaries. Each project documents its own license. Never claim checks or capabilities that have not been verified.
