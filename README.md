# Solving

<p align="center"><strong>Small tools. Real problems.</strong><br>A growing collection of focused, privacy-conscious software.</p>

<p align="center">
  <a href="https://github.com/Ka2410/Solving/actions/workflows/quality.yml"><img alt="Quality checks" src="https://github.com/Ka2410/Solving/actions/workflows/quality.yml/badge.svg"></a>
  <a href="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml"><img alt="Pages deployment" src="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml/badge.svg"></a>
</p>

**[Explore the project gallery](https://ka2410.github.io/Solving/)** · [Design system](DESIGN_SYSTEM.md) · [Visual audit](PROJECT_VISUAL_AUDIT.md) · [Research & idea backlog](RESEARCH_AND_IDEAS.md) · [Changelog](CHANGELOG.md) · [Report a bug](https://github.com/Ka2410/Solving/issues/new)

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
| [TrustCheck](projects/trustcheck/) | Inspect suspicious URL structures locally without opening or uploading links. | [Open app](https://ka2410.github.io/Solving/projects/trustcheck/) |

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
      trustcheck/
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
    node --test projects/trustcheck/tests/*.test.js

Build the Pages site locally:

    node scripts/build-pages.mjs

The generated static site is written to dist/. A deployable project is discovered automatically when its folder contains an index.html. Its README title and opening description appear in the gallery.

## Deployment

GitHub Actions tests all project test files, syntax-checks JavaScript, builds the gallery, and deploys the complete dist/ directory to GitHub Pages. One deployment keeps every project URL available together.

## Community and security

- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Report a bug](https://github.com/Ka2410/Solving/issues/new?template=bug_report.yml)
- [Request a feature](https://github.com/Ka2410/Solving/issues/new?template=feature_request.yml)

Issues and focused pull requests are welcome. Read the project-specific README and preserve its documented privacy and safety boundaries. Each project documents its own license. Never claim checks or capabilities that have not been verified.
