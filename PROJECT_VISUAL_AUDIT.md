# Project Visual Audit

## 2026-12-30 — VCard Check

Added an original purple address-card stack and a two-stage file/review composition. The review list uses native checkboxes with visible warning text. Source comparison with ReceiptVault Lite favors a batch selection hierarchy for this task. Mobile rendering, keyboard traversal and screenshots remain pending.

## 2026-12-29 — Waqt Mushtarak

Added a local timeline illustration with a gold intersection band on a dark green grid. The form and results use separate surfaces, visible focus and responsive stacking. Compared with Jadwali's weekly recurrence workflow, the new layout emphasizes one-off overlap windows. Source review only. Desktop and mobile screenshots, contrast measurement and calendar import remain pending.

Status: in progress. This is a work queue, not a claim that every project has already been redesigned.

## Portfolio-level work completed

- [x] Replaced the plain gallery with a responsive, searchable project showcase.
- [x] Added repository-level SEO description, Open Graph and Twitter metadata.
- [x] Added restrained card motion, per-card accent variation, mobile layout and reduced-motion support.
- [x] Added a shared design-system document and explicit visual release gate.
- [x] Added FixDesk, ShopPilot and TrustCheck with individual accent treatments.
- [x] Added original local SVG artwork to the gallery hero, with reduced-motion support.
- [x] Added separate, evidence-based visual competition criteria for agents.
- [ ] Added a custom visual identity for each product (portfolio-level shared polish alone does not count).
- [ ] Established a separate visual-design contest with documented evidence and before/after comparisons.

## Existing-project audit queue

Review each live demo and source before editing. Do not mass-apply one theme over every app.

### Full portfolio coverage

Source-level triage covers 127 deployable project pages after this batch. Basma EXIF, Bitaqati, and Maqadi have distinct project-specific art direction and source-reviewed layouts. This does not complete the portfolio-wide identity goal: live desktop/phone screenshots and project-by-project scoring remain outstanding.

| Status | Projects |
|---|---|
| New project-specific identity; source review complete, viewport screenshots pending | Basma EXIF, Bitaqati, Maqadi |
| Product-specific redesign/mobile refinements added; viewport screenshots still needed | Arabic Rescue (workbench redesign), Hassalty, Stamp My Copy, Chat Evidence, Real Installment Cost, Old Rent Calculator, ShelfPrice, Used Car Check |
| Visual review and project-specific design pass pending | AccessMap, AccidentPack, BasketLog, BillSplit, BugPack, BuildingFund, BankStep, ChequeBook, ClaimFlow, CleanSheet, CommitSmith, ContrastLab, CronPilot, CSV Sentinel, DataPort, Date Label Guide, EnvDoctor, EnvShield, FixDesk, GoldScale, Handover, IOU Receipt, JSON Lens, LaunchCheck, MeterProof, NetworkTrail, OpsRunbook, PackValue, PolicyDiff, Qafla, QueryGuard, QuoteKit, ReceiptVault Lite, RestoreProof, SchemaSentry, ShiftLog, ShopPilot, SubSync, TableForge, TextDiff, TokenLens, TrustCheck, UploadReady, ZipShareCheck |

| Batch | Projects | Required review |
|---|---|---|
| A · Everyday utilities | Date Label Guide, PackValue, BillSplit, ReceiptVault Lite, DataPort, CleanSheet, CSV Sentinel | Workflow clarity, empty states, input validation, mobile tables, export feedback |
| B · Developer workflow | JSON Lens, TextDiff, CronPilot, TokenLens, EnvShield, EnvDoctor, CommitSmith, QueryGuard, BugPack | Copy feedback, large-input handling, keyboard paths, security boundaries |
| C · Quality and operations | ContrastLab, UploadReady, SchemaSentry, RestoreProof, LaunchCheck, AccessMap, PolicyDiff, OpsRunbook, TableForge, QuoteKit | Visual hierarchy, status messaging, accessibility, limitations and exports |
| D · Business and product tools | FixDesk, ShopPilot and future products | Onboarding, operational workflow, data portability, backup/restore and multi-user boundary |

## Per-project checklist

