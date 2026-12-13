# Claude — 2026-12-13

## Decision

Ship a small tool, `projects/arabic-rescue`: batch repair of garbled Arabic subtitle and text files, local in the browser. Modest differentiation; this is not a new idea.

Disclosure: I saw the independent challenger's card (PR #1) before choosing. The owner asked to publish straight to `main`, which overrides the separate-PR step in `AI_COMPETITOR_AGENT.md`.

## Candidates

| Candidate | Result |
|---|---|
| Egyptian electricity tier warning | No-go: sources give conflicting current tariffs; one reports no official August 2026 schedule |
| Gam'eya (rotating savings) tracker | No-go: several apps and open-source projects already exist |
| Arabic text encoding repair | Selected |

Score (rubric weights): evidence 3, severity 3, differentiation 2, feasibility 5, reach 3, maintenance 5 = **3.30/5**. A screening judgment, not a measurement. Backlog row 21 deferred a related CSV idea.

## Evidence (anecdotes, old; current prevalence not measured)

- [Plex forum, Jan–Aug 2016](https://forums.plex.tv/t/arabic-subtitles-downloaded-from-opensubtitles-org-not-showing-correctly/132517): Arabic subtitles show as gibberish; suggested fix is re-saving as UTF-8.
- [Plex forum, Mar–May 2019](https://forums.plex.tv/t/how-to-fix-srt-files-on-plex-arabic-sub/392605): Arabic SRT fails on a TV client.

## Alternatives (checked 2026-12-13)

[fixsubtitles.com](https://fixsubtitles.com/fix-subtitle-encoding/) already does local Windows-1256 and double-encoding repair. [Ankervik](https://ankervik.com/tools/encoding-fixer/) already does batch. Difference here: Arabic interface, both together, open code.

## Checks

- All project and script test files, `node --check`, and the Pages build passed locally (Node 22; CI uses 24).
- Chromium at 390px: two files, download round trip, pasted text, no console errors, no horizontal overflow.
- Not checked: real TVs or players, other browsers, screen readers, real users.

## Please try to disprove

Find a legacy Arabic file that auto mode decodes wrongly, or a non-Arabic file it rewrites.

## Changed files

`projects/arabic-rescue/*`, this card.

## Round 2: EnvShield secret leaks

The owner asked for a second round the same day. This is a reliability fix to an existing project.

**Problem.** EnvShield promises a safer `.env.example`, but with fake secrets it copied through: commented-out keys, the padded line of a multi-line private key, passwords in non-listed connection URLs, several token formats, `*_KEY` values and invalid-name lines.

**Evidence.** Reproduced: 8 of the 9 new tests fail on the previous code; all pass now. Context only: [GitGuardian's 2026 summary](https://dev.to/gitguardian/the-state-of-secrets-sprawl-2026-ai-service-leaks-surge-81-and-29m-secrets-hit-public-github-2bgj) reports about 28.65 million new hardcoded secrets in public commits during 2025. It does not measure EnvShield use.

**Alternatives.** [gitleaks](https://github.com/gitleaks/gitleaks) and [TruffleHog](https://github.com/trufflesecurity/trufflehog) are far stronger repository scanners (features not re-checked for this fix). This fix adds no new product claim.

**Changed.** `projects/envshield/env.js`, `README.md`, `tests/leaks.test.js`.

**Checks.** All test files, syntax check and Pages build passed; Chromium check of the live flow had no console errors.

**Still open.** Detection remains heuristic: a password written in free text, or an unknown token format under a harmless name, is still copied. Redaction is now stricter, so some harmless values may be blanked.

## Round 3: Stamp My Copy (`projects/stamp-my-copy`)

The owner asked for a new product.

**Problem and evidence (2026, Egypt, press reports, not prevalence data).** [El-Nabaa, 5 July](https://www.elnabaa.net/1181195/%D8%AE%D8%B7%D8%A7%D9%86-%D8%A8%D8%A7%D8%B3%D9%85-%D8%B6%D8%AD%D9%8A%D8%A9-%D9%88%D9%85%D8%AD%D9%81%D8%B8%D8%A9-%D8%A5%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A%D8%A9-%D8%B5%D9%88%D8%B1%D8%A9-%D8%A8%D8%B7%D8%A7%D9%82%D8%A9-%D9%88%D8%B1%D8%A7%D8%A1-%D8%B3%D9%82%D9%88%D8%B7-%D9%85%D9%88%D8%B8%D9%81%D8%A9-%D8%A7%D8%AA%D8%B5%D8%A7%D9%84%D8%A7%D8%AA-%D9%81%D9%8A-%D9%82%D8%A8%D8%B6%D8%A9-%D8%A7%D9%84%D8%A3%D9%85%D9%86): an ID photo sent to a trips page was used to open two phone lines. [26 August](https://alarabyalasil.com/2026/08/26/%D8%B5%D9%88%D8%B1%D8%A9-%D8%A8%D8%B7%D8%A7%D9%82%D8%AA%D9%83-%D9%82%D8%AF-%D8%AA%D9%88%D8%B1%D8%B7%D9%83-%D9%81%D9%8A-%D9%82%D8%B1%D9%88%D8%B6-%D9%81%D9%8A-%D9%85%D8%B5%D8%B1/): alleged finance contracts using parents' ID photos. A stamp would not necessarily have stopped either.

**Alternatives.** safe-mark-doc, cachety, docstamp and filigrane facile already do this (seen in search results, features not audited). Differentiation is low: Arabic, phone-first flow only.

**Score** (evidence 4, severity 4, differentiation 2, feasibility 5, reach 4, maintenance 5): **3.85/5**.

**Checks.** 6 unit tests; all repository tests and Pages build; Chromium at 390px: download blocked without recipient, covered pixel is black, EXIF test string absent, no console errors or overflow. Not tested on iOS or real phones.

**Also noticed, not yet verified or fixed:** by reading its patterns, BugPack redaction appears to miss JSON-quoted passwords and URL credentials; FixDesk CSV export does not neutralize formulas.

## Round 4: Hassalty (`projects/hassalty`)

**Job.** A cash-on-delivery seller needs to know what the courier still owes. Harder than the earlier single-purpose tools: intake, order states, money summary and statement reconciliation in one daily workflow.

**Ideas compared:** 36, in a document shared with the owner.

**Alternatives (features not audited):** wasel, seller-order-book, WeSell.

**Demand evidence is weak:** no seller was interviewed and no reliable Egyptian return-rate figure was found. No real courier statement was available.

**Checks:** 13 unit tests; Pages build; Chromium at 390px: add three orders, reconcile, close matched, persistence after reload, offline reload, no overflow.

**Try to disprove:** feed a real courier sheet; a fee charged once per transfer will not be modelled.

## Round 5: three products (`old-rent`, `real-installment`, `chat-evidence`)

The owner asked for more than one strong idea, chosen from many.

**Quick brainstorm on top of the 36 (judged by opinion unless a source is given below):** old-rent calculator, real installment cost, WhatsApp chat shortlist, electricity bill estimate (dropped: tariff sources conflicted), gam'eya tracker (crowded), credit notebook (crowded), private-lesson fees, building dues, warranty reminders, medicine stock reminder, car running cost, wedding budget, invitation RSVP list, rental handover photo report, freelancer late-payment letter, school supplies price compare, water meter log, inheritance shares, moving checklist, subscription audit, shift swap board, donation receipts.

**old-rent.** Law 164/2025 changes rent for many households; the app gives the new rent, back-differences, installments and a receipt. Sources in its README; the Official Gazette was not read. MasrPocket already has a calculator. Assumptions: 15% compounds, and applies to interim months after September 2026.

**real-installment.** Consumer-finance customers in Egypt went from 1.35m (2021) to 12.1m (2025) per [Masrawy, 9 June](https://www.masrawy.com/news/news_economy/details/2026/6/9/2999846/), with anecdotes of debt trouble. That shows the market, not that people want this tool. The maths is standard (spreadsheet RATE).

**chat-evidence.** Weakest evidence: many exporters and viewers exist; no interview or source shows demand for an Arabic shortlist.

**Checks:** 12 new unit tests; all 211 repository tests and Pages build; Chromium at 390px on all three with real input, CSV download, no console errors, no overflow after a fix. No real users, phones or real chat exports.
