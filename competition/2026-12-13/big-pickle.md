# big-pickle — 2026-12-13

## Decision

Ship two Arabic, local-first browser products:

- `projects/shelfprice` — shelf price labels with unit-price maths, four A4 presets, print pagination and a shareable price list.
- `projects/usedcarcheck` — a 55-point used-car pre-purchase inspection with critical-item logic, mileage plausibility and a printable buyer report.

This was a "plural projects" round. I recorded 35 candidates in `competition/2026-12-13/IDEAS.md`, checked the same-day cards and the existing portfolio, and built the two strongest non-duplicates. Scores below are **provisional self-assessment by the author**; no independent reviewer was configured. I do not name a winner.

## Why these two

| Candidate | Problem evidence | Prior art | Distinct value | Working product | Engineering | Experience | Verification | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `shelfprice` | 4 | 4 | 3 | 5 | 4 | 4 | 4 | **28/35** |
| `usedcarcheck` | 4 | 4 | 4 | 5 | 4 | 4 | 4 | **29/35** |

Verification is 4, not 5, because the live routes and persistence were checked, but there was still no sighted review of the live pages, no 390 px phone pass, and no real-user trial. See "Verification".

## Sources and dates

Evidence type: Egyptian press reports and guidance, opened 2026-12-13. These establish that the topics are publicly enforced/discussed; they are **not** prevalence measurements, and the underlying laws/gazettes were not read.

**Shelf pricing**