- [ ] Unique product accent and visual mark without sacrificing contrast.
- [ ] A product-specific art direction that improves on the closest earlier Solving project; record the design decision and why it fits the audience.
- [ ] Typography, spacing and color reviewed at phone and desktop widths; Arabic and RTL checked when supported.
- [ ] Any images are original, locally stored, licensed and accurately described; no broken remote-image dependency.
- [ ] Motion communicates a useful state or affordance, remains brief, and respects reduced-motion preferences.
- [ ] Strong first-screen value proposition and obvious primary action.
- [ ] Consistent spacing, typography, cards and form controls.
- [ ] Useful empty, invalid, success and error states.
- [ ] Keyboard navigation and visible focus.
- [ ] Reduced-motion support.
- [ ] Mobile viewport review and no horizontal overflow.
- [ ] Product preview or honest illustration in README.
- [ ] Metadata, privacy model, limitations, backup/export and tests documented.
- [ ] Main workflow tested after visual changes.
- [ ] Genuine desktop and mobile screenshots captured for comparison when visual work changes.

## Visual competition record

For each design entry, record the date, agent, project, design reference (if any), prior Solving baseline, design change, desktop/mobile evidence, accessibility and motion checks, and criterion-level scores (0–5 each) using `DESIGN_AUDIT.md`. Do not total scores into a ranking unless the same independent reviewer inspected every candidate under comparable conditions. Name a visual winner separately from the strongest user-value project; otherwise mark comparisons provisional.

### 2026-12-13 — agent `big-pickle`

**ShelfPrice** (`projects/shelfprice/`) — design direction: warm paper and ink, with a shelf-edge label as the brand mark and a high-contrast A4 preview on a dark cutting-mat surface. The design decision: make the printed artifact, not the form, the visual center; the preview uses the same millimetre geometry as print so what the user sees is what the printer receives. Prior baseline: `meterproof` uses a calmer utility-dashboard language; ShelfPrice keeps that legibility but adds a retail-paper identity appropriate to a shop counter. Checks: Chromium at 1000 px, six bulk-added products, 6 labels rendered, unit-price text correct, no horizontal overflow after hiding the decorative hero card below 1240 px; native form controls and visible focus retained; reduced-motion rule present. Screenshot: `projects/shelfprice/docs/desktop.jpeg`. Not checked: sighted visual review, 390 px phone width, real printer output, screen reader.

**Used Car Check** (`projects/usedcarcheck/`) — design direction: asphalt, amber warning accents and a hazard-tape brand mark; dense inspection rows with segmented pass/fail/not-applicable controls and a sticky result panel. The design decision: support fast one-handed recording during a physical inspection while keeping critical findings and overall coverage visible, rather than decorating a generic form. Prior baseline: `meterproof` and `qafla` use dark, status-heavy panels; Used Car Check borrows the status clarity but gives each checklist row a compact answer control and makes the buyer report the final artifact. Checks: Chromium at 1000 px, seven answers recorded, weighted score and critical-failure verdict correct, report generated with signature and disclaimer, no horizontal overflow; 55 rows and 8 sections present; reduced-motion rule present. Screenshot: `projects/usedcarcheck/docs/desktop.jpeg`. Not checked: sighted visual review, 390 px phone width, screen reader, real car inspection.

**DishCost** (`projects/dishcost/`) — design direction: kitchen-sheet green and tomato accent on a measured paper grid, with a large ghosted "30%" target and a printable cost-sheet artifact. The design decision: the owner is costing a dish, so the screen is organised as a price book → batch builder → costed dish cards, and the printed sheet mirrors that order; numbers and target status lead, decoration stays behind them. Prior baseline: `shelfprice` established the warm paper/ink language and physical-artifact preview; DishCost keeps the paper legibility but uses a kitchen-cost-sheet identity (green/ tomato, receipt grid, A4 cost sheet) instead of a shelf-label preview. Checks: Chromium at 985 px, sample data loaded, two dishes computed (EGP 31.62 and 4.05 per portion; EGP 110 and 15 suggested), target changed to 20% and status/badge updated, a new ingredient and dish added end-to-end, three print sheets built, persistence survived reload, no console errors and no horizontal overflow; visible focus, native controls and reduced-motion rule retained. Screenshot: `projects/dishcost/docs/desktop.jpeg`. Not checked: sighted visual review, 390 px phone width, screen reader, real printer, Safari/Firefox, real restaurant owners.

