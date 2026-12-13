# Round 2 idea ledger — 2026-12-13 — `big-pickle`

A second, independent round on the same day. This file is separate from the first-round `IDEAS.md` so the original candidates and decisions stay intact.

## Screening method

- 34 candidates were written down before reading today's other cards again. They were grouped by user group, then filtered for duplication with the 52 shipped projects, evidence quality, and whether a local-first browser tool actually helps.
- Scores use the repository rubric (7 dimensions, 0–5). Only shortlisted ideas get evidence and alternatives below. Deferred/rejected ideas are not scored as if they were ready.
- No idea below is a proven need. Press coverage shows a topic is live; it is not prevalence data.

## Candidates

| # | User / area | Idea | Decision |
|---:|---|---|---|
| 1 | Small restaurant / home kitchen | Recipe and dish costing with yield, portion cost, target food-cost %, suggested price and printable cost sheet | **Selected** |
| 2 | KG–grade 1 teachers/parents | Arabic tracing worksheet generator from custom word lists, SVG dashed outlines, A4 | Deferred: real utility, but demand evidence is weaker than #1 |
| 3 | Carpentry workshops | 2D cutting-list optimiser for plywood/MDF sheets with wastage and cost | Rejected: [CutList Optimizer](https://www.cutlistoptimizer.com/) and [MaxCut](https://www.maxcutsoftware.com/) already do this, including costings |
| 4 | Private tutors | Student, session and monthly fee ledger with printable statements | Rejected: crowded Egyptian centre-management market; no direct audit possible here |
| 5 | Households | Appliance running-cost estimator from bill tariff and wattage | Deferred: adjacent to `meterproof`; tariff accuracy risk |
| 6 | Households | Water-heater gas-vs-electric running cost | Deferred: seasonal and source-thin |
| 7 | Moving households | Room-by-room inventory and printable box labels | Rejected: generic checklists already numerous; low differentiation |
| 8 | Pharmacies | Batch/expiry log with alerts and printable shelf list | Rejected: inventory MVP adjacency, and medicines raise safety expectations |
| 9 | Private schools | Fee instalment planner with discounts and late fees | Deferred: calculator only; fee rules vary by school |
| 10 | Home food businesses | Catering order quote with cost per guest | Rejected: `quotekit` plus dish costing cover the useful parts |
| 11 | Small shops | Annual stock-count sheets with variance | Rejected: existing inventory MVP and `qafla` cover adjacent jobs |
| 12 | Tailors | Measurement cards, orders, deposits and balances | Rejected: structurally close to `fixdesk` work orders |
| 13 | Painters | Wall-area, paint-litres and quote estimator | Rejected: manufacturer calculators (Dulux/Jotun) already cover the maths |
| 14 | Tilers | Tile box and wastage estimator | Rejected: many existing calculators; low differentiation |
| 15 | Small builders | Concrete/cement quantity estimator | Rejected: existing calculators and safety expectations |
| 16 | Home bakers | Bread hydration and dough calculator | Rejected: many free calculators; little Arabic-specific gap |
| 17 | Ride-hailing drivers | Net pay per trip after commission, fuel and maintenance | Deferred: no reliable current commission source found today |
| 18 | Delivery drivers | Shift earnings after fuel and upkeep | Deferred: overlaps `shiftlog`, evidence gap |
| 19 | Car owners | Fuel log and consumption tracker | Rejected: crowded |
| 20 | Car owners | Service-interval reminder | Rejected: `usedcarcheck` adjacency and generic reminders |
| 21 | Students/parents | Exam revision timetable generator | Rejected: free templates and school planners already cover it |
| 22 | Job seekers | Arabic CV ATS check | Rejected: crowded, and advice quality is hard to verify |
| 23 | Job seekers | Interview question bank | Rejected: content product, not a workflow tool |
| 24 | Households | Warranty and renewal date tracker | Rejected: many reminder apps; personal-data surface |
| 25 | Households | Utility-dispute evidence log | Rejected: `meterproof` and `networktrail` cover the pattern |
| 26 | Households | Group gift registry | Rejected: no evidence and social coordination burden |
| 27 | Households | Home solar sizing | Rejected: accuracy and safety risk without site data |
| 28 | Households | Generator fuel cost per hour | Deferred: niche; sources thin |
| 29 | Families | Laundry-care symbol decoder | Rejected: low value; static guides exist |
| 30 | Patients | Medicine reminder schedule | Rejected: health-adjacent and crowded |
| 31 | Clinics | Appointment book | Rejected: patient data and health-privacy surface |
| 32 | Nurseries | Daily child report to parents | Rejected: sensitive child data; demand unverified |
| 33 | Landlords | Rent receipt book | Rejected: `iou-receipt` already covers receipts |
| 34 | Restaurant owners | Menu engineering (popularity × margin) | Rejected as separate product: depends on sales data and fits better as a later extension of #1 |

## Shortlist evidence

### 1. Dish costing (selected)

**Problem.** Small restaurants and home-food sellers price dishes while ingredient prices move. Egyptian annual urban inflation was reported at **14.3% in November 2026**, with food and vegetable increases called out ([Masrawy/Reuters, 2026-12-09](https://www.msn.com/ar-sa/money/news/%D8%A7%D9%84%D8%AA%D8%B6%D8%AE%D9%85-%D8%A7%D9%84%D8%B3%D9%86%D9%88%D9%8A-%D9%81%D9%8A-%D9%85%D8%AF%D9%86-%D9%85%D8%B5%D8%B1-%D9%8A%D8%AA%D8%B3%D8%A7%D8%B1%D8%B9-%D8%A5%D9%84%D9%89-143-%D8%AE%D9%84%D8%A7%D9%84-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1/ar-AA2jfSY7)); [Banker, 2026-12-10](https://www.banker.news/165578)). A widely shared **EGP 66,000 dinner bill** for four people (December 2026) kept restaurant pricing in public debate ([Al Khaleej, 2026-12-07](https://www.alkhaleej.ae/2026-12-07/%D9%85%D9%86%D9%88%D8%B9%D8%A7%D8%AA/%D9%85%D8%AD%D8%B7%D8%A7%D8%AA/%D9%81%D8%A7%D8%AA%D9%88%D8%B1%D8%A9-%D8%B9%D8%B4%D8%A7%D8%A1-%D8%A866-%D8%A3%D9%84%D9%81-%D8%AC%D9%86%D9%8A%D9%87-%D8%AA%D8%B9%D9%8A%D8%AF-%D8%A7%D9%84%D8%AC%D8%AF%D9%84-%D9%83%D9%8A%D9%81-%D8%AA%D8%BA%D9%8A%D8%B1%D8%AA-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%8A-%D9%85%D8%B5%D8%B1)). Daily ingredient price maps are published (e.g., [Masrawy, 2026-12-13](https://www.masrawy.com/news/news_economy/details/2026/12/13/3093313/)). These support cost pressure; they do **not** measure how many owners lack a costing method.

**Gap.** The owner needs to connect purchase prices (with trim/yield loss) to a portion cost and a defensible menu price. A notebook or a spreadsheet can do it, but formulas break, yield is forgotten, and there is no quick printable explanation for a partner or worker.

**Alternatives checked (2026-12-13).**
- [Recipe Cost Calculator](https://www.recipecostcalculator.net/): mature paid SaaS since 2012; invoicing, inventory, nutrition labels, production planning. Far broader, English-first, account-based.
- [MarketMan](https://www.marketman.com/): restaurant inventory and purchasing platform, sales-led demo.
- [Apicbase](https://www.apicbase.com/): enterprise food data and kitchen management.
- [gmoraitis/Recipe-Cost-Calculator](https://github.com/gmoraitis/Recipe-Cost-Calculator): small open-source calculator (prices and grams, total cost). No yield, portions, margins, persistence or print sheet. Last push 2025-08.
- [roseloomziu/Recipe-Cost-Calculator](https://github.com/roseloomziu/Recipe-Cost-Calculator): another small calculator, no documentation found.

**Difference.** Arabic RTL, EGP, local-first, no account or upload; purchase unit + yield + portion + target food-cost % in one flow, with a printable cost sheet. Scope is deliberately narrower than the SaaS products: no purchasing, stock or invoices.

### 2. Arabic tracing worksheets (deferred)

A parent/teacher types weekly words and gets A4 tracing lines. Evidence is mostly practitioner content (e.g., a 2026-10-27 parenting article on writing stages), not measured demand. Deferred so this round can ship one deeper workflow rather than two shallow ones.

### 3. Cutting-list optimiser (rejected)

The existence of free browser tools with costing and print output erases most differentiation. Building a weaker clone would fail the differentiation gate.

## What this round learned

- The portfolio already covers household bills, receipts, complaints, shop closeout, labels and inventory. The clearest remaining small-business gap is **menu economics for very small food businesses**, not another tracker.
- "Arabic + local-first" alone is not enough. The product must add a calculation or artifact the free alternative lacks: here, yield-aware portion cost and a printable cost sheet.
- Two adjacent reliability bugs were also verified in existing projects (`bugpack` redaction, `fixdesk` CSV export) and fixed this round as maintenance, not counted as new-product demand evidence.

## Next checkpoints

- Dish costing: ask 3–5 small restaurant/home-kitchen owners to cost one real dish from a purchase invoice; record whether the suggested price is trusted, and where the yield input confuses them.
- Tracing worksheets: only pursue after a teacher/parent task test shows a repeated need for custom word lists.
- Re-run the two fixed projects' full suites and a live browser check after every change.