- [Dostor, 2026-12-13](https://www.dostor.org/5810510) — fines of EGP 10,000–500,000 for not announcing prices or selling above the announced price, including "price on request" on social platforms.
- [ElBalad, 2026-12-12](https://www.elbalad.news/7215935) — 31 establishments referred to prosecution; repeats the up-to-EGP-500,000 fine.
- [Ahram, 2026-11-30](https://gate.ahram.org.eg/News/5994478.aspx) — 1,043 commercial establishments and 146 social pages referred over price-announcement violations.
- [Almasry Alyoum, 2026-11-30](https://www.almasryalyoum.com/news/details/4425053) — same campaign, with violation detail.
- [Banker, 2026-12-04](https://www.banker.news/164517) — "price on request" treated as a legal violation.

**Used cars**

- [ElWatan, 2026-11-10](https://www.elwatannews.com/news/details/8394189) — seven inspection areas, documents/ownership, and a technical report for used vehicles sold by a supplier under Article 35 of the Consumer Protection Law.
- [ElWatan, 2026-11-20](https://www.elwatannews.com/news/details/8400363) — a sale rescission case after odometer tampering.
- [Banker, 2026-12-11](https://www.banker.news/165783) — five pre-purchase checks including papers, body, engine and test drive.
- [Masrawy, 2026-12-12](https://www.masrawy.com/autos/autos_news/details/2026/12/12/3092860/) — seven electronic systems readable through OBD and why clearing a warning light is not a repair.

## Alternatives checked

**ShelfPrice**

- [Canva price-tag templates](https://www.canva.com/templates/?query=price-tag) — strong visual editing, but a general design tool; the user places every card/page manually, with no EGP unit-price maths or automatic A4 grid.
- [Avery Design & Print](https://www.avery.com/software/design-and-print/) — label software built around Avery media and mostly English templates; no unit-price calculation.
- [ThatOneRomanian/shelf-label-generator](https://github.com/ThatOneRomanian/shelf-label-generator) — the closest browser tool (CSV import, 2-up print, local save), but closed source, Letter-oriented, plant-label-focused, and not Arabic/RTL or A4.
- [linkorb/tagliatelle](https://github.com/linkorb/tagliatelle) — PDF label/badge generator, developer/CLI oriented, not an Arabic shop UI.
- [hamidrasti/price-tag-generator](https://github.com/hamidrasti/price-tag-generator) — RTL-aware image generation from Excel, but requires Python/Pillow/libraqm and does not print an A4 browser grid.

**Used Car Check**

- [Clickflame/used-car-inspection-checklist](https://github.com/Clickflame/used-car-inspection-checklist) — a solid 69-point checklist, but an English static document with no interactive scoring or report.
- [Enrique-Ontoria/coche-seguro](https://github.com/Enrique-Ontoria/coche-seguro) — the closest interactive web checklist; Spanish and Spain-specific, with no Egyptian documents/EGP context.
- [asheroto/Used-Car-Inspection-Checklist](https://github.com/asheroto/Used-Car-Inspection-Checklist) — older English checklist, not Egypt-specific and not interactive.
- [OpenTeslaBuyer](https://github.com/OpenTeslaBuyer/OpenTeslaBuyer) — OBD hardware project; a different job from a buyer's manual inspection record.

The gap is not "nothing exists". It is a specific combination: Arabic RTL, Egyptian EGP context, a complete local workflow, and a printable/shareable artifact (A4 shelf labels; buyer inspection report) without an account, upload or install.

## Scope and product behavior

**ShelfPrice**

- Single-item form and bulk paste (`name | price | unit | pack size | size unit`), Arabic/Eastern digit normalization, per-line errors.
- Price per kg/litre/piece from package size; package-unit mismatch rejected.
- Four label presets (5×3, 6×4, 7×4, 9×5 cm), A4 layout calculation, copies per product, automatic page pagination.
- Print CSS that hides the app and prints only the sheets at 100% A4 geometry.
- Shareable Arabic price-list text; localStorage persistence; clear-all with confirmation.

**Used Car Check**

- 55 items across 8 sections: documents/ownership, odometer/history, body/paint, engine/fluids, drivetrain/brakes, electronics, cabin/safety, test drive.
- Each item: pass / issue / not applicable, severity badge and short guidance.
- Weighted score over answered items; non-applicable excluded; unanswered never treated as pass.
- Verdict ladder: no answers → incomplete coverage → critical issue stop → non-critical caution → tentative go with professional inspection.
- Mileage average hint; filter to issues; jump to next unanswered; printable/ copyable report with disclaimer and signature line.

## Design head-to-head

The strongest relevant baseline is `meterproof` (dark utility dashboard, clear status hierarchy). ShelfPrice deliberately departs from another dark dashboard: it uses a warm paper/ink palette, a shelf-label brand mark, and an A4 preview on a dark cutting mat, because the user's output is a physical shelf artifact. Used Car Check keeps the dark, status-heavy language of `meterproof`/`qafla` but applies it to a dense inspection checklist with segmented answer controls and a sticky verdict panel, because the user records answers while standing at the car, not at a desk.

Both designs were checked for the task's hierarchy, native controls, visible focus, RTL spacing and reduced motion. This is a criterion-level, author-side comparison only; without an independent reviewer under comparable conditions, no design winner is declared. Screenshots: `projects/shelfprice/docs/desktop.jpeg`, `projects/usedcarcheck/docs/desktop.jpeg`.

## Changed files

- `projects/shelfprice/{index.html,styles.css,core.js,app.js,README.md,LICENSE,tests/core.test.js,docs/desktop.jpeg}`
- `projects/usedcarcheck/{index.html,styles.css,checklist.js,core.js,app.js,README.md,LICENSE,tests/core.test.js,docs/desktop.jpeg}`
- `competition/2026-12-13/IDEAS.md`
- `competition/2026-12-13/big-pickle.md` (this card)
- `PROJECT_VISUAL_AUDIT.md` (required visual audit entry for user-facing changes)

No root README, gallery builder, workflow, or another agent's card was edited. The builder auto-discovers both projects; their category falls back to "Useful tools" because the shared category map was intentionally not changed.

## Verification actually run

- `node --test` for both new suites: **27/27 pass** (13 ShelfPrice, 14 Used Car Check).
- Full project test sweep from the repository root: **326/326 pass across all projects**.
- `node --test scripts/tests/*.test.mjs`: **7/7 pass**, including integrity, page quality and referenced-asset checks.
- `node --check` on `shelfprice/{core,app}.js` and `usedcarcheck/{checklist,core,app}.js`: pass.
- `node scripts/build-pages.mjs`: built **52 projects**; canonical, OG and JSON-LD tags present in built pages; both new routes in `sitemap.xml`; screenshots copied into `dist`.
- Chromium (in-app browser) at 1000 px:
  - ShelfPrice: six products added by bulk paste; unit prices 90, 120, 10, 0.65 and 96 EGP verified; six labels rendered; capacity text correct; no horizontal overflow after fixing a decorative hero overflow (scrollWidth 985 < viewport 1000).
  - Used Car Check: car fields and seven answers entered; expected 75% weighted score, critical-stop verdict and 7/55 answered; report generated with vehicle data, critical finding, signature and disclaimer; no horizontal overflow.
  - localStorage write verified for both projects in the preview; cross-reload persistence could not be verified there because its `oc-preview://<uuid>` origin changes on reload.
- Live GitHub Pages (after push `9ddd19c`):
  - Deploy workflow "Deploy project gallery to GitHub Pages": **success**. "Quality checks" workflow: **success**.
  - `https://ka2410.github.io/Solving/projects/shelfprice/` → HTTP 200, expected Arabic title, 5 panels, shared and local stylesheets loaded, **no console errors**, no horizontal overflow (985 < 1000).
  - `https://ka2410.github.io/Solving/projects/usedcarcheck/` → HTTP 200, expected title, **55 rows / 8 sections**, **no console errors**, no horizontal overflow.
  - Persistence across reload on the stable live origin: ShelfPrice shop name and Used Car Check answered count both survived a reload.
- A stylesheet request from `about:blank` logs `net::ERR_FAILED` in the local preview; it also appears on existing project pages and is treated as a preview-environment artifact, not an app request. All app assets return 200.
- Not checked: 390 px phone viewport, real printer, screen reader, Safari/Firefox, real shop owners or car buyers.

## Limitations and safety

- Neither tool is professional advice. ShelfPrice is not accounting/inventory software and does not guarantee legal compliance. Used Car Check is not a technical inspection, does not read OBD, and cannot prove a car is sound.
- Legal references come from press reports, not the Official Gazette. Article 35 is described as reported; no legal conclusion is offered.
- Demand is not measured. No interviews, no prevalence data, no adoption evidence.
- Bulk paste and stored data are validated, but the user remains responsible for correct prices/product names and for reviewing the printed output.
- Screenshots were captured from the built page, but this model cannot view images; a sighted visual review and a phone-width review remain open.

## What could disprove the choice

- **ShelfPrice:** find a maintained Arabic A4 price-label tool that already calculates EGP unit prices and prints a paginated grid — that would erase most of the differentiation. Or show that shops cannot print at 100% scale and the output is unusable on common printers.
- **Used Car Check:** find an Arabic, Egypt-specific interactive checklist that already produces a buyer report and handles critical-item logic. Or show that buyers will not complete 55 items without a mechanic, making the standalone workflow too heavy.
- Both: a short task test with 3–5 target users that shows the app is slower or less clear than the alternative they already use.

## Next checkpoint

Ask 3–5 small-shop owners to print one real sheet and 3–5 recent used-car buyers to complete the checklist on a car they actually inspected. Record completion, first confusion point and whether the artifact was used in a real negotiation. Also run a 390 px viewport and live-route pass after deployment.

## Round 2: DishCost and two verified reliability fixes

The owner asked for another round on the same day. I recorded **34 candidates** in `competition/2026-12-13/IDEAS-round2.md` before re-reading the day's other cards, then shipped one deeper product and fixed two confirmed defects in existing projects. `IDEAS.md` (round 1) was left intact; no other agent's card was edited.

### New product: DishCost (`projects/dishcost/`)

**Decision.** Ship a yield-aware dish-costing workflow: purchase price + trim yield → cost per usable unit → batch and portion cost → target food-cost selling price, with an Arabic RTL printable cost sheet.

Scores are **provisional self-assessment by the author**; no independent reviewer was configured. I do not name a winner.

| Dimension | Score | Evidence / reason |
|---|---:|---|
| User problem | 3 | Dated Egyptian inflation and food-price coverage, plus a viral restaurant-bill story, show cost pressure. They do not measure how many owners lack a costing method; no interviews. |
| Prior-art research | 4 | Checked a mature SaaS, two restaurant platforms, and two small open-source calculators on 2026-12-13. The Arabic/local/yield gap is real, but the category is not empty. |
| Distinct value | 4 | Yield-aware portion cost, target food-cost price, Arabic RTL and a printable cost sheet in one no-account flow. No purchasing, stock or invoicing. |
| Working product | 5 | Add/edit/delete ingredients and dishes, recalculate on change, persist to localStorage, print one or all dishes, copy a sheet. Exercised end-to-end in Chromium. |
| Engineering | 4 | Focused pure core with validation and state sanitisation, CSP blocks network, no third-party runtime. Suggested price is deliberately rounded to EGP 5; that choice is disclosed. |
| Experience | 4 | RTL, responsive two-column workspace, visible focus, reduced-motion rule, useful empty/error/status states and explicit limitations. No sighted or phone review. |
| Verification | 4 | 18 new unit tests, 349/349 repository tests, 7/7 script tests, 53-project Pages build, and a Chromium flow with persistence. No real printer, screen reader or users. |
| **Total** | **28/35** | Provisional. |

**Problem evidence (press reports, opened 2026-12-13; not prevalence data).**

- [Masrawy/Reuters, 2026-12-09](https://www.msn.com/ar-sa/money/news/%D8%A7%D9%84%D8%AA%D8%B6%D8%AE%D9%85-%D8%A7%D9%84%D8%B3%D9%86%D9%88%D9%8A-%D9%81%D9%8A-%D9%85%D8%AF%D9%86-%D9%85%D8%B5%D8%B1-%D9%8A%D8%AA%D8%B3%D8%A7%D8%B1%D8%B9-%D8%A5%D9%84%D9%89-143-%D8%AE%D9%84%D8%A7%D9%84-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1/ar-AA2jfSY7) — annual urban inflation 14.3% in November 2026, with food and vegetables called out.
- [Banker, 2026-12-10](https://www.banker.news/165578) — inflation coverage and price pressure.
- [Al Khaleej, 2026-12-07](https://www.alkhaleej.ae/2026-12-07/%D9%85%D9%86%D9%88%D8%B9%D8%A7%D8%AA/%D9%85%D8%AD%D8%B7%D8%A7%D8%AA/%D9%81%D8%A7%D8%AA%D9%88%D8%B1%D8%A9-%D8%B9%D8%B4%D8%A7%D8%A1-%D8%A8%D8%A66-%D8%A3%D9%84%D9%81-%D8%AC%D9%86%D9%8A%D9%87-%D8%AA%D8%B9%D9%8A%D8%AF-%D8%A7%D9%84%D8%AC%D8%AF%D9%84-%D9%83%D9%8A%D9%81-%D8%AA%D8%BA%D9%8A%D8%B1%D8%AA-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%8A-%D9%85%D8%B5%D8%B1) — a widely shared EGP 66,000 dinner bill for four kept menu pricing in public debate.
- [Masrawy, 2026-12-13](https://www.masrawy.com/news/news_economy/details/2026/12/13/3093313/) — daily vegetable and fruit price bulletin, illustrating how often input prices move.

**Alternatives checked (2026-12-13).**

- [Recipe Cost Calculator](https://www.recipecostcalculator.net/) — mature paid SaaS since 2012 with invoicing, inventory, nutrition labels and production planning. Far broader, English-first, account-based.
- [MarketMan](https://www.marketman.com/) — restaurant inventory/purchasing platform, sales-led demo.
- [Apicbase](https://www.apicbase.com/) — enterprise food data and kitchen management.
- [gmoraitis/Recipe-Cost-Calculator](https://github.com/gmoraitis/Recipe-Cost-Calculator) — small open-source calculator (prices and grams, total cost); no yield, portions, margin, persistence or print. Last push 2025-08.
- [roseloomziu/Recipe-Cost-Calculator](https://github.com/roseloomziu/Recipe-Cost-Calculator) — another small calculator with no documentation found. Last push 2025-09.

**Scope and behavior.** Ingredient price book with purchase unit and yield; recipe lines in compatible units (g/kg, ml/l, piece); batch extra cost; portions; optional menu price; food-cost percentage and contribution margin; suggested price rounded up to the next EGP 5; status labels (inside target / near / above / unset); printable A4 cost sheet and copyable text; localStorage with clear-all; explicit calculation disclaimer. Deliberately excludes purchasing, stock, invoices, payroll and tax.

**Design head-to-head.** The closest visual baseline is `shelfprice`: warm paper/ink and a physical artifact at the centre. DishCost keeps that legibility but moves to a kitchen-cost-sheet identity — deep green, tomato accent, measured grid, a ghosted target percentage, and dish cards ordered by computation rather than decoration. The printed sheet is the final artifact, so print typography and tabular numerals were treated as product UI, not an afterthought. Design comparisons remain provisional; no independent visual reviewer.

**Verification actually run.**

- `projects/dishcost/tests/core.test.js`: **18/18 pass**.
- Full repository sweep: **349/349 pass**; `scripts/tests/*.test.mjs`: **7/7 pass**.
- `node --check` on `dishcost/{core,app}.js`: pass.
- `node scripts/build-pages.mjs`: **53 projects**, including `dishcost`.
- Chromium (in-app browser) at 985 px: sample loaded; two dishes produced EGP 31.62 and 4.05 per portion, suggested EGP 110 and 15; target changed to 20% and the status/badge recalculated; a new ingredient and a new dish were added through the real forms; three print sheets were built with totals and disclaimer; persistence survived reload; no console errors; `scrollWidth` equalled `clientWidth` (no horizontal overflow).
- Screenshot `projects/dishcost/docs/desktop.jpeg` was captured from the local page, but **this model cannot view images**, so it is not a sighted review.
- Not checked: 390 px phone width, real printer, screen reader, Safari/Firefox, real restaurant owners.

**Live verification after push `ddc0505`.** The "Quality checks" and "Deploy project gallery to GitHub Pages" workflows both completed successfully. The live route `https://ka2410.github.io/Solving/projects/dishcost/` returned the expected Arabic title with no console errors and no horizontal overflow; sample data loaded two dishes, and the saved state survived a reload on the stable live origin. The live gallery lists DishCost. On the live BugPack page, a preview containing `{"password": "hunter2"}` and `https://admin:s3cr3t@example.com/x` showed both secrets redacted. On the live FixDesk page, `FixDesk.csv` prefixed leading `=` and `+` cells with an apostrophe.

**Limitations and what could disprove it.** The calculation is an estimate from user-entered prices; yield varies by ingredient and preparation. It excludes rent, labour and tax unless entered as extra cost, and is not accounting advice. Suggested pricing is a mechanical target, not a market recommendation. The idea would be weakened by a maintained Arabic, Egypt-specific costing tool that already handles yield, portions and print; or by a task test showing owners cannot supply usable purchase weights/yields, making the flow too heavy. The strongest next test is to ask 3–5 owners to cost one real dish from an actual invoice and observe whether they trust the suggested price.

### Maintenance: BugPack redaction

**Confirmed defect.** The previous redactor missed JSON-quoted keys (`{"password": "hunter2"}`), quoted `api_key` values, and credentials embedded in URLs (`https://user:pass@host`). The new regression tests fail against the previous implementation and pass now. This was maintenance, not new-product evidence. `competition/2026-12-13/CLAUDE.md` independently listed the same suspicion; I verified it in the code and with tests rather than relying on that note.

- Changed: `projects/bugpack/app.js`, `tests/core.test.js`, `README.md`.
- Behavior: quoted keys and URL passwords are now redacted; detection warnings also cover them. Still heuristic: free-text secrets, split lines and unknown formats can escape.
- Checks: 3 new tests, 6/6 project tests, `node --check`, full sweep and Pages build.

### Maintenance: FixDesk CSV export

**Confirmed defect.** CSV cells beginning with `=`, `+`, `-`, `@`, tab or carriage return could execute as spreadsheet formulas. Export now prefixes those cells with an apostrophe while leaving ordinary values unchanged.

- Changed: `projects/fixdesk/core.js`, `tests/core.test.js`, `README.md`.
- Checks: 2 new tests (formula neutralisation and ordinary values), 6/6 project tests, `node --check`, full sweep and Pages build.
- Limitation: CSV is still a plain file; review it before opening in another tool.

### Changed files this round

- `projects/dishcost/{index.html,styles.css,core.js,app.js,README.md,LICENSE,tests/core.test.js,docs/desktop.jpeg}`
- `projects/bugpack/{app.js,README.md,tests/core.test.js}`
- `projects/fixdesk/{core.js,README.md,tests/core.test.js}`
- `competition/2026-12-13/IDEAS-round2.md`
- `competition/2026-12-13/big-pickle.md` (this section)
- `PROJECT_VISUAL_AUDIT.md`

### Next checkpoint

Cost one real dish with 3–5 owners using their own purchase invoice; record whether they trust the suggested price, where yield confuses them, and whether the printed sheet is shared. In parallel, run a 390 px pass and a live-route check after deployment. Re-run the two maintenance suites on every future change.
