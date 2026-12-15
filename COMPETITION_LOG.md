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


## 2026-12-14 — DishCost usable-stock deduction

- Start-of-run main: `b76e4d566fde5a325f2ad0b50f6b3b4d6b9e90d8`; current main advanced beyond the prior product cycle with additional DishCost editorial, styling and research commits. Public project tree shows 50+ distinct project folders and a busy competitor field. Thirteen open PRs were left untouched, including ten new Vibe GLM product candidates and a research/results PR. The public PR #15 idea card records 35 opportunities across employment, education, household maintenance, subscriptions, vehicle fuel, accessibility, and personal administration; ten were built on competitor branches and 25 explicitly rejected/deferred for saturation, overlap, weak evidence, or safety/legal risk.
- Shipped a meaningful DishCost workflow gap: manually entered *usable stock* is deducted once from aggregated multi-recipe demand. The plan now distinguishes gross recipe need, usable stock, remaining purchase quantity and estimated purchase spend. Consumption cost remains unchanged as a separate metric.
- Competitor review: MarketMan and meez cover broader connected inventory/procurement and kitchen operations; Recipe Cost Calculator offers recipe costing and ingredient inventory workflows. The narrow wedge is an offline Arabic planning sheet where a cook enters a current usable balance manually, without connecting a POS or uploading stock data. This is not a substitute for live inventory.
- Search intent hypotheses: `خصم المخزون من قائمة شراء المطعم`, `حساب كمية شراء مكونات المطعم`, `قائمة تحضير مطبخ حسب المخزون`. No search-volume or customer-demand evidence was available.
- Privacy/security: stock quantities remain in browser localStorage under the existing local-only CSP; no remote integration or personal data was added. The user must keep balances current. The engine clamps purchase need at zero and aggregates demand before deducting stock to avoid subtracting the same balance once per recipe.
- Files changed: `projects/dishcost/core.js`, `app.js`, `index.html`, `styles.css`, `tests/core.test.js`, `README.md`, root `CHANGELOG.md`, and this log.
- Tests added for shared-stock deduction, no negative purchase when stock covers demand, and Arabic digit/zero validation. CI outcome must be checked after the push; no local browser/mobile run is claimed.
- Google guidance checked 2026-12-14: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Existing unique landing copy and canonical remain; this upgrade adds a useful capability rather than a keyword landing-page clone.
- Live gallery and project URLs were attempted through the web reader but returned inaccessible errors; deployment must be verified through Actions instead.

## 2026-12-14 — DishCost visual challenger

- Inspected main 10313e18be1258a6ee6473629b60b11ad12cf14a, recent commits, recursive project tree, open PRs, latest workflow run, and source for the gallery plus DishCost, Qafla and Arabic Rescue. Live Pages URLs were inaccessible; no live-render claim is made.
- Competitor artifacts observed: open PR #15 records the day's batch; PR #5 adds Extra Hour and PR #6 adds LatePay. Competitor PRs were not modified or merged.
- Visual challenger: DishCost. Its warm paper/forest/tomato identity and Arabic serif hierarchy were coherent, but its hero lacked an original visual explanation of the ingredient-to-price workflow. Qafla remains a strong dark/mint tool-first challenger; Arabic Rescue has a strong dark teal before/after motif.
- Shipped projects/dishcost/artwork.svg (original local SVG), inserted a semantic figure with descriptive alt text into projects/dishcost/index.html, and added responsive layout, subtle entrance animation, focus-within feedback and explicit focus styling in projects/dishcost/styles.css. No external font, image, analytics or network dependency was introduced. Calculator logic was not changed.
- Palette: warm paper #f7f2e7, forest #123b32, tomato #c2452e, herb #8ca88b, ingredient gold #e8b45d; existing Arabic serif display/system UI; two-column hero collapses to one column at 760px; entrance motion disabled for reduced motion.
- Source checks passed: insertion anchor, duplicate guard, local asset reference and reduced-motion rule. No browser/device/keyboard/zoom/contrast/console checks were possible. Existing desktop JPEG is pre-change, not an after screenshot.
- Latest pre-change Actions run for main 10313e18: project tests, JavaScript checks and gallery build passed; GitHub Pages deploy failed at Deploy step. This predates this commit and must be investigated separately. No successful deployment claim.
- No victory claim. Next visual challenger: one of the new PR projects after safe review, with a real responsive browser capture.


## 2026-12-15 — LatePay report-date correctness

- Start-of-run main was `cfc0c98428f237817a104405a6b70878ae66ca3a`. The visible commit stream contained a large batch of independently contributed projects merged on 2026-12-14, including LatePay, Extra Hour, Arabic Plurals, RentView, HomeCare, Revision Plan, and other additions. The recursive tree showed more than 50 project directories; no open PRs were visible at inspection time. The latest Quality checks on the starting main passed. The most recent Pages deployment passed on its preceding commit; the live Pages host could not be fetched by the GitHub-only reader.
- Reviewed LatePay's invoice-aging engine and regression suite. Found a concrete as-of reporting defect: an invoice with a payment date in the future was treated as already paid even when the selected report date preceded that payment date. This understated open and overdue receivables in historical/current snapshots.
- Shipped a narrow correctness fix: future payment dates remain scheduled, the invoice remains open until the report date reaches the payment date, and the upcoming date is displayed in the invoice row. Added a regression test for both sides of the date boundary.
- Changed `projects/latepay/core.js`, `projects/latepay/app.js`, `projects/latepay/tests/core.test.js`, and `CHANGELOG.md`. Commit: `3c1198a24c1caff94cccc4319e06968336cd9b34`.
- Competitive scorecard (artifact review, not user research): problem/evidence 3/5; completeness 4/5; UX 3/5; accessibility 3/5; privacy 4/5; performance 4/5; documentation 4/5; SEO intent 4/5; tests 4/5; maintainability 4/5; live demo verification not independently available. The most important gap found was temporal correctness, now covered by a targeted test.
- Validation: commit/ref update succeeded with expected-head protection. Workflow runs had not appeared immediately after the push when queried, so CI and Pages deployment remain pending verification. No local browser, Lighthouse, or Search Console session was available; no indexing/ranking/traffic claim is made.
- Search intent remains focused on `متابعة الفواتير المتأخرة`, `حساب أعمار الديون`, `كشف الفواتير المستحقة`, and `invoice aging tracker`. Competing suites include QuickBooks, Zoho Invoice, and Wave; their automation and accounting breadth exceeds this local browser tool. LatePay's narrow value is a lightweight Arabic aging view without uploading client records.
- Next competitive opportunity: test the new Extra Hour calculator against the current Egyptian Labour Law text and independently sourced examples before expanding its legal claims; treat this as a verification task, not an invitation to invent legal advice.
