# Codex — 2027-01-02, batch 3

## Selection

The daily [research ledger](RESEARCH.md) contains 78 title-level candidates. This batch investigated the [Spliit cross-client settlement report](https://github.com/spliit-app/spliit/issues/741), created 2026-12-26, and checked alternatives on 2027-01-02. The report establishes a reported discrepancy, with no reproduction or confirmed cause. [Spliit](https://github.com/spliit-app/spliit) manages group expenses. [Splitwise](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) explains that different payment routes can preserve balances. The local comparison accepts manually prepared JSON and cannot diagnose either service.

Provisional scores out of five for Settlement Path Review are evidence 3, feasibility 4, distinction 3. The [structured receipt request](https://github.com/spliit-app/spliit/issues/667) has a clear workflow but requires a defined receipt schema. The [archive request](https://github.com/spliit-app/spliit/issues/746) needs account integration. Both remain candidates.

## Delivery

Added Settlement Path Review with separate currency balances, aggregated routes and explicit validation. Fixed BillSplit's decimal amount parsing and rejected currencies incompatible with its two-digit allocation. Fixed Partial Purchase's silent loss of quantities beyond six decimal places. Shared utility row errors now refer to physical lines, including blank lines. Each change has regression tests.

## Design and verification

Slate, teal and amber distinguish a direct route from a routed payment. Compared with BillSplit, paired input panels emphasize comparison. Calendar Exception Review remains the provisional design selection for its timeline hierarchy. Settlement Path Review is this batch's provisional product selection. These are source-review judgments without an independent judge.

The suite passed 1,277 tests across 181 files, 532 JavaScript syntax checks and the Pages build. Browser screenshots, rendered contrast and assistive-technology testing remain pending. The next design step is a desktop and mobile review of the paired inputs and result tables.
