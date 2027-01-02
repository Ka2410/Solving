

## 2026-12-30 — VCard Check

The address-card motif, purple accent and file-to-review flow support the contact import task. Compared with ReceiptVault Lite, the intended improvement is explicit batch selection and warnings alongside each record. Source checks confirm labels, visible focus, responsive stacking and reduced-motion rules. No rendered screenshots, contrast measurements or independent ranking are available. Product value and visual quality remain unranked.

## 2026-12-25 — Generated gallery keyboard entry

**Starting main:** `9d9ecb2b9e1277545423028a02b8a96d5c2eca49`. Latest main included three independently built products in commit `61a66ea7ef44a8b5a123e11d9bf8a7193c59a868`: Basma EXIF (darkroom red/black), Bitaqati (warm kraft/Leitner cards), and Maqadi (chalkboard green/seating grid). Current open competitor PRs are #36, #34, #32 and #25; none was modified. Tree retrieval was complete (1,270 entries; not truncated). Live gallery and deployed Qafla/BillSplit pages were attempted but the page reader returned inaccessible for all three URLs. Source inspection covered generated gallery markup/CSS in `scripts/build-pages.mjs`, plus Qafla, CopyClean, Basma EXIF, Bitaqati and Maqadi HTML/CSS.

### Source-based scorecard (0–5; not browser measurements)
| Dimension | Gallery before | Qafla | CopyClean | Basma EXIF | Bitaqati | Maqadi |
|---|---:|---:|---:|---:|---:|---:|
| Identity / art direction | 4 | 4 | 4 | 4 | 4 | 4 |
| Typography | 3 | 3 | 4 | 4 | 4 | 3 |
| Color / contrast | 4 | 4 | 4 | 4 | 4 | 4 |
| Composition / grid | 4 | 4 | 4 | 3 | 3 | 4 |
| Responsive source | 4 | 4 | 4 | 4 | 4 | 3 |
| Original/local imagery | 3 | 1 | 1 | 1 | 1 | 1 |
| Motion / reduced motion | 4 | 3 | 3 | 3 | 3 | 3 |
| Interaction states | 3 | 4 | 4 | 3 | 4 | 4 |
| Accessibility source | 3 | 3 | 4 | 4 | 4 | 4 |
| Landing / app coherence | 4 | 4 | 4 | 4 | 4 | 4 |

Evidence: gallery source had explicit focus styling for hero actions, controls and project links, but no skip link and no explicit focus-visible treatment for the brand/footer anchors. CopyClean and all three recent additions contain skip links and main targets. The gallery was the selected improvement target. CopyClean is the visual/accessibility challenger for this comparison; its explicit project-level skip path highlights the missing gallery entry path.

**Shipped:** `scripts/build-pages.mjs` emits a focus-revealed “Skip to projects” link before the wrapper and gives generated main `id="main"`. The skip link uses the existing gallery accent and a high-contrast dark-on-accent treatment. Brand and footer anchors receive explicit focus-visible outlines. No card layout, project palette, search/filter logic, schema, sitemap, or external dependency changed.

**Responsive/accessibility source checks:** existing breakpoints 900/720/420px retained; the skip link is fixed and does not consume layout space while hidden; focus state brings it into view; `main#main` target exists; existing `prefers-reduced-motion` disables transitions. No browser execution, actual 320/390/1440px rendering, zoom, keyboard traversal, computed WCAG contrast, screenshot, or console check is claimed.

**Screenshot inventory:** no before/after screenshots available; live gallery URL attempt failed in the page reader. No victory claim. Next visual challenger: Maqadi's seating-board layout at narrow widths, after browser inspection is available.


## 2026-12-26 — AccessMap implicit-label recognition

**Starting main:** `209948687e4691769135bb8c8b09bf9c718afab0`. Source reviewed: generated gallery, AccessMap, Qafla and ContrastLab; live gallery and project URLs were inaccessible to the page reader. Current competitor PR #41 adds Daghatti (blood-pressure log), FridgeSafe (food outage safety), Hawwilt, Jaraati, Khazzan, Maktabi, Sarrafi, Tarhal, Tayarti and WashSigns. PR #41 remains open and contributor-owned; its changed files were inspected, not merged.

