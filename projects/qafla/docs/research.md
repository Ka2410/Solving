# Qafla product research

Research date: 2026-12-13

## User job and market hypothesis

A small retailer closes a cashier shift by combining opening float, cash sales, cash refunds, cash paid in, cash paid out, and money removed to a safe. The expected drawer balance is compared with a physical count. Digital payments must remain separate from cash in the drawer.

The job is concrete and recurring, but the initial evidence supports the existence of the workflow, not unmet demand for another standalone product. Qafla targets a narrow audience: Arabic-speaking Egyptian small shops that still use a paper sheet or spreadsheet, or need a lightweight companion to an existing POS.

## Evidence and alternatives reviewed

1. **Loyverse POS shift management** — official help documentation describes opening cash, pay-ins, pay-outs, shift closing, expected cash, actual cash, differences and reports. Its Arabic help page confirms the workflow is available in Arabic.
   - https://help.loyverse.com/help/shift-management-loyverse-pos
   - https://help.loyverse.com/ar/help/shift-management-loyverse-pos
2. **Odoo Point of Sale** — official documentation describes Cash In/Out, session closing, expected amounts by payment method, and a denomination calculator used to count the drawer.
   - https://www.odoo.com/documentation/16.0/applications/sales/point_of_sale.html
3. **Tillsheet: Count Money** — the Egypt App Store listing describes a focused till close-out tool with note/coin counts, expected versus actual cash, variance, handover protocol, offline use, and no account.
   - https://apps.apple.com/eg/app/tillsheet-count-money/id6806662791

These are strong alternatives. Qafla does not claim the idea is new or that competing products lack shift closeout features.

## Product wedge and differentiation hypothesis

- Arabic-first RTL interface and Egyptian Pound / piastre denominations.
- A single browser page for a paper-based workflow; no POS account or setup.
- Cash and non-cash amounts are explicitly separated to avoid treating card or wallet receipts as drawer cash.
- A printable handover report and a portable JSON export.
- No account, analytics, network requests, or automatic browser storage.

The product is intentionally smaller than Loyverse or Odoo and less persistent than Tillsheet. It is useful only when a business values a simple manual closeout worksheet over POS features.

## Search intent

Audience: Egyptian shop owners, cashiers, supervisors and small retail operators. Primary language: Arabic (Egyptian-friendly copy); secondary search phrases in English.

- Problem-aware Arabic: حساب عجز الخزنة، تسوية درج الكاشير، طريقة إغلاق وردية الكاشير، حساب رصيد الخزنة آخر اليوم.
- Task intent: عد فلوس الكاشير حسب الفئات، نموذج إغلاق وردية محل، حساب الزيادة والعجز في الخزنة.
- English long-tail: cash drawer closeout calculator EGP, cashier shift closing sheet, cash denomination counter Egypt, cash over short calculator for small shop.
- Branded: Qafla cash closeout, قفلة حساب الخزنة.

No search volume, ranking or traffic data was available. These phrases are search-intent hypotheses, not validated keyword-volume findings.

## Validation plan

1. Test with 3–5 independent shop owners or cashiers who currently close a cash drawer manually.
2. Observe one real closeout without collecting customer data or account credentials.
3. Compare the paper calculation with Qafla on the same anonymized numbers.
4. Measure completion time, arithmetic corrections, skipped movement categories, and whether the printed report is actually used.
5. Stop or redesign if users already have a faster trusted POS process or do not want a separate tool.

## 30-opportunity discovery screen

This is a screened hypothesis pool, not 30 validated market opportunities. The cycle checked overlap with existing Solving products and obvious competing solutions. It records candidate decisions rather than claiming 30 validated needs.

| # | Candidate | Existing overlap or evidence question | Decision |
|---:|---|---|---|
| 1 | Cashier shift closeout by EGP denominations | Official POS docs confirm the workflow; no current drawer closeout page | Build Qafla MVP |
| 2 | Courier order and COD settlement book | Hassalty now covers it | Reject duplicate |
| 3 | Warranty claim packet | ClaimFlow covers it | Reject duplicate |
| 4 | Repair work-order intake | FixDesk covers it | Reject duplicate |
| 5 | Small shop stock and sales ledger | ShopPilot covers it | Reject duplicate |
| 6 | Quote and invoice builder | QuoteKit covers it | Reject duplicate |
| 7 | Unit-price and package waste calculator | PackValue covers it | Reject duplicate |
| 8 | Bill and tip splitting | BillSplit covers it | Reject duplicate |
| 9 | Arabic subtitle encoding repair | Arabic Rescue covers it | Reject duplicate |
| 10 | Purpose watermark on document photos | Stamp My Copy covers it | Reject duplicate |
| 11 | CSV cleanup and inspection | CleanSheet covers it | Reject duplicate |
| 12 | CSV formula-injection review | CSV Sentinel covers it | Reject duplicate |
| 13 | JSON comparison and validation | JSON Lens covers it | Reject duplicate |
| 14 | OpenAPI contract diff | SchemaSentry covers it | Reject duplicate |
| 15 | URL privacy review before sharing | QueryGuard and TrustCheck cover it | Reject duplicate |
| 16 | Secret-free environment sample generator | EnvShield covers it | Reject duplicate |
| 17 | Backup manifest verification | RestoreProof covers it | Reject duplicate |
| 18 | Accessibility check of pasted markup | AccessMap and ContrastLab cover it | Reject duplicate |
| 19 | Batch image upload preparation | UploadReady covers it | Reject duplicate |
| 20 | Household purchase evidence vault | ReceiptVault Lite overlaps; test incremental need | Hold |
| 21 | Cash refund and drawer audit | Adjacent to Qafla; require a distinct real workflow | Hold |
| 22 | Shop supplier invoice due-date planner | Compare accounting and spreadsheet alternatives | Research next |
| 23 | School fee installment tracker | Compare school portals and family budget tools | Research next |
| 24 | Shared household maintenance log | Compare home maintenance apps and printable logs | Research next |
| 25 | Personal document expiry tracker | Compare calendar/task tools and privacy expectations | Research next |
| 26 | Small club dues and cash handover sheet | Compare membership and accounting systems | Research next |
| 27 | Volunteer shift handover checklist | Compare task and incident tools | Research next |
| 28 | Freelancer late-payment follow-up packet | Compare invoice and CRM workflows | Research next |
| 29 | Local event vendor settlement sheet | Compare event/POS tools; validate frequency | Research next |
| 30 | Shared equipment loan and return log | Compare asset tracking tools | Research next |

The candidates that overlap current projects were rejected instead of shipped as clones. Qafla is selected because it fills a specific shift-closeout workflow not represented in the current project tree. This is a desk-research screen; demand still needs direct user validation.

## Sources

- Loyverse shift management: https://support.loyverse.com/en/articles/1030617-shift-management
- Loyverse Arabic shift management: https://help.loyverse.com/ar/help/shift-management-loyverse-pos
- Odoo POS: https://www.odoo.com/documentation/16.0/applications/sales/point_of_sale.html
- Tillsheet App Store Egypt listing: https://apps.apple.com/eg/app/tillsheet-count-money/id6806662791