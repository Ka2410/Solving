# Project Visual Audit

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

Source-level triage covers all 52 deployable project pages. Six projects were missing narrow-screen layout rules; targeted mobile refinements have now been added for the file/review flows below. This source scan is not a substitute for visual inspection at desktop and phone sizes. All pages still need screenshot-backed review and project-specific design scoring.

| Status | Projects |
|---|---|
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

Start with Batch A. Capture before/after screenshots from actual hosted pages, then redesign each project individually. Keep the portfolio system shared while preserving product-specific identity.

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


## 2026-12-23 batch identity notes (Vibe GLM — 10 projects)

Ten new calculator and utility tools shipped in one batch, each with a distinct material direction while keeping the shared structural language (skip link, stamp, panel, tabular results table, amber-family focus ring, reduced-motion kill switch). No external fonts, images, or network calls anywhere; every page keeps a local-only CSP.

- **Balat** — contractor's ledger: warm paper (#f6f1e7), ink brown, terracotta (#b4532a) top rule, slightly rotated rubber-stamp mark, dashed table rules like a tally sheet. Serif display headline; grid stacks to two columns at 600px.
- **Hadid** — steel yard: cool grey-blue field (#eef1f4), steel-blue brand bar with orange (#c2571d) inline rule, solid navy table header, monospace weights in every result cell, left-edge accent bars as mark-up notes.
- **Sahreej** — water utility: pale aqua ground (#eef6f9), deep teal headings and a double-rule stamp, rounded 12px panels, result table with a soft-blue highlight row; shape switch reveals rect/cylinder fields without layout jump.
- **Khabz** — bakery: flour-cream canvas (#faf5ec), wheat-brown serif headline, pill-cornered stamp with one squared corner (cut dough), olive-green confirmations; results table reads like a recipe card.
- **Jabr** — chalkwork: pale slate ground with white cards, forest-green borders and a hard offset-shadow stamp evoking chalk on a ledge, monospace large answers for equations.
- **Ijtima3** — boardroom: neutral grey field, ink-black stamp, navy section headings, and the one deliberately loud element: the total cost row in deep red with white text so the bill cannot be missed.
- **Shahen** — electronics bench: light blue-grey ground, indigo brand with lime focus accents, bottom-ruled panels, monospace durations, pill stamp; two-stage results separated (CC vs CV rows).
- **Sprint** — planning board: soft green ground, forest green side-bars on panels, serif headline, stamp with one lifted corner like a sticky note, amber focus ring.
- **Nafas** — calm dusk: pale blue field, breathing ring drawn in CSS with four distinct states (scale/colour/dash) that collapse to static text under reduced-motion; serif headline, sage accents.
- **Hamesh** — ledger: cream paper, emerald headings, serif display, the trap panel intentionally warned in crimson; margin row highlighted in soft green as the artifact users price from.

Responsive rules per project: field grids collapse to two columns at 600px and one column on narrow phones; focus-visible outlines are explicit; reduced-motion removes all transitions and the breathing-ring animation. No screenshots could be captured in this environment (no browser); the notes above are source-level descriptions, not rendered claims. Next improvement checkpoint: rendered visual inspection on the deployed gallery during the 2026-12-30 maintenance pass.