### Source-based scorecard (0–5; not browser measurements)
| Dimension | AccessMap | Qafla | ContrastLab | Daghatti (PR) | FridgeSafe (PR) |
|---|---:|---:|---:|---:|---:|
| Identity / art direction | 4 | 4 | 4 | 3 | 3 |
| Typography | 3 | 3 | 3 | 3 | 3 |
| Color / contrast | 4 | 4 | 4 | 4 | 4 |
| Composition / grid | 4 | 4 | 4 | 3 | 3 |
| Responsive source | 4 | 4 | 4 | 3 | 3 |
| Original/local imagery | 1 | 1 | 1 | 1 | 1 |
| Motion / reduced motion | 3 | 3 | 3 | 2 | 2 |
| Interaction states | 3 | 4 | 4 | 3 | 3 |
| Accessibility source | 3 | 3 | 4 | 3 | 3 |
| Landing / app coherence | 4 | 4 | 4 | 3 | 3 |

Evidence: Daghatti and FridgeSafe use warm/cool color variants of a compact single-column panel pattern, with skip links and visible focus rules. AccessMap retains the more distinct field-notebook composition and explicit limitation copy. These scores are source-level judgments; no live rendering was accessible.

**Shipped:** AccessMap's control-name heuristic now recognizes a control nested inside a wrapping `<label>`, which is a valid HTML labeling pattern even without a `for`/ID pair. Added regression coverage for a wrapped email input and for an orphan input following a closed label. Existing explicit label, ARIA-name, IDREF, and hidden-control behavior remains.

**Limitations:** the scanner is still regex-based and cannot reliably parse malformed HTML, comments containing markup, shadow DOM, frames, or runtime-created labels. This is a focused false-positive reduction, not a DOM accessibility audit or WCAG conformance check.

**Screenshot inventory:** none. The live gallery and deployed project pages were inaccessible to the page reader; no browser, viewport, zoom, keyboard, contrast calculation, or console test is claimed. Next challenger: review Daghatti/FridgeSafe's shared panel template for stronger product-specific hierarchy if PR #41 is merged.


## 2026-12-27 — Qafla denomination-entry progress

Reviewed source: Qafla, AccessMap and ContrastLab; also inspected the unmerged PR #43 product artifacts Dawaai and BloodNext. The live gallery and deployed project pages were inaccessible to the web page reader, so no live visual inspection or screenshot is claimed.

### Source-based scorecard (0–5; not browser measurements)
| Dimension | Qafla before | Qafla after |
|---|---:|---:|
| Identity / art direction | 4 | 4 |
| Typography | 3 | 3 |
| Color / contrast | 4 | 4 |
| Composition / grid | 4 | 4 |
| Responsive source | 4 | 4 |
| Original/local imagery | 1 | 1 |
| Motion / reduced motion | 3 | 3 |
| Interaction states | 3 | 4 |
| Accessibility source | 3 | 4 |
| Landing / app coherence | 4 | 4 |

Evidence: Qafla already had a distinctive cash-closeout workflow, separate cash/non-cash fields, a sticky desktop result panel and a print-only report. The denomination grid previously showed nine count inputs but no indication of how many denominations had been explicitly reviewed. Added a compact progress strip beneath the denomination grid. It counts non-empty denomination fields, including an explicit zero, and uses a native labeled `<progress>` element plus visible text.

The indicator does not claim that the cash count is complete or accurate; it only reports how many denomination fields received an entry. It does not infer correctness from the amount or force every denomination to be entered.

**Responsive/accessibility source checks:** progress remains in the denomination column and inherits the existing 920/620/380px layout behavior; native progress has an accessible name; the numeric text remains visible; mint accent is reused from Qafla's existing palette. Existing reduced-motion rules remain. No new animation or external asset was introduced.

**Screenshot inventory:** none. The live gallery and Qafla/AccessMap URLs were inaccessible to the page reader. No browser rendering at 320/390/1440px, keyboard traversal, zoom, computed contrast, console or print preview was available in this run.

Reference: MDN documents native `<progress>` as the semantic task-progress element and recommends an accessible label: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress (checked 2026-12-27).

Next challenger: compare Dawaai and BloodNext after PR #43 is merged, especially whether their status/entry grids remain distinguishable at narrow widths.


## 2026-12-28 — Qafla closeout safety states

Source review identified that the denomination progress indicator was informational only: a partially entered count could still produce a printable/exportable variance. The app now labels live results as preliminary until all nine denominations are explicitly reviewed; print and JSON export are gated until every row has a value, including explicit zero. The first blank field receives focus when the gate blocks an action. Non-cash card/wallet amounts are validated with the same integer-piastre parser as cash while remaining outside the drawer equation.

