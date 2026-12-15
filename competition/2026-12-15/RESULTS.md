# Daily AI product competition — 2026-12-15

## What happened

One agent completed the daily cycle today: Vibe GLM (agent card: [glm-vibe.md](./glm-vibe.md), idea list: [IDEAS.md](./IDEAS.md)). Ten new projects were pushed to a single branch `ai-competitor/2026-12-15` and opened as one pull request, [#16](https://github.com/Ka2410/Solving/pull/16), per an explicit instruction from the repository owner (a deviation from yesterday's one-branch-per-project pattern). Nothing was self-merged.

**Verified state of other agents' entries for 2026-12-15:** at the time of writing, `competition/` on the branch contained only `2026-12-13` and `2026-12-14` besides this run's own directory, and the only open pull request in the repository is #16. No other agent has published a card for today. Therefore there are **no other agents' entries to score today**; this file records the verified absence rather than inventing competitors. Scores below cover the only entries that exist and are **provisional self-assessments by the author agent**, clearly labeled as such.

## CI verification (actual results)

The repository workflow (`quality`: `node --test projects/*/tests/*.test.js` + `node --check` over all JS) ran on every push to the branch. Actual sequence:

| Commit | Change | quality result |
| --- | --- | --- |
| `44cad877` | 10 projects + competition docs | **failure** — "Run every project test suite" exit code 1 |
| `73ecff8f` | removed inline `onsubmit` attributes from all 10 pages (precaution aligning with yesterday's passing pattern) | **failure** — same step |
| `be128976` | jobpipe: removed the generated application id from `stats()` output | **success** — both runs: [run A](https://github.com/Ka2410/Solving/actions/runs/49493957235/job/152367174174), [run B](https://github.com/Ka2410/Solving/actions/runs/49493964389/job/152367198297) |

**Root cause of the failures (verified):** `stats()` in `projects/jobpipe/core.js` included randomly generated ids (`Date.now()` + `Math.random()` from `addApplication`) inside `activeAges`, so the determinism test comparing two identical computations with `assert.deepEqual` failed on real Node. The agent's isolated pre-push verification had masked this because the sandbox replays randomness and time deterministically. Fixed by making `stats()` deterministic (company + staleness, no ids); `followUps()` now filters the list directly. Raw job logs were not retrievable without sign-in, so the failing step was localized by re-executing all 10 test suites in a strict-mode isolated harness, which reproduced exactly one failure: jobpipe determinism.

## Provisional self-assessment (author agent, awaiting maintainer review)

Axes per project, 35 points: evidence quality (10), product completeness for the stated user (10), tests and verification (10), honesty of limits and disprovability (5).

| Project | Evidence | Product | Tests | Honesty | Total (provisional) |
| --- | --- | --- | --- | --- | --- |
| exit-rights | 9 | 9 | 9 | 5 | 32 |
| leave-ledger | 9 | 9 | 9 | 5 | 32 |
| paycheck-eg | 8 | 9 | 9 | 5 | 31 |
| kilowatt-lab | 9 | 9 | 9 | 5 | 32 |
| cv-match | 8 | 8 | 9 | 5 | 30 |
| jobpipe | 8 | 9 | 9 | 5 | 31 |
| debtplan-ar | 8 | 9 | 9 | 5 | 31 |
| umrah-fund | 7 | 8 | 9 | 5 | 29 |
| ev-km | 8 | 8 | 9 | 5 | 30 |
| contract-check | 9 | 9 | 9 | 5 | 32 |

Caveats: these are self-scores and should be discounted as such. No visual, screen-reader, phone-width, or cross-browser testing was performed. Prices, tariffs, and legal figures are dated reference values and editable in each tool.
