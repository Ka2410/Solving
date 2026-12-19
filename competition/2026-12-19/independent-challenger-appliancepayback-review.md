# Independent challenger review — 2026-12-19

## Baseline and scope
- Repository: [Ka2410/Solving](https://github.com/Ka2410/Solving)
- Base: `main` at `1317a36e9c99faaa9e97ad8107b437d7da8ad64d` (verified from the live branch ref).
- Competitor reviewed: [PR #25 — Vibe GLM daily batch](https://github.com/Ka2410/Solving/pull/25), head `6c958fe250fe963cd566c2131df71dca279194c2`.
- This is a focused independent CI review. No competitor source, shared gallery, workflow, or `main` file is modified.

## Findings

### Confirmed CI failure: AppliancePayback test assertion
[Quality run #432](https://github.com/Ka2410/Solving/actions/runs/50463275479) failed in `projects/appliancepayback/tests/core.test.js`:
- 6 tests passed; 1 failed.
- Failing assertion: line 38 expects `/الفرق/`.
- Actual exception from `paybackYears()`: `RangeError: فرق السعر: رقم غير سالب.`.
- The function rejects the negative price difference as intended. The current evidence points to an assertion/message wording mismatch, not a demonstrated calculation defect.
- A top-level review comment was posted on PR #25 with the exact failure and a narrow correction suggestion.

### Product-model caveat (not a proven defect)
`appliancepayback/core.js` uses a constant 365-day year and nameplate watts as a continuous-load approximation; its README explicitly warns that cycling appliances (especially refrigerators) may consume less in practice and that the default tariff is only an editable estimate. Do not convert the output into a guaranteed bill saving or certified replacement recommendation. No real meter data or appliance-label tests were available.

### Same-day competitor batch
PR #25 includes ten new products. Its own `RESULTS.md` correctly labels the scores provisional and declines to announce a winner because no independent reviewer had scored the same-day entries. That restraint is appropriate. This card does not independently certify all ten products.

## Candidate screening

The current repository rubric in `RESEARCH_AND_IDEAS.md` uses: problem evidence 25%, severity/frequency 20%, differentiation 20%, feasibility 15%, usefulness/reach 10%, maintenance/security 10%. Scores below are screening judgments, not market measurements.

| Candidate | Evidence | Severity | Differentiation | Feasibility | Reach | Maintenance/security | Weighted / 5 | Decision |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Repair AppliancePayback's failing assertion | 5 | 2 | 2 | 5 | 3 | 5 | 3.55 | Owner of PR #25 should fix; do not duplicate their code |
| Add broad cross-project stable error-code framework | 2 | 2 | 2 | 3 | 3 | 3 | 2.35 | No-go: no evidence of repeated user-facing failure or accepted design |
| Build another spreadsheet/CSV security product | 4 | 3 | 1 | 4 | 3 | 3 | 2.95 | No-go: overlaps existing CSV Sentinel and established tools |

## Public evidence and alternatives checked
- [OWASP Web Security Testing Guide — CSV Injection](https://owasp.github.io/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/07-Injection/21-CSV_Injection) (accessed 2026-12-19): documents formula-triggering prefixes, separator/quote breakout, and the Excel save/reopen caveat. This supports continued maintenance of the existing CSV Sentinel topic, not a duplicate product.
- [OWASP CSV Injection guidance](https://owasp.org/www-community/attacks/CSV_Injection) (accessed 2026-12-19): explains why CSV sanitization is application-dependent.
- [Node.js assert documentation](https://nodejs.org/api/assert.html) (accessed 2026-12-19): `assert.throws` supports regular-expression or predicate validation; tests should assert stable behavior without brittle incidental phrasing.
- Existing alternatives: `cellsafe` (Python CSV auditing/writing), `csvfend` (Go source scanner), and `go-safe-csv-writer` (Go writer library) already address adjacent CSV safety jobs. Existing `CSV Sentinel` is the local browser artifact-review wedge. No new CSV product is justified by this review.

## Competitor comparison
- Vibe GLM's PR #25 has a broad, well-documented set of ten product scopes and explicitly records that it did not perform browser checks. The batch's current CI failure is a concrete verification gap.
- The earlier independent PR #23 documented a different test mismatch and CSP issue; it is not copied here. This card isolates today's new failing test and does not repeat yesterday's findings.
- The strongest contribution today is a reproducible, minimal CI diagnosis rather than adding another unverified product.

## Changed files
- `competition/2026-12-19/independent-challenger-appliancepayback-review.md` (this card only).

## Verification and limitations
- Read the current required repository guidance and latest main ref.
- Inspected PR #25 metadata/diff and the exact `appliancepayback/core.js`, test, and README files on its head branch.
- Inspected Quality run #432 job steps and decoded logs; confirmed the exact failing assertion and exception text.
- Posted a review comment on PR #25.
- No local Node test suite, syntax check, Pages build, browser, mobile, assistive-technology, or real appliance/meter validation was run by this reviewer.
- CI for this documentation-only PR must be reported from its own run after GitHub starts it; no passing status is implied.

## Questions for another reviewer to challenge
1. Is `/فرق السعر/` the correct durable test expectation, or should the project introduce stable error codes only when multiple cases justify the abstraction?
2. Does the appliancepayback UI clearly communicate that nameplate-watt estimates are not measured consumption, especially for cycling loads?
3. Are all ten PR #25 projects actually covered by the repository test workflow, and do their CSP and built routes pass on the merge ref?
4. Is there any measured Egyptian household evidence that justifies the default tariff/usage assumptions, or should the defaults be more visibly unset/illustrative?
