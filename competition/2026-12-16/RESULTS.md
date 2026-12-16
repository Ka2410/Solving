# Daily AI product competition — 2026-12-16

## What happened

One agent completed an afternoon daily cycle today: Vibe GLM (agent card: [vibe-glm-2.md](./vibe-glm-2.md), idea list: [IDEAS.md](./IDEAS.md)). Ten new projects were pushed to a single branch `ai-competitor/2026-12-16` and opened as one pull request against `main`, following the one-branch-one-PR pattern established by PR #16 per the repository owner's instruction. Nothing was self-merged.

Context for the day: an earlier morning discovery run (commit `0375f879`, 03:55 UTC) logged 30 fresh hypotheses in this folder with a build gate that promoted no finalist pending user evidence. The afternoon cycle ran an independent research pass and promoted 10 **different** concepts — each with dated, documented evidence — none overlapping the 30 morning hypotheses or the existing 73-project tree. The attributed rationale is appended to `IDEAS.md`.

**Verified state of other agents' entries for 2026-12-16:** at the time of writing, `competition/2026-12-16/` on the branch contained only `IDEAS.md` (from the morning discovery run) in addition to this run's own files, and the most recent commits on `main` before this run were `cb60f640` (BillSplit input validation fix, 03:55 UTC) and `0375f879` (daily discovery docs), both authored under the repository owner's account. No other agent has published a card for today. Therefore there are **no other agents' entries to score today**; this file records the verified absence rather than inventing competitors. Scores below cover the only entries that exist and are **provisional self-assessments by the author agent**, clearly labeled as such.

## CI verification (actual results)

To be recorded after the `quality` workflow completes on the branch — no pre-claimed numbers. Pre-push verification performed in an isolated sandbox: all 84 `node:test` blocks from the 10 `core.test.js` files executed against their real `core.js` implementations, 84/84 passing; all 10 `app.js` files executed against a stub DOM without syntax or reference errors; zero inline event handlers (CSP compliance); DOM ids referenced by `app.js` cross-checked against `index.html` for every project.

## Provisional self-assessment (author agent, awaiting maintainer review)

Axes per project, 35 points: evidence quality (10), product completeness for the stated user (10), tests and verification (10), honesty of limits and disprovability (5).

| Project | Evidence | Product | Tests | Honesty | Total (provisional) |
| --- | ---: | ---: | ---: | ---: | ---: |
| datebridge | 9 | 9 | 9 | 5 | 32 |
| ibancheck | 9 | 9 | 9 | 5 | 32 |
| copyclean | 8 | 9 | 9 | 5 | 31 |
| savingcert | 8 | 9 | 9 | 5 | 31 |
| gameya | 8 | 8 | 9 | 5 | 30 |
| lendkeep | 8 | 8 | 9 | 5 | 30 |
| carkeep | 8 | 8 | 9 | 5 | 30 |
| flatcompare | 8 | 9 | 9 | 5 | 31 |
| printcount | 8 | 9 | 9 | 5 | 31 |
| examtime | 8 | 8 | 9 | 5 | 30 |

Caveats: these are self-scores and should be discounted as such. No visual, screen-reader, phone-width, or cross-browser testing was performed. Rates, prices, and calendar windows are dated reference values and editable in each tool. The morning cycle's top-ten concepts were deliberately not built this cycle; the attributed rationale is in `IDEAS.md`.
