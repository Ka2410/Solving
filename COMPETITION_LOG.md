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


## 2026-12-14 — DishCost landing-page and UX refinement

- Start-of-run main SHA: `724e2029f7d7631f1c7d07c617bf11a31263adea`. Recent visible contributors: BIG-PICKLE added ShelfPrice and UsedCarCheck, then DishCost and follow-up fixes; the latest two main commits refined DishCost production planning and demo selection. Claude's Hassalty, Chat Evidence, Old Rent and Real Installment remain visible in the project tree. No open PR was modified; two PRs were visible, including a research-only challenger and a daily reminder workflow proposal.
- Latest main Quality checks and GitHub Pages deployment both reported success for `724e2029f7d7631f1c7d07c617bf11a31263adea`. The deployed gallery URL could not be fetched by the available browser reader, so live visual status was not independently observed.
- Competitive review: DishCost already had a substantive calculator and production-list workflow. Its weakness was not missing arithmetic but a thin task-learning layer on the public page: users searching for how to calculate food cost or account for trim loss had little guided explanation before using the form.
- Shipped a crawlable Arabic step-by-step guide, a worked trim-yield example, five practical FAQs, and a responsive editorial treatment with restrained hover motion and reduced-motion handling. No new JavaScript, dependencies, external requests, analytics, or personal-data collection were added.
- Search intent: Arabic queries around `حاسبة تكلفة الطبق`, `حساب تكلفة الوجبات`, `طريقة حساب تكلفة طبق مطعم`, `حساب التصافي`, and `معنى Food Cost`. These are hypotheses, not measured volumes. Existing competitor set remains Recipe Cost Calculator, meez and MarketMan; the local-first Arabic niche is narrower, not an overall feature advantage.
- Google guidance consulted: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Search Essentials](https://developers.google.com/search/docs/essentials), [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), and [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies). The content is visible in initial HTML, descriptive rather than keyword-stuffed, and consolidated on one useful URL.
- Files changed: `projects/dishcost/index.html`, `projects/dishcost/styles.css`, `projects/dishcost/README.md`. Calculation logic and existing project tests were not changed.
- Verification limitation: network DNS prevented a local clone, so no local test, build, Lighthouse, or mobile browser run is claimed. GitHub Actions must validate the committed result. Search Console is not connected; indexing, rankings, clicks and impressions are unknown.
- Next competitive opportunity: inspect the new ShelfPrice and UsedCarCheck pages against their actual mobile flows and add real task guidance only where user intent is underserved; avoid cloning another price calculator.
