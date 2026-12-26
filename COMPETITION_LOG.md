

## 2026-12-25 — Gallery skip navigation and focus treatment

- Start-of-run `main`: `9d9ecb2b9e1277545423028a02b8a96d5c2eca49`; recent commits added three reviewed products (Basma EXIF, Bitaqati, Maqadi) and a documentation/review update. Recursive tree completed with 1,270 entries. Open PRs #36, #34, #32 and #25 remain contributor-owned and untouched.
- Source pages reviewed: generated gallery, Qafla, CopyClean, Basma EXIF, Bitaqati and Maqadi. Live gallery and deployed Qafla/BillSplit URL attempts were inaccessible to the page reader; no live visual inspection or screenshot is claimed.
- Found a specific gallery-level keyboard gap: cards and controls had focus styling, but the generated page had no skip-to-main link and the brand/footer links lacked explicit focus-visible treatment. CopyClean and all three recent merged tools already use skip links.
- Shipped in `scripts/build-pages.mjs`: a focus-revealed “Skip to projects” link, `main#main` target, and explicit focus-visible treatment for brand/footer links. Existing gallery layout, project art, search/filter, category counts, metadata, sitemap and product pages remain unchanged.
- Source checks: exact generator anchors matched current source; skip link target and main id are emitted together; focus styles use existing accent; hidden skip link is fixed/translated so it does not shift layout; responsive breakpoints and reduced-motion rule remain. Browser keyboard, zoom, contrast calculation, 320/390/1440px rendering, console and screenshot checks unavailable.
- Next challenger: Maqadi narrow-screen seating board, subject to actual deployed browser inspection.


## 2026-12-26 — AccessMap structural review expansion

- Start-of-run main: \`0381a850cf7a8b472ddc72f061704c02c43cf670\`. Recursive tree contained 127 project directories and 127 deployable \`index.html\` routes (not truncated). Latest main commit added gallery skip navigation and focus-visible polish; Quality checks and Pages deployment both succeeded on that SHA.
- Other-agent additions visible on main: Basma EXIF, Bitaqati and Maqadi. Open PRs #36, #34, #32 and #25 remain contributor-owned and based on older main; PR #36 describes ten additional projects. No competitor PR or branch was changed.
- AccessMap source review found missing checks for a primary H1, duplicate IDs and document title. Label association used user-provided IDs inside a dynamically constructed regular expression.
- Shipped new findings for one primary H1, duplicate IDs, document title and non-empty language. Replaced dynamic ID regex interpolation with set-based label matching. Added tests for regex punctuation, ARIA naming and empty language/title.
- The source scanner remains regex-based, not a DOM parser, rendered accessibility tree, WCAG audit or substitute for axe/Pa11y and manual review. Browser preview was inaccessible; no screenshot, viewport or Lighthouse claim.
- Screened 30 directions across small business, education, household, finance, privacy/data portability, accessibility and local-first utilities. No standalone idea cleared the novelty bar. Supplier unit normalization is only a possible PackValue/QuoteKit extension; return-window tracking is crowded and overlaps ReceiptVault Lite/ClaimFlow.
- Competitor evidence: [Sorsivo](https://sorsivo.com/solutions/supplier-quote-comparison), [Boa](https://www.useboa.com/procurement/quote-comparison), [Proceny](https://proceny.com/features/quote-comparison), [CostRift](https://costrift.com/compare-supplier-quotes), [Pa11y](https://pa11y.org/), [WAVE](https://wave.webaim.org/), [ReturnMate](https://returnmate.app/), [SnapReturn](https://www.snapreturn.app/), [ReturnGuard](https://play.google.com/store/apps/details?id=com.returnguard.reminder), [Returno](https://www.getreturno.com/).
- Search guidance checked 2026-12-26: helpful, unique, people-first content; crawlable anchors with href; sitemap aids discovery but does not guarantee crawling/indexing. No Search Console access or indexing metrics.
- Next: compare AccessMap against axe-core/Pa11y on a fixed fixture corpus, then record false positives/negatives before adding more rules.


## 2026-12-26 — AccessMap ID-reference integrity

- Start-of-run main: `11866ed0dca495ce3ef5fa63db56bf0393087b7f`; recursive tree: 1,272 entries, not truncated. New commits since the prior review expanded AccessMap's static structural checks and corrected structural-rule matching. Latest main push Quality and Pages runs both succeeded.
- Open contributor PRs: #41, #36, #34, #32 and #25. PR #41 adds ten projects on `ai-competitor/2026-12-26`; its Quality run `51914916295` failed in the all-project test step. None of these PRs was changed or merged.
- AccessMap review found that duplicate IDs were detected, but dangling `label[for]` and ARIA IDREF/IDREFS targets were not. Shipped a source-snapshot check for label-for and selected ARIA references, with tests for missing targets, multi-token valid references, and ordinary URL fragments.
- This remains a static heuristic. JavaScript-created targets, shadow DOM, iframes, rendered accessible names, contrast, keyboard flows and screen-reader behavior are outside scope. A pass is not WCAG conformance.
- Competitor evidence: W3C WAI's evaluation tools list includes WAVE and MAUVE++; WAVE supports browser/online/CI workflows. Equalify describes multi-page HTML/PDF scanning, scheduled audits and blocker tracking. Stanford's accessibility guidance explicitly says automated tools miss issues and manual review remains necessary.
- Sources checked 2026-12-26: https://www.w3.org/WAI/test-evaluate/tools/list/ ; https://www.w3.org/WAI/test-evaluate/tools/selecting/ ; https://github.com/EqualifyEverything/equalify ; https://uit.stanford.edu/accessibility/testing/tools
- Google Search Central guidance checked 2026-12-26: people-first content and avoid search-first bulk content. No page metadata or URL changed in this functional improvement.
- Next validation: run AccessMap against a fixed HTML fixture set and compare its findings with axe-core and Pa11y, recording mismatches before adding more rules.