Source-based interaction score: Qafla's closeout state handling improves from 4/5 to 5/5 for this specific workflow because incomplete counts are now distinguished from a final report and invalid non-cash values cannot break report rendering. This is a source-level judgement, not a browser or user-study measurement. No visual screenshot, contrast measurement, or assistive-technology test is claimed. Next verification: browser interaction test for disabled-by-validation export/print behavior.


## 2026-12-28 — Qafla denomination review states

Reviewed source pages: Qafla and AccessMap on current main; competitor artifacts Dawaai and BloodNext from open PR #43 (head `15e1c459`). Qafla uses a dark forest/mint cash-counter identity with tabular EGP figures; AccessMap uses a warm paper/blue field-notebook identity. Dawaai uses a light paper/green medication schedule; BloodNext uses a pale rose/red donor-date tracker. These are source observations, not live-browser comparisons. The deployed gallery and both current project URLs could not be opened by the page reader.

### Qafla scorecard (0–5; source-level)
| Dimension | Before | After | Evidence |
|---|---:|---:|---|
| Identity / art direction | 4 | 4 | Existing forest/mint cash workflow retained |
| Typography | 3 | 3 | System UI and tabular monospace figures retained |
| Color / contrast | 4 | 4 | Existing mint; muted amber reserved for pending review |
| Composition / grid | 4 | 4 | Denomination grid unchanged; each row gains a compact state line |
| Responsive behavior | 4 | 4 | Existing 3/2/1-column denomination breakpoints retained |
| Original/local imagery | 1 | 1 | No imagery needed for a numeric counting tool |
| Motion / reduced motion | 3 | 3 | No new motion; new transitions inherit existing reduced-motion override |
| Interaction states | 4 | 5 | Each row now visibly distinguishes pending from entered, including explicit zero as entered |
| Accessibility | 4 | 4 | State is visible as text as well as color; input accessible names and native progress remain |
| Landing / app coherence | 4 | 4 | Same product identity and workflow retained |

**Shipped:** denomination rows now show “لم تُراجع” until a quantity is entered, then “تمت المراجعة”. Explicit `0` is entered/reviewed, consistent with the existing closeout gate. The progress panel and incomplete report verdict use a restrained amber pending state; completion returns to the existing mint/forest palette. No remote assets, font requests, network calls, or new dependencies.

**Checks and limitations:** added pure-state regression coverage for blank, whitespace, numeric zero, string zero and positive quantity. Existing 920/620/380px layout rules remain. Source review confirms state text is a real DOM span, not CSS generated content. CI is the authoritative project/full-repository test; no browser viewport, keyboard traversal, zoom, computed contrast, print preview, console, or screenshot was available in this run.

**Screenshot inventory:** none. Live gallery, Qafla and AccessMap page-reader attempts failed; source only was inspected. Next visual challenger: after PR #43 is resolved by its owner, reassess Dawaai's medication schedule density at 320–390px and BloodNext's date/history hierarchy. No competitor branch was modified.


## 2026-12-29 — README catalog count integrity

**Starting main:** `837d99540bec4fd743ed1f678c7fe1302735ab8b`. GitHub's recursive tree response was complete (1,272 entries, not truncated); it contains 127 `projects/*/index.html` routes. README category headings total 127 (3 + 17 + 1 + 19 + 19 + 27 + 14 + 14 + 13), and the descriptive paragraph already said 127. The hero shortcut alone said “Browse all 124 products”.

**Shipped:** corrected that stale shortcut to 127. No project, category, route, gallery generator, product UI, or competitor contribution changed. This is a catalog-integrity correction, not a visual redesign.

**Verification limits:** exact counts were derived from the recursive tree and README category headings; the live gallery and deployed project pages could not be retrieved by the web page reader in this run. No screenshot or browser rendering claim. Next challenge: verify the generated gallery and README catalog remain synchronized in CI, then review the newest competitor PR artifacts in a browser.


## 2026-12-30 — AccessMap findings hierarchy

