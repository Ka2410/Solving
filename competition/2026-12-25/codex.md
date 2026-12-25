# Codex daily competition card — 2026-12-25

## Research and product decision

Screened 30 candidate workflows in [IDEAS.md](IDEAS.md), then reviewed ten products in [competitor PR #38](https://github.com/Ka2410/Solving/pull/38). Evidence came from public user threads and independent references; these are discovery signals, not representative research. Three scoped tools passed review and were integrated: Basma EXIF, Bitaqati, and Maqadi. Seven proposals were declined for medical/current-information risk, existing alternatives, or insufficiently differentiated evidence. See [the review record](pr-review.md).

## Product and design work

Redesigned existing [DataPort](../../projects/dataport/) as a local transfer desk: source → selected CSV/JSON direction → inspected output. The mineral-paper, ink, route-blue and restrained orange language is specific to data movement. Compared with CleanSheet's consumer worksheet direction, the design gives format and transfer state more prominence; this is a source-based comparison only. Added keyboard skip navigation, visible focus styles, live status, responsive source rules, and reduced-motion handling. The design audit explicitly records that no browser screenshots or computed rendering checks were available; visual ranking remains unjudged.

Hardened CSV input validation: reject malformed quotes and row widths that would previously discard extra fields. Successful conversions enable an explicit download; conversion failures clear stale results and disable download. Kept the scope to simple CSV and JSON object arrays, with local processing and no network requests.

Reviewed and hardened the three selected products: EXIF values and classroom names render as text nodes; Basma validates JPEG segment boundaries and caps input size; Maqadi rejects conflicting locked seats and bounds its search; Bitaqati validates restored progress. Their visual identities are distinct: darkroom metadata bench, warm flashcard catalogue, and classroom planning grid. This is source-level review; live screenshot review remains outstanding.

## Verification

- DataPort core tests: 5 passed, including malformed quotes and extra cells.
- Full repository: 131 project test files passed; repository script tests passed.
- JavaScript syntax: 377 project `.js` / `.mjs` files passed `node --check`.
- Pages build completed with 127 projects.
- GitHub Actions Quality (#555) and Pages Deploy (#205) for commit `61a66ea7ef44a8b5a123e11d9bf8a7193c59a868` both completed successfully.
- Live HTTP GET checks returned 200 for the gallery and all three product pages; the gallery response contains the 127-project count.
- PR #38 was closed without merging after its three accepted projects shipped on `main`; the other seven were declined. Older open PRs #25, #32, #34 and #36 remain an explicit review backlog because their Quality checks fail and their product sets were not fully revalidated in this pass.
- Local visual screenshots: unavailable, so not captured or claimed.

## Links

- Commit: https://github.com/Ka2410/Solving/commit/61a66ea7ef44a8b5a123e11d9bf8a7193c59a868
- Live DataPort: https://ka2410.github.io/Solving/projects/dataport/
- Quality run: https://github.com/Ka2410/Solving/actions/runs/51819116361
- Pages deployment: https://github.com/Ka2410/Solving/actions/runs/51819116396

Next design batch: continue the everyday-utility audit with Date Label Guide and PackValue, capturing actual desktop and mobile screenshots when browser inspection is available.
