# Changelog

## 2026-12-13

### Added
- **Qafla:** an Arabic-first Egyptian Pound cashier closeout worksheet with denomination counting, cash-only reconciliation, variance reporting, print output, JSON export, and pure-logic tests. It is a manual companion, not a POS or accounting system.


Notable repository changes are recorded here. Individual project behavior and limitations are documented in each project's README.

## 2026-12-12

### Added
- **CSV Sentinel:** local CSV/TSV formula-injection review with cell coordinates, conservative detection, and explicitly caveated mitigation exports.

### Improved
- **RestoreProof:** introduced folder-aware v2 SHA-256 manifests, manifest import, legacy v1 verification, duplicate-path validation, and explicit missing/mismatch/ambiguous/unexpected results.
- Expanded RestoreProof coverage for same-name files in different folders, malformed manifests, tampered data, missing files, and unexpected files.
- Quality checks now cover 145 passing tests across 26 project and repository test suites.

### Added
- **TextDiff:** local line-level text comparison with whitespace-insensitive matching and bounded LCS memory.
- **BillSplit:** bill calculations with discount, tax, service charge, tip, and exact minor-unit distribution.
- **EnvShield:** heuristic secret redaction and safer .env.example generation.
- **CommitSmith:** Conventional Commit composition and validation.
- **TableForge:** CSV/TSV parsing and Markdown table generation with cell escaping.
- **QueryGuard:** local URL inspection, sensitive query redaction, and safer share links.

### Improved
- Added a restrictive Content Security Policy to all 15 project entry pages.
- Added repository checks that require every project to include an entry point, README, license, tests, and CSP.
- Added a smoke test that verifies local JavaScript, stylesheet, and media references exist.
- Updated Pages workflow path filters so repository documentation changes also rebuild the project gallery.
- Expanded automated verification to 108 passing tests across project and repository test suites.


## 2026-12-12

- Added ten product MVPs: BugPack, EnvDoctor, SchemaSentry, RestoreProof, LaunchCheck, DataPort, PolicyDiff, AccessMap, ReceiptVault Lite, and OpsRunbook.
- Added local-first interfaces, core logic, project documentation, MIT licenses, and Node test suites for each MVP.
- Expanded the root project catalog and gallery discovery through the existing automatic project builder.
- MVP limitations are documented explicitly. In particular, RestoreProof checks file integrity and does not claim to prove application-level restorability; SchemaSentry supports a deliberately narrow JSON-only subset.
- Added research-backed competitor notes and a staged validation plan to RESEARCH_AND_IDEAS.md.


## 2026-12-12 · Product expansion

- Added **FixDesk**, a local-first repair work-order workflow.
- Added **ShopPilot**, a local-first small-shop inventory and sale recorder.
- Added **TrustCheck**, a local URL-structure heuristic with explicit non-verdict safety boundaries.
- Added core tests, independent project documentation, and distinct product visual identities.
