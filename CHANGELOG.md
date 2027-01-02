## 2027-01-02 — Majmoo3at copy-ready group rosters
- Added an explicit copy action for generated classroom groups, using the existing deterministic roster formatter.
- The copy action is disabled until a valid roster exists and reports success, unsupported clipboard access, or permission failure without claiming a copy occurred.
- Added a regression test for labelled roster order. Clipboard writing remains browser-mediated and requires a supported secure context.

## 2027-01-01 — Qafla gross sales visibility
- Added a distinct gross-sales total combining cash, card and digital sales before cash refunds.
- Kept expected drawer cash strictly separate; non-cash payments remain report-only and do not inflate the physical drawer balance.
- Added a regression test covering the gross-sales total and the unchanged cash-closeout equation.

## 2026-12-28 — Qafla denomination review states
- Added visible per-denomination “pending review” / “reviewed” states. An explicit zero is treated as reviewed, matching the existing closeout gate. The aggregate progress and preliminary report use a restrained amber pending state and the existing mint completion state. No calculation, print/export, network, dependency, or responsive breakpoint behavior changed.

# Changelog

## 2027-01-01 — Utility batch
- Added 30 local review and calculation tools with original artwork and source-linked research.
- Fixed date, numeric, CSV and calendar export edge cases in existing tools.

## 2027-01-01 — Second round
- Added Filename Check and Week Compare for local path review and week-year comparison.
- VCard Check reports the full notice count when its displayed list is capped.
- Made skip-link targets focusable in the reviewed tools.

## 2027-01-01
- Added Lamma for combining ingredient quantities and subtracting stock locally.
- VCard Check now displays line-level notices outside contact cards.

## 2026-12-30
- Integrated Tarhal with printable labels and validated inventory backup/restore, based on PR #41.
- Added VCard Check for local contact-file preflight and selected-card export.
- DataPort invalidates stale downloads after edits and safely handles missing JSON fields.
- Waqt Mushtarak rejects unknown time offsets and calendar dates outside the supported year range.

## 2026-12-29
- Added Waqt Mushtarak, a local Arabic availability intersection tool with explicit time offsets and ICS export.

## 2026-12-27 (follow-up)
- Corrected escaping in AccessMap's non-markup stripping regex after CI caught the first implementation. Regression suite remains the release gate.

## 2026-12-27
- **AccessMap:** ignore HTML comments, scripts and styles during static source checks to reduce false positives from code examples and CSS text. Added regression coverage. The scanner remains a regex-based heuristic, not an HTML parser or WCAG audit.

## 2026-12-26
- **AccessMap:** added a local structural check for dangling label `for` and ARIA ID references (`aria-labelledby`, `aria-describedby`, `aria-controls`, `aria-owns`, `aria-activedescendant`, `aria-details`, `aria-errormessage`). Added valid, dangling, and fragment-link regression tests. Dynamic references still require manual review.


## 2026-12-26
- **AccessMap:** expanded the local HTML preflight with primary-H1, duplicate-ID, document-title, and non-empty language checks; replaced dynamic label-ID regex interpolation with set-based matching. Added regression tests. Findings remain heuristic and are not WCAG certification.

## 2026-12-25
- Tasleem: added a local pre-export credential-pattern guard for selected AWS/GitHub/Slack/Stripe/PEM formats and long values assigned to secret-like field names. Copy/download is blocked while a likely match remains. No values are transmitted or persisted. This heuristic is not a complete secret scanner.
- Added **Basma EXIF**, a local JPEG EXIF inspector/remover; **Bitaqati**, an Arabic-first Leitner flashcard tool; and **Maqadi**, a deterministic classroom seating planner with print output.
- Hardened the three tools against unsafe HTML rendering and invalid input/state; bounded Maqadi's seating search and Basma's JPEG file size.

## 2026-12-17
- **CopyClean:** fixed the empty-input/retry flow so validation no longer removes the result controls; stale results are cleared, and clipboard fallback selects the result with instructions. Converted source references into crawlable HTML links and added canonical/social metadata.

# Changelog

## 2027-01-01 — Utility batch
- Added 30 local review and calculation tools with original artwork and source-linked research.
- Fixed date, numeric, CSV and calendar export edge cases in existing tools.

## 2027-01-01 — Second round
- Added Filename Check and Week Compare for local path review and week-year comparison.
- VCard Check reports the full notice count when its displayed list is capped.
- Made skip-link targets focusable in the reviewed tools.

## 2027-01-01
- Added Lamma for combining ingredient quantities and subtracting stock locally.
- VCard Check now displays line-level notices outside contact cards.

## 2026-12-16
- **BillSplit:** cleared or whitespace-only amount and percentage fields now produce validation errors instead of silently becoming zero. Added regression coverage; omitted optional rates remain zero.
## 2026-12-15
- LatePay: future-dated payment entries no longer mark an invoice as paid before the selected report date; the upcoming payment date remains visible and is covered by regression tests.
## 2026-12-14

### Improved
- **DishCost:** production planning now subtracts manually entered usable stock once from aggregated recipe demand, then estimates the remaining purchase quantity and spend. Consumption cost remains separately available in the calculation engine; stock is not synced with a POS or inventory system.


