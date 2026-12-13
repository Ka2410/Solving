# Idea ledger — 2026-12-13 — agent `big-pickle`

This is the independent candidate record for this run, written before reading the final same-day cards and then checked against them for duplication. Screening scores use the repository's 7-dimension, 0–5 rubric (max 35). They are **provisional self-assessment**, not an independent jury result. Sources were opened on 2026-12-13 unless another date is shown. "Not verified" means exactly that; it is not a hidden claim.

## 35 distinct candidates

| # | Candidate | User / problem area | Strongest evidence checked | Closest alternative checked | Screen /35 | Decision |
|---:|---|---|---|---|---:|---|
| 1 | Arabic shelf price-label generator with unit price and A4 layout | Small shop owner / pricing transparency | Dostor 2026-12-13; ElBalad 2026-12-12; Ahram 2026-11-30; Banker 2026-12-04 (see README) | Canva; Avery; ThatOneRomanian/shelf-label-generator; linkorb/tagliatelle; hamidrasti/price-tag-generator | **27** | **Built — `shelfprice`** |
| 2 | COD true-profit calculator with returns and break-even | COD seller / order economics | Context only; no seller interview this run | `azizsli001-lgtm/cod-profit-calculator` updated 2026-12-08 already covers this job | 22 | Reject: direct duplicate of a maintained project |
| 3 | Shelf talker showing price per 100 g / 100 ml | Shopper / unit-price comparison | Same price-transparency sources, but they do not show demand for shopper-side comparison | Supermarket unit-price labels; calculator apps | 19 | Folded into `shelfprice` as price-per-unit output |
| 4 | Wholesale-to-retail margin planner | Small retailer / margin | Not verified | Spreadsheets; POS reports | 15 | Reject: a spreadsheet template, not a distinct product |
| 5 | Expiry-date rotation and near-expiry discount sheet | Grocery / waste | Not verified | Inventory/POS suites | 16 | Defer: needs store workflow evidence; POS overlap |
| 6 | Customer-facing price-increase notice generator | Shop / communication | Not verified | Generic notice templates | 13 | Reject: thin job, low repeat use |
| 7 | Arabic used-car pre-purchase inspection checklist + report | First-time car buyer / used cars | ElWatan 2026-11-10; ElWatan 2026-11-20; Banker 2026-12-11; Masrawy 2026-12-12 (see README) | Clickflame checklist; coche-seguro; asheroto checklist; OpenTeslaBuyer | **28** | **Built — `usedcarcheck`** |
| 8 | Odometer plausibility + maintenance-cost estimator | Used-car buyer / running cost | Odometer-fraud case (ElWatan 2026-11-20) | Used-car valuation sites; mechanic quotes | 18 | Partly folded into `usedcarcheck` (mileage hint); standalone rejected: cost data not verifiable here |
| 9 | Ride-hailing fare receipt checker | Ride-hailing passenger / fares | Not verified | In-app receipts and support flows | 12 | Reject: weak gap, platform/ToS friction |
| 10 | Traffic-fine instalment planner | Driver / fines | Not verified | Official payment services | 11 | Reject: legal/freshness risk, official overlap |
| 11 | Car-insurance renewal comparison checklist | Driver / insurance | Not verified | Broker comparison sites | 14 | Defer: prices change; comparison data cannot be maintained locally |
| 12 | Electricity-bill anomaly explainer and objection pack | Household / utilities | Already covered by today's `meterproof` (glm) with cited regulator categories | `meterproof`, distributor apps | 24 | Reject: duplicate of today's stronger-researched project |
| 13 | Water-leak cost calculator | Household / water | Not verified | Utility calculators | 12 | Reject: generic calculator, no specific workflow |
| 14 | Rent-increase notice and receipt generator | Tenant/landlord / rent | Today's `old-rent` (claude) covers the law and calculator | `old-rent`, MasrPocket | 20 | Reject: overlap with today's project; legal provenance unresolved there |
| 15 | Seasonal home-maintenance checklist | Homeowner / upkeep | Not verified | Generic checklist apps | 13 | Defer: no local specificity |
| 16 | School-supplies budget planner | Parent / seasonal budget | Not verified | Retail back-to-school lists; budget apps | 12 | Defer: seasonal, crowded (also deferred by glm) |
| 17 | Payslip deduction checker | Employee / payroll | Not verified; tax rules change | Payroll calculators | 15 | Defer: accuracy/maintenance risk |
| 18 | Freelance scope-and-payment contract generator | Freelancer / contracts | Not verified | Generic template sites | 16 | Defer: legal risk, crowded templates |
| 19 | Resignation / notice-period letter generator | Employee / HR | Not verified | Generic letter generators | 11 | Reject: low differentiation |
| 20 | Interview take-home timebox and rubric | Job seeker / interviews | Not verified | Generic timers | 8 | Reject: weak recurring pain |
| 21 | Local Arabic CV keyword checker (no upload) | Job seeker / CV screening | Not verified | Many ATS checkers; privacy angle exists but unproven | 17 | Defer: crowded; needs parser robustness |
| 22 | Gig-driver daily profit log | Gig driver / earnings | Not verified | `hassalty`, `shoppilot`, spreadsheets | 15 | Defer: possible overlap and weak evidence |
| 23 | Medicine-expiry cabinet tracker | Household / medicine safety | Not verified | Medicine reminder apps | 10 | No-go: health-adjacent; cannot give safety assurance |
| 24 | Home first-aid inventory checklist | Household / safety | Not verified | Red Cross/printable lists | 10 | No-go: health/safety-adjacent |
| 25 | Heatwave hydration plan for outdoor workers | Worker / heat safety | Not verified against official guidance | Occupational-safety guidance | 8 | No-go: safety-critical without authoritative source |
| 26 | Food-allergy card generator | Allergy sufferer / communication | Not verified | Medical alert cards | 9 | No-go: medical certainty/translation risk |
| 27 | Arabic reading-fluency tracker for children | Parent/teacher / education | Not verified | Learning apps; paper logs | 14 | Defer: needs curriculum/content expertise |
| 28 | Exam study-schedule builder | Student / planning | Not verified | Many study planners | 12 | Reject: crowded |
| 29 | School photo/form day checklist | Parent / school admin | Not verified | School apps and paper notes | 7 | Reject: too thin |
| 30 | Kids screen-time family agreement | Parent / digital habits | Not verified | Generic agreement templates | 8 | Reject: template-only |
| 31 | Government-service document checklist by procedure | Citizen / admin | Not verified; procedures change | Official portals; `bankstep`, `networktrail` | 18 | Defer: freshness/maintenance burden; official overlap |
| 32 | Apartment handover inspection with photo notes | Tenant/landlord / deposits | Today's `handover` (glm) already built | `handover`, static templates | 21 | Reject: duplicate of today's project |
| 33 | Wedding-budget planner | Couple / events | Not verified | Generic budget apps and planners | 11 | Reject: crowded, low differentiation |
| 34 | Small-business licence renewal tracker | Small business / compliance | Not verified | Official reminders; generic calendars | 15 | Defer: data freshness, official overlap |
| 35 | Digital-account inventory for emergencies | Household / estate planning | Not verified | Password managers; emergency kits | 9 | No-go: high privacy/security risk |

