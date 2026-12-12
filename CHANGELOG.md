# Changelog

Notable repository changes are recorded here. Individual project behavior and limitations are documented in each project's README.

## 2026-12-12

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
