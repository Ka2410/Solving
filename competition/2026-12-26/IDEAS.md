# Daily product discovery — 2026-12-26

## Evidence boundary
These are 30 screened directions, not 30 validated markets. Public posts are self-selected signals; overlap with existing Solving tools is a reason to reject clones. No demand or willingness-to-pay estimate is implied.

| # | Direction | Signal / existing overlap | Decision |
|---:|---|---|---|
| 1 | Supplier quote unit normalizer | Small-business thread flags pack sizes, MOQ, freight and usable-unit costs; overlaps PackValue/QuoteKit. | Research as an extension |
| 2 | Supplier quote validity calendar | Expiring offers; QuoteKit. | Feature only |
| 3 | Supplier substitution approval slip | SKU alternatives; BasketLog/Handover. | Reject |
| 4 | Purchase basket MOQ planner | Pack multiples and leftovers; PackValue/Reorder AR. | Feature only |
| 5 | Delivery discrepancy evidence sheet | Ordered vs delivered quantities; Handover/ClaimFlow. | Feature candidate |
| 6 | Job scope change acknowledgement | Client change approvals; ScopeBook/QuoteKit. | Reject duplicate |
| 7 | Student assignment effort estimator | Student thread describes fragmented calendars and task breakdown; Revision Plan/Jadwali. | Reject duplicate |
| 8 | Lab submission filename validator | Course file naming; FinalNeed/UploadReady. | Candidate extension |
| 9 | Course timetable clash explainer | Schedule conflicts; ExamTime/DateBridge. | Reject duplicate |
| 10 | Group project decision register | Decisions, owners, due dates; ScopeBook/JobPipe. | Weak wedge |
| 11 | Lecture timestamp note exporter | Timestamped notes; Timemark/SubSync. | Validate first |
| 12 | Classroom seating constraint audit | Impossible fixed-seat combinations; Maqadi. | Feature candidate |
| 13 | Appliance filter compatibility card | Model/filter code and interval; HomeCare. | Feature candidate |
| 14 | Home repair visit log | Symptoms, technician and parts; HomeCare/Handover. | Reject duplicate |
| 15 | Move-in meter photo timeline | Dated readings and evidence; MeterProof/Handover. | Feature candidate |
| 16 | Household return-window ledger | Purchase deadline and refund follow-up; ReceiptVault Lite/ClaimFlow; crowded market. | Reject standalone |
| 17 | Warranty coverage overlap calendar | Store/manufacturer/plan periods; ReceiptVault Lite/ClaimFlow. | Feature candidate |
| 18 | Shared utility bill allocation audit | Meter readings and rounding; MeterProof/BillSplit. | Reject duplicate |
| 19 | Installment cash-flow stress calendar | Due dates vs income; Real Installment/DebtPlan. | Defer; financial sensitivity |
| 20 | Subscription price-change ledger | Renewal deltas; SubWatch/SubSync. | Reject duplicate |
| 21 | Cash denomination float planner | Opening cash float; Qafla/CashRecon. | Reject duplicate |
| 22 | Export schema drift preview | CSV column/type changes; DataPort/TableForge. | Feature candidate |
| 23 | Local file provenance receipt | Names, sizes and hashes; RestoreProof/ZipShareCheck. | Validate distinct workflow |
| 24 | Photo metadata disclosure checklist | Metadata retained on export; Basma EXIF/UploadReady. | Improve Basma |
| 25 | Keyboard interaction route sheet | Tab/focus path; AccessMap/ContrastLab. | AccessMap extension |
| 26 | Accessible name preview matrix | Icon controls and inferred names; AccessMap. | AccessMap extension |
| 27 | Form label association report | Missing/duplicate/unresolved labels; AccessMap. | AccessMap extension |
| 28 | Contrast token migration checker | Changed design token contrast; ContrastLab. | Feature candidate |
| 29 | Return policy source note | Preserve policy URL/date/user-confirmed deadline; ClaimFlow/ReceiptVault. | Feature candidate, never infer policy |
| 30 | Cancellation checklist exporter | User-entered cancellation steps; SubWatch/ClaimFlow. | Weak wedge |

## Top 10 follow-up candidates

Qualitative scores /30 are triage only, not market-size estimates.

| Rank | Candidate | Score | Next validation / principal risk |
|---:|---|---:|---|
| 1 | Supplier unit normalization as PackValue/QuoteKit extension | 25 | Interview small buyers; Sorsivo, Boa, Proceny, CostRift and TradeBeyond already offer deep quote comparison. |
| 2 | Keyboard interaction route sheet in AccessMap | 24 | Benchmark against axe/Pa11y and conduct five developer walkthroughs. |
| 3 | Lab submission filename validator in FinalNeed | 23 | Confirm real naming rules across multiple courses. |
| 4 | Supplier quote validity calendar in QuoteKit | 23 | Validate buyer workflow; avoid generic reminders. |
| 5 | Move-in meter photo timeline | 22 | Test with tenants/landlords; no legal-proof claims. |
| 6 | Export schema drift preview in DataPort | 22 | Compare against mature diff/ETL tools on real exports. |
| 7 | Appliance filter compatibility card in HomeCare | 21 | Manufacturer data is fragmented; start manual. |
| 8 | Seating constraint audit in Maqadi | 21 | Build explainable impossible-constraint fixtures. |
| 9 | Return policy source note in ClaimFlow | 20 | Crowded: ReturnMate, SnapReturn, ReturnGuard, Returno. No standalone tracker. |
| 10 | Contrast token migration checker in ContrastLab | 20 | Validate a real token-diff gap before implementation. |

## Competitor evidence
- Supplier quote comparison: [Sorsivo](https://sorsivo.com/solutions/supplier-quote-comparison), [Boa](https://www.useboa.com/procurement/quote-comparison), [Proceny](https://proceny.com/features/quote-comparison), [CostRift](https://costrift.com/compare-supplier-quotes), [TradeBeyond](https://www.tradebeyond.com/platform/supply-chain-cost).
- Return-window tracking: [ReturnMate](https://returnmate.app/), [SnapReturn](https://www.snapreturn.app/), [ReturnGuard](https://play.google.com/store/apps/details?id=com.returnguard.reminder), [Returno](https://www.getreturno.com/).
- Accessibility evaluation: [Pa11y](https://pa11y.org/), [WAVE](https://wave.webaim.org/), [W3C WAI tool list](https://www.w3.org/WAI/test-evaluate/tools/list/).

## Decision
No standalone concept clears the differentiation gate. Improve AccessMap and benchmark it first. Supplier normalization remains a possible PackValue/QuoteKit extension only after interviews.