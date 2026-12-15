

## 2026-12-15 — BillSplit receipt-ledger redesign

- Start-of-run main: `ffe443cc327fac75c81bf2fb2217696d34cb175f`; recent merged contributor batch PR #16 added ten Arabic-first projects: Exit Rights, Leave Ledger, Paycheck Egypt, Kilowatt Lab, CV Match, JobPipe, DebtPlan AR, Umrah Fund, EV KM and Contract Check. Open PR query returned none. Latest Quality checks and Pages deploy on starting main both succeeded.
- Reviewed gallery source plus BillSplit, Qafla and Paycheck Egypt source pages. The deployed gallery, Qafla and DishCost URLs were attempted but inaccessible through the page reader; no live visual inspection is claimed.
- BillSplit was the weaker older visual baseline: dark generic gradient, uniform field grid, and insufficient visual distinction between inputs and the final bill artifact. Qafla was the strongest operational challenger; Paycheck Egypt had a clearer editorial hierarchy and audience-specific Arabic presentation.
- Shipped a CSS-only redesign in `projects/billsplit/styles.css`: warm paper / ink-blue receipt palette, restrained vermilion rule, serif display heading, tabular numeric fields, receipt-style breakdown and separate share slips. Two-column layout collapses to one column at 760px and the input grid to one column at 480px. Focus-visible and reduced-motion behavior are explicit. No images, remote fonts, scripts, dependencies or network requests were added.
- Existing HTML, form IDs, calculator JS and CSP were preserved, so calculation and copy behavior were not intentionally changed. Static review confirms all selectors still target existing class/id names; browser interaction remains to be verified by CI/manual browser.
- Scorecard and limitations recorded in `DESIGN_AUDIT.md`; rationale added to `DESIGN_SYSTEM.md`. No before/after screenshot was available; no WCAG computed contrast, zoom, 360px/1440px browser, keyboard traversal, or console test is claimed.
- No victory claim. Next visual challenger: Paycheck Egypt's dense statutory explanation on small screens; inspect whether its rules/source disclosures remain scannable without collapsing the calculator's key result.