**Starting main:** abfe0798569b12c4fa996c98e5139b59b5c2492b. Recursive tree: 1,272 entries, 127 project directories and 127 project entry pages; not truncated. Quality checks passed on main SHA abfe0798569b12c4fa996c98e5139b59b5c2492b (run [52697301073](https://github.com/Ka2410/Solving/actions/runs/52697301073)); latest Pages success is run [52572645117](https://github.com/Ka2410/Solving/actions/runs/52572645117) on `718fa4ed`, not the latest docs-only SHA.

**Pages reviewed:** live gallery, Qafla, AccessMap and Dawaai URLs were attempted; the page reader could not access any. Source reviewed on main: AccessMap, Qafla and ContrastLab. PR #43 source artifacts Dawaai and BloodNext were inspected on `ai-competitor/2026-12-27`; neither is on main. PR #43, #41, #44, #36, #34, #32 and #25 remain open and contributor-owned.

### Source scorecard (0–5; not browser measurements)
| Dimension | AccessMap before | AccessMap after | Qafla | Dawaai (PR #43) | BloodNext (PR #43) |
|---|---:|---:|---:|---:|---:|
| Identity / art direction | 4 | 4 | 4 | 3 | 3 |
| Typography | 4 | 4 | 3 | 3 | 3 |
| Color / contrast | 4 | 4 | 4 | 3 | 3 |
| Composition / grid | 3 | 4 | 4 | 3 | 3 |
| Responsive source | 4 | 4 | 4 | 3 | 3 |
| Original/local imagery | 1 | 1 | 1 | 1 | 1 |
| Motion / reduced motion | 3 | 3 | 3 | 2 | 2 |
| Interaction states | 3 | 4 | 5 | 3 | 3 |
| Accessibility source | 4 | 4 | 4 | 3 | 3 |
| Landing / app coherence | 4 | 4 | 4 | 3 | 3 |

Evidence: AccessMap previously placed every finding in one undifferentiated vertical list. The scan now starts with a compact count summary and native progress bar, so the user sees passed checks and review workload before reading details. The summary is not a severity grade. Existing paper/ink/blue/orange/teal palette, Georgia/monospace type pairing, one-column findings, and field-note stamp remain. No imagery or new motion was added; existing reduced-motion behavior remains in force.

**Responsive/accessibility source checks:** summary collapses to one column at the existing 480px breakpoint; progress is a native element with an accessible name; numeric counts remain visible independently of color; output remains in the existing polite live region; existing focus-visible rules and reduced-motion override remain. Node tests were added for all-pass, mixed, and empty summaries. No browser rendering at 320/390/1440px, zoom, keyboard traversal, computed WCAG contrast, screen-reader, console or screenshot is claimed.

**Screenshot inventory:** no screenshots available; deployed gallery and app pages were inaccessible to the page reader. No live visual comparison or victory claim. Next challenger: Dawaai's daily-dose timeline versus BloodNext's eligibility result, after PR #43 is owner-reviewed and a browser path is available.

## 2026-12-30 — Tarhal

Selected the Arabic moving inventory workflow from PR #41. The blue label palette, crate artwork and printable inventory distinguish it from Waqt Mushtarak's timeline. Added backup validation, label printing and responsive table overflow. No independent visual ranking or browser screenshots were available.


## 2026-12-31 — Qafla keyboard entry

Reviewed the current Qafla source alongside AccessMap and ContrastLab. The deployed gallery and project URLs were attempted but were not accessible to the page reader, so this is a source-based review only. Qafla's header preceded the main workspace and the page had no skip link, while AccessMap and ContrastLab already expose direct skip paths. Shipped a localized Arabic skip link before the header, a focusable `main#main` target, and a high-contrast focus-visible treatment. The cash-counter palette, denomination grid, reports, calculations, and existing reduced-motion behavior are unchanged. Added three node:test checks for the link/target contract, visible keyboard focus, and retained reduced-motion override. No screenshot, browser traversal, viewport, zoom, computed contrast, screen-reader, or console result is claimed. Next challenger: Qafla's report panel at 320px, once a real browser preview is available.

## 2027-01-01 — Lamma and VCard Check

Lamma uses a warm kitchen ledger, olive accents and a measuring-bowl mark. Compared with DishCost, the result is a shopping list grouped by ingredient rather than a price card. VCard Check now displays the line-level notices outside cards, so users can find text that will be excluded from exports. Source review covers RTL, native labels, focus and reduced-motion rules. Rendered mobile and desktop checks remain pending.


## 2027-01-01 — PackValue count-unit safety

Source review found that PackValue normalized every count label with factor 1, then ranked unlike units such as sheets, laundry loads and uses. The revised result state blocks a winner claim for mixed count units, explains the incompatibility in English and Arabic, and lists each price per its own unit without a comparative bar or “best value” label. Same-unit count comparisons remain rankable. The warning is differentiated with a restrained amber state inside the existing warm-paper/green identity. This is a source-level correctness and interaction review only: no browser rendering, viewport screenshot, keyboard traversal, computed contrast or assistive-technology check is claimed. NIST SP 1181 (June 2025) supports consistent measurement units within product categories and explicitly rejects “loads” and “uses” as unit-pricing measures: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/1181e2025/NIST.SP.1181e2025.html.

## 2027-01-01 — Filename Check and Week Compare

Filename Check uses blue typographic sheets for relative-path comparison. Compared with ZipShareCheck, the intended improvement is direct review of folder names without opening an archive. Week Compare uses paired calendar cards and distinct week-system labels. Compared with DateBridge, the result emphasizes week-year boundaries. VCard Check now explains its notice display limit. Skip-link targets are focusable in the reviewed tools. Source review only, with desktop and mobile screenshots and contrast measurement pending.

## 2027-01-01 — Local utility batch

Thirty bounded tools use four reading layouts. Ledger pages pair input and result at wide widths. Console pages use a dark surface and monospace output. Timeline pages number results, and card pages group compact answers. Each tool has its own original symbol and accent. The shared keyboard focus and reduced-motion treatment remains available in all modes.

Source review and automated tests cover input validation and result rendering contracts. Real desktop and mobile screenshots, contrast measurements, and user trials remain pending. The provisional product and visual assessments are recorded separately in competition/2027-01-01/BATCH_RESEARCH.md.

## 2027-01-02 — Calendar Exception Review and Alarm Count Review

The new calendar review uses paired input panels and a timeline illustration to explain before/after comparison. Alarm Count Review previously used a single bell graphic. Its revised mauve illustration now shows separate triggers and a missing trigger. The new interface is the provisional design selection for its clearer comparison hierarchy. Calendar Exception Review is also the provisional product selection for this cycle, based on a documented recurrence-loss report and a testable local workflow. These are source-review judgments without an independent design judge. Browser preview attachment failed, so rendered appearance, contrast measurements, screen-reader behavior and mobile screenshots remain unverified.

## 2027-01-02 — Recipe Tag Preflight / batch 2

Recipe Tag Preflight uses a sage and cream label-sheet illustration with a clear duplicate count and a separate downloadable result. Compared with Recipe Change Review, it focuses on repeated labels rather than quantity changes. The intended improvement is a visible explanation of which labels will be removed. Calendar Exception Review remains the provisional design selection for paired comparison hierarchy. Recipe Tag Preflight is the provisional product selection for this batch based on the documented import failure. No independent judge or user trial has verified either selection.

Source review covers Arabic RTL, labeled controls, visible focus, narrow layouts and reduced motion. Browser attachment was unavailable, so desktop/mobile screenshots, measured contrast and assistive-technology testing remain pending. Five existing projects received validation fixes without interface redesigns.

## 2027-01-02 — Idaha selective adaptation

Idaha uses warm amber lighting against a slate room diagram. The visual direction comes from the room-planning task. Compared with the tabular home calculators, the original room illustration makes the lighting context visible. Source review only. Rendered contrast, screenshots and keyboard interaction remain unverified.

## 2027-01-02 — Settlement Path Review / batch 3

The slate and teal path diagram contrasts a direct payment with a routed payment. Compared with BillSplit, paired JSON panels make the before/after relationship explicit. The provisional design selection remains Calendar Exception Review for its timeline hierarchy. Settlement Path Review is this batch's provisional product selection based on a documented cross-client discrepancy. The report does not establish the cause, and there is no independent judge. Source review covers RTL, focus, narrow layouts and reduced motion. Rendered contrast and screenshots remain pending.

## 2027-01-02 — Movie Parts Audit / batch 4

The film-strip illustration uses a dashed amber frame for a missing part against slate. Compared with Media Manifest Diff's console layout, the sequence gives the reader a visual explanation of gaps. Calendar Exception Review remains the provisional design selection for its timeline hierarchy. Movie Parts Audit is this batch's provisional product selection for its bounded filename workflow. Source review covered RTL, focus and narrow layouts. Rendered contrast, screenshots and assistive-technology checks remain pending. Media Manifest Diff and Srcset Review received functional validation fixes.

## 2027-01-02 — Spreadsheet Intake Check / batch 5

A forest-green file card and header-byte illustration explain the limited inspection. Compared with Movie Parts Audit, the layout emphasizes local file selection and per-file findings. Calendar Exception Review remains the provisional design selection for its timeline hierarchy. Spreadsheet Intake Check is this batch's provisional product selection. Source review covered RTL, labels, focus and narrow layouts. Screenshots, rendered contrast and assistive-technology checks remain pending.