## 2026-12-13

### Added
- **DishCost:** added a consolidated production shopping list. Select recipes, set target portions, aggregate repeated ingredients with recorded trim/yield loss, then print or export UTF-8 CSV locally.
- **Qafla:** an Arabic-first Egyptian Pound cashier closeout worksheet with denomination counting, cash-only reconciliation, variance reporting, print output, JSON export, and pure-logic tests. It is a manual companion, not a POS or accounting system.
- **BankStep:** local Arabic notes for organizing the CBE bank complaint process; it does not submit a complaint or calculate official deadlines.
- **NetworkTrail:** local Arabic telecom complaint chronology and preparation checklist based on current NTRA sources.
- **ZipShareCheck:** browser-only ZIP filename and central-directory review, with an explicit comparison against stronger existing archive tools and a narrow, unvalidated use case.

Notable repository changes are recorded here. Individual project behavior and limitations are documented in each project's README.

### Improved
- Corrected the NTRA complaint figure to 123,857 escalations for the first half of 2025, rather than attributing the figure to all of 2024.
- Hardened ZipShareCheck's traversal detection for Windows-style absolute archive paths.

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

## 2026-12-16 — BillSplit named receipt
- Added optional participant names, strict count/blank/length validation, named per-person results, and a copied receipt with the full bill breakdown.
- Names remain in page memory only; no persistence, account or network service was added.


## 2026-12-17 — Butagaz comparison regression
- Corrected a test assertion that expected savings on the most expensive cylinder. The comparison already reports savings against the worst per-kilogram rate on the cheaper option; equal official December prices correctly yield zero savings for both.


## 2026-12-18 — Butagaz blank-input validation
- Required numeric fields now reject empty and whitespace-only strings instead of silently coercing them to zero. Explicit zero remains valid where the field permits it.
- Added regression coverage for blank price, weight and weekly-consumption values.

## 2026-12-25 — Tasleem
- Added an Arabic-first, local-only website project handoff checklist with five review stages, live completion progress, and Markdown closeout export. The tool never asks for passwords or API keys and does not claim to transfer ownership or establish contractual acceptance.


## 2026-12-27

- Qafla: added a live denomination-entry completeness indicator. Explicit zero counts as reviewed; blank fields remain unreviewed. No cash-closeout calculation or report schema changed.


## 2026-12-28 — Qafla closeout validation
- Live variance is marked preliminary until every denomination row has an explicit quantity.
- Printing and JSON export require all nine rows to be reviewed; enter 0 for a denomination that is not present.
- Card and digital payment totals now use the shared money validator and remain excluded from expected cash.
- Added regression tests for malformed and negative non-cash amounts.


## 2026-12-28 — Qafla amount parsing
- Qafla now recognizes unambiguous comma-grouped thousands such as `1,250` and mixed formats such as `1,250.50`, while retaining decimal-comma input and Arabic separators. Added malformed-grouping regression tests.


## 2026-12-29 — Qafla non-cash report totals
- Fixed the shift input adapter so card and digital payment amounts reach the report model instead of silently displaying as zero. They remain excluded from expected physical drawer cash.


## 2026-12-29 — README catalog count integrity

- Corrected the gallery shortcut from 124 to 127 products. The complete recursive Git tree contained 127 deployable project index pages, and README category totals independently summed to 127.
- No application code or product behavior changed.


## 2026-12-30
- Integrated Tarhal with printable labels and validated inventory backup/restore, based on PR #41. — AccessMap scan summary
- Added a concise passed/review count and labelled native progress bar above AccessMap findings. Counts remain visible without relying on color; no severity or WCAG score is implied. Added core tests for all-pass, mixed and empty summaries. No new dependencies, network calls, imagery or motion.


## 2026-12-31 — Catalog count reconciliation
- Corrected the root README gallery shortcut from 127 to 130. A recursive, non-truncated tree at main `ccf7b2a89c627ea8e89be82d4ca9fbfe1a5e3b47` contained exactly 130 `projects/<slug>/index.html` pages, matching the README's 130 deployable-app statement.
- This is a catalog accuracy fix only; it does not add projects or imply that open PR products are published.


## 2026-12-31 — Qafla keyboard entry
- Added a keyboard-only skip link to the shift workspace, a focusable main target, and visible focus treatment. Added three source-contract tests; no calculation or report behavior changed.



## 2027-01-01 — Qafla non-cash-only shift visibility
- Fixed the empty-state gate so entering only card or digital payments still produces the shift summary. Non-cash totals remain excluded from expected physical drawer cash; blank fields still do not count as input.
- Extracted the input-presence rule into pure core logic and added regression coverage for card-only, digital-only, explicit zero and invalid containers.


## 2027-01-02 — README gallery count integrity
- The recursive main tree contains 165 deployable `projects/<slug>/index.html` pages. Updated the root gallery shortcut and made the README sync generator derive that shortcut from the discovered project count.
- Added regression coverage for normal, missing, ambiguous and invalid count inputs. No project was added or removed.
