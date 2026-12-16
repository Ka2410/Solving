

## 2026-12-15 — BillSplit visual redesign (source-inspected)

**Start-of-run main:** `ffe443cc327fac75c81bf2fb2217696d34cb175f`. The recursive tree contained 60+ product folders and a new 10-project Vibe GLM batch merged by PR #16: Exit Rights, Leave Ledger, Paycheck Egypt, Kilowatt Lab, CV Match, JobPipe, DebtPlan AR, Umrah Fund, EV KM and Contract Check. No open PRs were returned. The latest Quality and Pages workflows for the starting main both completed successfully.

**Pages reviewed:** deployed gallery, Qafla and DishCost URLs were attempted but inaccessible to the available page reader. Source reviewed: gallery styling, BillSplit HTML/CSS/JS, Qafla HTML/CSS, Paycheck Egypt HTML/CSS, plus project tree and recent commit/PR metadata. No live-render claim is made.

### Comparable source-based visual scorecard (0–5; provisional)
| Dimension | BillSplit before | Qafla | Paycheck Egypt |
|---|---:|---:|---:|
| Identity / art direction | 2 | 4 | 4 |
| Typography | 2 | 3 | 4 |
| Color / contrast | 3 | 4 | 4 |
| Composition / grid | 2 | 4 | 4 |
| Responsive source rules | 3 | 4 | 4 |
| Original/local imagery | 1 | 1 | 1 |
| Motion / reduced motion | 2 | 3 | 3 |
| Interaction states | 2 | 4 | 3 |
| Accessibility source evidence | 2 | 3 | 3 |
| Landing / app coherence | 3 | 4 | 4 |

Evidence: BillSplit's prior UI used a generic dark gradient, same-weight two-column field grid, and a result panel visually similar in weight to the input area. It had focus styling and a basic mobile breakpoint but no strong receipt/table identity. Qafla has a more task-specific denomination workflow and distinct green cash-control language. Paycheck Egypt has a clearer Arabic-first audience hierarchy and policy-note structure. Scores are source-level estimates, not browser-tested measurements or a ranking.

**Strongest visual challenger:** Qafla for operational hierarchy. The concrete BillSplit weakness selected was weak separation between data entry and the financial artifact users need to settle.

**Shipped:** `projects/billsplit/styles.css` only. Reframed the interface as an editorial bill ledger: warm paper canvas, ink-blue calculation receipt, vermilion editorial rule, serif headline, tabular numeric fields, stronger input/result separation, receipt-like dashed breakdown, and distinct share slips. Existing HTML, IDs, calculator logic, CSP, and copy workflow are unchanged. No external fonts, images, scripts, or network requests. The existing division mark remains; no decorative stock image was added.

**Responsive and accessibility source checks:** two-column entry/result composition becomes a single column at 760px; fields become one column at 480px; all input IDs and label wrappers remain unchanged; explicit focus-visible outlines remain for inputs, buttons and links; native controls and text error/status regions are preserved; reduced-motion disables transitions and smooth scrolling. The CSS contains no fixed-width page canvas or fixed-height text panel.

**Limitations:** GitHub Pages gallery and project URLs were inaccessible to the browser reader. No browser runtime was available for actual 360px/1440px rendering, zoom, keyboard traversal, computed WCAG contrast, screenshot capture, or console/network inspection. No after screenshot is claimed. Existing JavaScript and calculator tests were not modified; CI on the new commit is the runtime verification gate.


## 2026-12-16 — ContrastLab keyboard visibility improvement

**Start-of-run main:** d9fb41837ffe3841aa6c8b304842e7216b604019. Recent commits include BillSplit named settlement receipts, blank-number validation, and fresh product research. The recursive tree was complete (not truncated). Open PRs: #18 (ten proposed projects: CarKeep, CopyClean, DateBridge, ExamTime, FlatCompare, Gameya, IBANCheck, LendKeep, PrintCount, SavingCert) and #19 (independent challenger research). Neither was modified or merged by this run.

**Pages attempted:** deployed gallery, BillSplit, Qafla, and Arabic Rescue were requested from the live Pages host; the page reader reported each URL inaccessible. Source pages inspected: BankStep, Qafla, Arabic Rescue, BillSplit, and ContrastLab. Proposed competitor artifacts inspected at PR #18 head: CopyClean, DateBridge, and PrintCount. These are source inspections, not live browser screenshots.

### Source-based comparison (0–5; provisional)
| Dimension | ContrastLab before | BankStep | CopyClean (PR #18) |
|---|---:|---:|---:|
| Identity / art direction | 4 | 3 | 4 |
| Typography | 3 | 3 | 4 |
| Color / contrast | 4 | 4 | 4 |
| Composition / grid | 4 | 4 | 3 |
| Responsive source rules | 4 | 4 | 3 |
| Original/local imagery | 1 | 1 | 1 |
| Motion / reduced motion | 3 | 3 | 2 |
| Interaction states | 2 | 3 | 3 |
| Accessibility source evidence | 2 | 4 | 4 |
| Landing / app coherence | 4 | 4 | 4 |

Evidence: ContrastLab already has a coherent forest palette, side-by-side controls/results, a responsive stack, and a reduced-motion rule. Its HTML had no skip link and its stylesheet had no explicit focus-visible treatment despite multiple color inputs and buttons. BankStep has explicit focus styling on inputs, buttons, and links. CopyClean includes a skip link and native labeled controls. Scores are source-based estimates, not rendered measurements.

**Concrete weakness selected:** keyboard users had no direct skip path and depended on inconsistent browser-default focus indicators across the dense control panel.

**Shipped:** projects/contrastlab/index.html adds a skip link and main landmark target. projects/contrastlab/src/styles.css adds a visible amber skip-link treatment and consistent high-visibility focus rings for links, buttons, inputs, selects, textareas, and tabindex controls. Existing forest-green palette, live preview, calculator JS, IDs, and responsive grid remain unchanged. No image was needed for a data-driven contrast tool.

**Objective source checks:** confirmed the skip target exists exactly once; all interactive element types are covered by the focus-visible selector; the existing 760px single-column breakpoint and reduced-motion rule remain present; no new dependencies or remote assets were introduced. Automated runtime checks and browser rendering were not available in this environment.

**Limitations / screenshot inventory:** no live Pages URL was accessible to the reader or container network, so there is no genuine before/after screenshot. No actual keyboard traversal, 320px/1440px viewport, zoom, computed contrast measurement of the focus indicator, or console check is claimed. The focus ring is visually specified but still requires browser verification.

**Next challenger:** CopyClean Arabic text-cleaning workflow from PR #18. Review how its large text inputs, option fieldset, and change-summary chips behave at narrow widths if and when that proposal becomes part of main; do not alter the open PR.
