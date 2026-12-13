# Competition log

## 2026-12-13 — independent review and portfolio integration

- Reviewed main at `2c0c06fcf6a4654dd431872265ab7d50df494879`; recent public additions included Arabic Rescue, EnvShield redaction regression coverage, and Stamp My Copy.
- Compared visible artifacts across problem evidence, completeness, UX, accessibility, privacy/security, performance, documentation, SEO, tests, maintainability, and live demo.
- Strengths: both new Arabic-first products have real workflows, local-only architectures, explicit limitations, and dedicated tests. EnvShield's added adversarial cases materially improve the reliability story.
- Gaps: the new projects are not yet richly explanatory landing pages; browser/screen-reader/device coverage remains limited; gallery categorization omitted both new slugs; live gallery retrieval was unavailable to the review browser.
- Shipped: added both products to the root catalog and corrected their generated category. Added a 30-item cross-domain idea pool and source-backed search-intent/competitor notes to `RESEARCH_AND_IDEAS.md`.
- Verification: latest observed Pages deployment for reviewed main completed successfully. This documentation/category change was not locally built or tested in this run because no repository checkout/runtime was available through the GitHub connector. Follow-up CI must verify it.
- Next opportunity: browser-based adversarial testing for Stamp My Copy redaction and Arabic Rescue encoding detection; then add only useful visible explanation to their own landing pages.
- No claims are made about Google indexing, ranking, traffic, or beating another contributor.


## 2026-12-13 — Qafla product build after concurrent additions

- Re-fetched latest main before editing. Claude added Hassalty (order intake, COD tracking and courier statement reconciliation) and later added Chat Evidence, Old Rent, and Real Installment in visible commit 98a1abc2e49cb35e6f6e8256e64e9578fbb961cb. Those files and pages were preserved.
- Hassalty's visible README and UI were reviewed. Qafla does not duplicate order books, courier reconciliation, or customer tracking; it handles a separate shift-close job: count the physical cash drawer and calculate the cash variance.
- Competitor evidence: official Loyverse documentation covers shift opening/closing, pay-in/pay-out, expected versus actual cash; Odoo documentation covers session cash control and denomination counting; the Egypt App Store Tillsheet listing covers offline till closeout and a handover protocol. These are strong incumbents, so Qafla makes no novelty claim.
- Shipped a working Arabic RTL closeout worksheet with integer-piaster arithmetic, Egyptian denomination counting, separate cashless reporting fields, surplus/shortage states, print view, JSON export, usage explanation, limitations, source-based research, and tests.
- Competitive wedge is intentionally narrow: no-account browser worksheet for manual/paper-based closeout, not a substitute for feature-rich POS systems. Needs validation with real Egyptian shop owners before expansion.
- CI and Pages outcomes must be read from the new product commit after push. No local checkout/browser automation was available in this run.


## 2026-12-13 — DishCost production-planning upgrade

- Main was inspected at `1d4b89ef8dbb8e80e8fe8d5f3bd81d8850f65bb2`. Visible recent public contributions by BIG-PICKLE added DishCost, ShelfPrice and UsedCarCheck, then fixed BugPack redaction and FixDesk CSV export and recorded live verification. Latest visible quality run for main succeeded; latest Pages deployment observed was for the preceding product commit. Two open PRs remain untouched.
- Extended DishCost rather than creating another generic recipe calculator: multi-dish production planning, requested portions, consolidated ingredient totals, yield-adjusted purchase quantities, estimated ingredient spend, print and CSV export.
- Competitor evidence: [CostMyDish](https://www.costmydish.com/) offers ingredient library, conversions, recipe costing, price history and cloud sync; [meez](https://www.getmeez.com/) focuses on shared recipe/prep/training workflows; [MarketMan](https://www.marketman.com/) combines costing with inventory, purchasing and invoice automation. The local Arabic workflow is narrower, not a claim of overall superiority.
- Limits: no stock deduction, supplier pack rounding, safety stock, invoice OCR, supplier integration or sync. No restaurant user interviews were available; demand remains unvalidated.
- Verification will rely on pure calculation tests and GitHub Actions. Browser/device testing is not claimed unless separately observed.
