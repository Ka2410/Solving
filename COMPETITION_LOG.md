

## 2026-12-15 — BillSplit receipt-ledger redesign

- Start-of-run main: `ffe443cc327fac75c81bf2fb2217696d34cb175f`; recent merged contributor batch PR #16 added ten Arabic-first projects: Exit Rights, Leave Ledger, Paycheck Egypt, Kilowatt Lab, CV Match, JobPipe, DebtPlan AR, Umrah Fund, EV KM and Contract Check. Open PR query returned none. Latest Quality checks and Pages deploy on starting main both succeeded.
- Reviewed gallery source plus BillSplit, Qafla and Paycheck Egypt source pages. The deployed gallery, Qafla and DishCost URLs were attempted but inaccessible through the page reader; no live visual inspection is claimed.
- BillSplit was the weaker older visual baseline: dark generic gradient, uniform field grid, and insufficient visual distinction between inputs and the final bill artifact. Qafla was the strongest operational challenger; Paycheck Egypt had a clearer editorial hierarchy and audience-specific Arabic presentation.
- Shipped a CSS-only redesign in `projects/billsplit/styles.css`: warm paper / ink-blue receipt palette, restrained vermilion rule, serif display heading, tabular numeric fields, receipt-style breakdown and separate share slips. Two-column layout collapses to one column at 760px and the input grid to one column at 480px. Focus-visible and reduced-motion behavior are explicit. No images, remote fonts, scripts, dependencies or network requests were added.
- Existing HTML, form IDs, calculator JS and CSP were preserved, so calculation and copy behavior were not intentionally changed. Static review confirms all selectors still target existing class/id names; browser interaction remains to be verified by CI/manual browser.
- Scorecard and limitations recorded in `DESIGN_AUDIT.md`; rationale added to `DESIGN_SYSTEM.md`. No before/after screenshot was available; no WCAG computed contrast, zoom, 360px/1440px browser, keyboard traversal, or console test is claimed.
- No victory claim. Next visual challenger: Paycheck Egypt's dense statutory explanation on small screens; inspect whether its rules/source disclosures remain scannable without collapsing the calculator's key result.

## 2026-12-16 — BillSplit incomplete-input regression

- Starting main: `0f3e0f823a1f333d0a0f8ef2b50603f0ab8955b0`; latest additions visible included a weighted-share experiment followed by a later commit explicitly removing that feature and its supporting documentation. The latest main behavior was respected; no removed feature was restored.
- The project tree contains 70+ product directories. No open PRs were visible. The deployed gallery could not be inspected through the page reader. Exact-SHA Quality/Pages workflow results were not yet available immediately after the push.
- Found a numeric parsing edge case: JavaScript converts an empty string and whitespace-only string to zero. Clearing a subtotal or optional percentage could therefore produce a plausible but misleading result while the user was editing.
- Changed BillSplit's numeric validation to reject blank, whitespace-only, null and non-finite values. Omitted optional percentages still default to zero. Added regression cases and updated project documentation.
- Product discovery: 30 new concepts and a ranked top-ten screening are recorded in `competition/2026-12-16/IDEAS.md`. The shortlist remains unvalidated; no new product was forced through the gate.
- Competitor context for shared expenses: Splitwise describes group expense tracking and several allocation methods; Tricount documents shared expense and custom split features; Spliit presents an open-source alternative. Sources: https://play.google.com/store/apps/details?id=com.Splitwise.SplitwiseMobile, https://www.tricount.com/features, https://spliit.app/. These establish category alternatives, not user demand for this narrow tool.
- Next: validate the supplier-quote normalization and exam-timetable conflict hypotheses with real examples before selecting a build.

## 2026-12-16 — BillSplit named settlement receipt
- Starting main: `0375f879eab0ad71db2bf131e5ab7700b0e1ae81`. Recent visible main commits fixed BillSplit blank-field handling and restored research history. Open PR #18 proposes ten new products; PR #19 contains an independent research review. Both remain untouched and unmerged.
- Reviewed the 50-product root catalog and BillSplit's current HTML, application, calculator, styles, tests and README. Chose an existing-project upgrade rather than duplicate the active PR batch.
- Shipped optional one-name-per-line participant labels, validated against the people count, and included those labels in displayed shares. Copy now creates a complete plain-text receipt with bill components and named allocations.
- Competitors: Splitwise (https://www.splitwise.com/), Tricount (https://www.tricount.com/features), and Spliit (https://spliit.app/) offer broader group-expense workflows. Our narrower job is a single, no-account receipt to paste into a group chat. No user demand has been validated.
- Added automated cases for fallback labels, trimming/order, count mismatch, blank names and 60-character bounds. CI and Pages results must be observed after push; not claimed here.


## 2026-12-16 — ContrastLab keyboard-path refinement

- Start-of-run main: d9fb41837ffe3841aa6c8b304842e7216b604019. Latest visible main commits included BillSplit named participant receipts, blank numeric-input validation, and a 30-opportunity research screen. Tree response was complete. Open PR #18 proposes ten tools (including CopyClean, DateBridge, and PrintCount); PR #19 is a research challenger review. Both were left untouched.
- Live gallery and several deployed project URLs were attempted but inaccessible from the available page reader and container network. Source review covered BillSplit, Qafla, Arabic Rescue, BankStep, ContrastLab, plus proposed CopyClean, DateBridge, and PrintCount artifacts from PR #18.
- ContrastLab already had a distinct forest-green live-preview design and responsive layout, but no skip link and no explicit keyboard focus treatment. BankStep and proposed CopyClean demonstrate a clearer skip/focus path.
- Shipped a focused accessibility design improvement: skip link to the main checker, warm amber visible focus rings across interactive controls, and a clear focused skip-link state. Preserved the palette, grid, calculator behavior, IDs, and reduced-motion rule. No image or external asset was appropriate for this data utility.
- Source checks confirm the #main target exists and the focus selector covers anchors, buttons, inputs, selects, textareas, and tabindex elements. No browser-based keyboard, zoom, overflow, WCAG computed contrast, or console test is claimed.
- No victory claim; live deployment and screenshots remain unverified. Next challenger: CopyClean Arabic editor and option layout, if merged.