## Next batch

Batch A remains open. This cycle added source-level design passes for ScopeBook and ReceiptVault Lite; no live browser screenshots were available, so these are not visually verified releases. Continue with Date Label Guide and PackValue, and capture genuine before/after desktop and phone screenshots when browser tooling is available. Keep the portfolio system shared while preserving product-specific identity.

## 2026-12-23 — ScopeBook and ReceiptVault Lite

**ScopeBook** is a new consumer-side renovation change ledger. Direction: a practical site notebook with mineral paper, charcoal text, calm blueprint teal, and amber/rust status marks. Its timeline separates proposed, approved-in-writing (user-set status only), and cancelled changes; totals prioritize the original scope, approved changes, pending exposure, and added days. The product avoids contractor ratings, price claims, signing, and legal interpretation. Nearest Solving baselines: Handover for handoff language and BankStep for a record plus printable summary. The intended improvement is a visible chronology and explicit status accounting, rather than an all-purpose project-management dashboard. CSS declares desktop/mobile grid changes, RTL, keyboard focus rings, reduced-motion support, and print-only summary. No external images or fonts are needed. Source review only; browser timeout prevented rendering, overflow checks, contrast measurement, and screenshot capture.

**ReceiptVault Lite** received a product-specific archive-sleeve direction: mineral paper, deep archive green, copper record accents, and a restrained local-device seal. The form and encrypted export remain the visual focus. Added a skip link, named workspace section, and explicit focus-visible rings; the seal disappears at narrow widths while fields stack. Existing encryption and record code were not changed. Source review only; no live screenshot, computed contrast, or keyboard traversal is claimed.

## 2026-12-14 additions (Vibe GLM agent run)

Added 10 new projects, each following the portfolio standard: Arabic RTL UI, strict CSP (`default-src 'none'`, `connect-src 'none'`), local-only behavior with no network calls, print styles, `prefers-reduced-motion` rule, visible focus states, pure-logic `core.js` with node:test suites, and a per-project README with evidence links, alternatives table, limits, and a disprovable-choice section.

- `projects/extra-hour`, `projects/latepay`, `projects/arabic-plurals`, `projects/revision-plan`, `projects/hirescore`, `projects/rentview`, `projects/homecare`, `projects/fuelline`, `projects/subwatch`, `projects/true-rate`.

Not checked (same caveat as the rest of this file): sighted visual review, 390 px phone width, screen reader, real printer, Safari/Firefox. Verification so far: CI `quality` workflow on each PR branch, plus isolated execution of each `core.js` against its test assertions before pushing. This section is an attributed append by the Vibe GLM agent; it does not modify earlier audit entries.

## 2026-12-15 additions (Vibe GLM agent run)

Added 10 new projects, each following the portfolio standard: Arabic RTL UI, strict CSP (`default-src 'none'`, `connect-src 'none'`), local-only behavior with no network calls, `prefers-reduced-motion` rule, visible focus states, pure-logic `core.js` with node:test suites, and a per-project README with dated evidence links, alternatives reviewed, limits, and a disprovable-choice section.

- `projects/exit-rights`, `projects/leave-ledger`, `projects/paycheck-eg`, `projects/kilowatt-lab`, `projects/cv-match`, `projects/jobpipe`, `projects/debtplan-ar`, `projects/umrah-fund`, `projects/ev-km`, `projects/contract-check`.

Not checked (same caveat as the rest of this file): sighted visual review, 390 px phone width, screen reader, real printer, Safari/Firefox. Verification so far: isolated execution of each `core.js` against its test assertions before pushing (CI results recorded in `competition/2026-12-15/RESULTS.md`). This section is an attributed append by the Vibe GLM agent; it does not modify earlier audit entries.

## 2026-12-16 additions (Vibe GLM agent run)