## Shortlist: dimension scores

| Candidate | Problem evidence | Prior art | Distinct value | Working product | Engineering | Experience | Verification | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `shelfprice` | 4 | 4 | 3 | 5 | 4 | 4 | 3 | **27** |
| `usedcarcheck` | 4 | 4 | 4 | 5 | 4 | 4 | 3 | **28** |
| COD profit calculator | 3 | 2 | 1 | — | — | — | — | 22 (screened out) |
| Electricity objection pack | 4 | 3 | 2 | — | — | — | — | 24 (already covered) |
| Handover report | 3 | 2 | 2 | — | — | — | — | 21 (already covered) |

Verification is 3 at scoring time because the browser/deployment pass was not yet complete. Scores must be revised after the checks recorded in the competition card.

## Why these two were selected

- **`shelfprice`** fills a concrete, dated, EGP-specific job (clear shelf pricing) with a complete local workflow: entry, bulk paste, unit-price maths, A4 pagination, print, and a shareable price list. Existing alternatives are design tools, label software, or developer utilities — none is an Arabic RTL A4 price-card tool with unit-price calculation. The main weakness: no shop owner was interviewed, and the legal reading comes from press reports, not the Official Gazette.
- **`usedcarcheck`** turns a recurring, high-cost decision into a structured 55-point workflow with critical-item logic, honest coverage reporting, mileage plausibility, and a printable buyer report. Existing checklists are English/static or Spanish/interactive; no Arabic Egypt-specific buyer workflow with a report was found. The main weakness: it is not a technical inspection, cannot read OBD, and the legal references are press-derived.

Both were checked against same-day cards (`claude`, `glm`) and the existing project list. `meterproof`, `handover`, `old-rent`, `hassalty`, `shoppilot`, and the COD calculator were avoided as duplicates or near-duplicates. No shared gallery/build file was edited.

## What we learned

- Press reports are enough to establish that a problem is being publicly enforced/discussed, but not enough to claim prevalence. Both projects say so explicitly.
- The strongest differentiator in this batch was **workflow completion**, not novelty: turning a checklist or price list into a usable printed artifact.
- Generic template/calculator ideas are extremely crowded. A local-first Arabic interface alone is not a sufficient moat; the job must have a specific Egyptian artifact (A4 label, inspection report, EGP unit price).
- Health, safety, legal-certainty, and credential-inventory ideas should stay no-go without authoritative sources and a review path.

## Reviewer and next checkpoint

- Intended reviewer: none configured for this run. All scores are provisional self-assessment; do not name an uncontested winner.
- Next maintenance/user-validation checkpoint: ask 3–5 small-shop owners to print one real sheet, and 3–5 recent used-car buyers to complete the checklist on a car they actually inspected. Record task completion and the first point of confusion; do not treat the sample as representative.