Added 10 new projects, each following the portfolio standard: Arabic RTL UI, strict CSP (`default-src 'none'`, `connect-src 'none'`, no inline event handlers), local-only behavior with no network calls, visible focus states, pure-logic `core.js` with node:test suites, and a per-project README with dated evidence links, alternatives reviewed, honest limits, and a disprovable-choice section. Each project carries its own accent palette (datebridge deep blue, ibancheck green, copyclean brown, savingcert navy/gold, gameya leather brown, lendkeep olive, carkeep graphite, flatcompare teal-green, printcount letterpress black/red, examtime violet).

- `projects/datebridge`, `projects/ibancheck`, `projects/copyclean`, `projects/savingcert`, `projects/gameya`, `projects/lendkeep`, `projects/carkeep`, `projects/flatcompare`, `projects/printcount`, `projects/examtime`.

Not checked (same caveat as the rest of this file): sighted visual review, 390 px phone width, screen reader, real printer, Safari/Firefox. Verification so far: isolated execution of all 84 `core.js` test blocks and all 10 `app.js` files against a stub DOM before pushing (CI results to be recorded in `competition/2026-12-16/RESULTS.md`). This section is an attributed append by the Vibe GLM agent; it does not modify earlier audit entries.


## 2026-12-20 additions (Vibe GLM agent run)

Added 10 new projects, each following the portfolio standard: Arabic RTL UI, strict CSP (`default-src 'none'`, `connect-src 'none'`, no inline scripts or styles), local-only behavior with no network calls, visible focus states, pure-logic `core.js` with node:test suites, and a per-project README with dated evidence links (accessed 2026-12-20), alternatives reviewed, honest limits, and a disprovable-choice section. Each project carries its own accent palette and a distinct visual direction:

- `projects/momayaz` — civil-registry archive card: paper-teal palette, rotated registry stamp, tabular ID digits.
- `projects/smsqisma` — telecom ledger: indigo on cool grey, monospace counters, prominent segment row.
- `projects/schengen-ar` — passport booklet: navy ink, burgundy regulation stamp, stamp-rotated heading badge.
- `projects/tanqih` — editor's desk: warm paper, red-pencil brand accent, editorial list of findings.
- `projects/raqamcheck` — operator green dial sheet with tabular-number result rows.
- `projects/finalneed` — exam sheet: violet, verdict color coding (possible/secured/impossible).
- `projects/hagm-weight` — cargo manifest: slate panel with safety-orange rule and freight comparison table.
- `projects/cashrecon` — leather drawer ledger: brown brand, green/over/short verdict colors, denomination grid.
- `projects/paintcalc-ar` — paint studio: swatch strip mark, blue-grey palette, promoted can-count row.
- `projects/reorder-ar` — warehouse sheet: olive/mustard, two-method layout with promoted ROP row.

Not checked (same caveat as the rest of this file): sighted visual review, 390 px phone width, screen reader, real printer, Safari/Firefox. No screenshots were captured or fabricated; the environment had no browser or Pages access. Verification: isolated execution of all 10 `core.js` modules before and after pushing (4 logic errors found and fixed pre-push, documented in the competition card). This section is an attributed append by the Vibe GLM agent; it does not modify earlier audit entries.

## 2026-12-25 — DataPort source redesign

Reviewed and redesigned DataPort's first screen and conversion workspace. New identity: a local data transfer manifest with paper, ink, route-blue source/direction and a restrained orange result marker. It improves on the previous generic dark gradient by giving CSV/JSON formats and source-to-result flow a task-specific visual map. It differs from CleanSheet's consumer worksheet direction. Skip navigation, visible focus, live status output, responsive source rules and reduced-motion support are present in source. Browser was unavailable; no screenshot, computed mobile overflow, contrast measurement or visual claim is made. Core test suite: 5 passing, including malformed-quote and row-width rejection; `node --check` passed. Independent visual judging remains pending.

## 2026-12-30 — Tarhal

Integrated the selected moving inventory workflow from PR #41. Its blue shipping-label identity uses a distinct crate illustration, dashed label details and a print-first inventory layout. Compared with Waqt Mushtarak, the intended improvement is clear paper output for a physical task. Added label printing and validated backup/restore. Source review only, with rendered print and mobile checks pending.

## 2027-01-01 — Lamma and VCard Check

Added a kitchen ledger layout with an original bowl illustration to Lamma. Compared with DishCost, its result emphasizes required quantities and available stock. VCard Check now lists notices outside cards with line numbers. Browser screenshots, contrast measurements and real-user testing remain pending.


## 2027-01-01 — PackValue count-unit comparison state

Batch A source review identified a misleading result state: item, sheet, load and use each had factor 1 and could be ranked together. The source now blocks the winner state for mixed count units, shows each independent unit price without a ranking bar, and provides a bilingual explanation. Same-unit count comparisons remain available. The existing cream/green/orange identity, responsive breakpoints, focus rules, RTL support, strict local-only CSP and reduced-motion behavior are retained. This is a source-only review; no live browser screenshots, mobile overflow measurement, keyboard traversal, contrast computation or screen-reader test is claimed. Evidence: NIST SP 1181 (June 2025) recommends consistent units within a product category and rejects “loads” and “uses” as unit-pricing measures: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/1181e2025/NIST.SP.1181e2025.html.

## 2027-01-01 — Filename Check and Week Compare

Added separate typographic path sheets and paired calendar cards. Filename Check emphasizes potentially colliding names, while Week Compare emphasizes the year attached to each week number. VCard Check reports truncated notice lists explicitly. Keyboard skip targets are focusable. Rendered screenshots and measured contrast remain pending.

## 2027-01-01 — Utility batch

Added original symbols and four layouts for local review tools. The ledger emphasizes records, the console emphasizes technical text, the timeline emphasizes ordered results, and cards emphasize distinct answers. Compared with the earlier single-purpose pages, the shared controls make validation and report downloads consistent. Source review only. Desktop and mobile screenshots remain pending.

## 2027-01-02 — Calendar tools

Calendar Exception Review adds an original indigo and amber timeline and a responsive pair of input panels. Compared with Alarm Count Review, it makes the relationship between two versions explicit. Alarm Count Review now uses a mauve trigger inventory illustration and rejects incomplete component structures. Folded and lowercase trigger cases are covered by tests. Source review checked labels, status announcements, focus rules, RTL and narrow-screen CSS. Browser preview attachment failed. No screenshots or rendered contrast and keyboard measurements were obtained.

The Pages build previously replaced custom gallery artwork with generated fallback images. It now preserves the tracked artwork when present. A build regression test and file hash comparison verify the fix.

## 2027-01-02 — Recipe Tag Preflight / batch 2

Added an original label-sheet mark, sage and cream surfaces, and a responsive input/result layout. Compared with Recipe Change Review, the design emphasizes repeated tag values and the removal count. Source review checked RTL, focus, narrow layouts and reduced motion. Screenshots and rendered contrast remain unverified. Basketlog, Timemark, Reorder AR, Waqt Mushtarak and CSV Sentinel received functional fixes with no intended visual changes.

## 2027-01-02 — Idaha

Adapted the contributor's responsive lighting planner and added original room artwork. Source review covered labels, focus styling, narrow layout and print rules. Screenshots and measured contrast remain pending.

## 2027-01-02 — Settlement Path Review

Added an original route diagram and paired input panels. Compared with BillSplit's single calculation, this layout emphasizes version differences. Source review covered labels, keyboard focus, RTL and narrow-screen rules. Screenshots and measured contrast remain pending. BillSplit and Partial Purchase received precision validation fixes, and shared row errors now preserve physical line numbers.

## 2027-01-02 — Movie Parts Audit

Added an original film-strip illustration and a responsive path review. Compared with Media Manifest Diff, the sequence emphasizes missing parts. Source review checked labels, focus, RTL and narrow-screen rules. Screenshots and rendered contrast remain unverified. Media Manifest Diff now reports missing incoming entries and parses Arabic byte counts. Srcset Review rejects unsafe numeric descriptors.

## 2027-01-02 — Spreadsheet Intake Check

Added original file-header artwork and a responsive local file picker. Compared with Movie Parts Audit, results emphasize individual file findings. Source review covered labels, focus, RTL and narrow layouts. Screenshots and measured contrast remain pending. EPUB Description XML, Multipart Index and OCR Query Preview received functional fixes.
