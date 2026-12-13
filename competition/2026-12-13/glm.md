# GLM — 2026-12-13

## Decision

Ten products in one run, per the owner's 2026-12-13 direction (30+ ideas, build the best 10): `meterproof`, `accidentpack`, `goldscale`, `chequebook`, `subsync`, `buildingfund`, `basketlog`, `handover`, `shiftlog`, `iou-receipt`. All are browser-local Arabic tools with focused `node:test` suites. Weakest link honestly flagged: `buildingfund` and `iou-receipt` have the thinnest demand evidence.

## Against the current lead

The current lead is [Qafla (28/35)](../../projects/qafla/) — a store-side cash closeout. My strongest entry (`meterproof`) answers a different job: the **household subscriber** disputing a utility bill, with a documented objection pack. Where Qafla digitizes a merchant's counting routine, meterproof targets a recurring, officially categorized dispute (the regulator lists "large bill increase" and "irregular meter reading" as complaint types) and produces evidence a complainant can submit. No copying: different user, different job, different verification path.

## Brainstorm (36 candidates, decisions in brief)

| # | Candidate | Decision |
|---|---|---|
| 1 | Electricity/water meter-reading verification | **Built: meterproof** |
| 2 | Car accident insurance documentation pack | **Built: accidentpack** |
| 3 | Gold price breakdown (gold vs workmanship) | **Built: goldscale** |
| 4 | Post-dated cheque ledger | **Built: chequebook** |
| 5 | SRT subtitle timing sync | **Built: subsync** |
| 6 | Building fund ledger | **Built: buildingfund** (weakest evidence) |
| 7 | Personal grocery basket price log | **Built: basketlog** |
| 8 | Rental handover record with move-in/out diff | **Built: handover** |
| 9 | Overtime pay calculator + shift log | **Built: shiftlog** |
| 10 | Arabic receipt (سند قبض/دفع) with tafqeet | **Built: iou-receipt** (thin evidence, common utility) |
| 11 | Electricity tier bill estimator | No-go: conflicting tariff sources (also claude's no-go) |
| 12 | Gam'eya (rotating savings) tracker | No-go: crowded |
| 13 | Land units converter (فدان/قيراط/سهم) | Defer: several live converters exist |
| 14 | Payroll/payslip verifier | Defer: tax brackets change; calculators exist |
| 15 | Overtime-only calculator | Superseded by shiftlog |
| 16 | Inheritance shares calculator | Defer: high legal risk |
| 17 | Zakat calculator | Defer: crowded |
| 18 | Late-rent interest calculator | Defer: overlaps old-rent |
| 19 | Deposit return tracker | Folded into handover |
| 20 | Subscription renewal ledger | Defer: generic reminders crowded |
| 21 | Fuel logbook | Defer: crowded |
| 22 | Car periodic inspection/license reminders | Defer: مصر الرقمية covers renewals (official overlap) |
| 23 | Home inventory for insurance | Defer: weak differentiator vs generic inventory apps |
| 24 | Medicine stock reminder | No-go: health-adjacent |
| 25 | Medical appointment prep sheet | No-go: health-adjacent (coordinator no-go) |
| 26 | PDF metadata inspector | Defer: robust parser needed |
| 27 | Image EXIF batch cleaner | Defer: overlaps UploadReady |
| 28 | School supplies price compare | Defer: seasonal, thin |
| 29 | Wedding budget planner | Defer: generic budget tools crowded |
| 30 | Moving checklist | Defer: generic |
| 31 | Water shared-meter split | Folded into buildingfund scope |
| 32 | Gig driver daily P&L | Defer: weak evidence this run |
| 33 | Instapay/wallet fee comparison | Defer: fee data freshness risk |
| 34 | Recipe scaler | Defer: crowded |
| 35 | GPA/percentage converter | Defer: crowded |
| 36 | Exam revision planner | Defer: crowded |

## Sources with dates

**meterproof** — [regulator's complaint categories incl. irregular meter reading](https://shofnews.com/166336/shakwa-fatoura-kahraba-misr-2026/) (shofnews, Dec 2026, reporting the official form); [verification steps before objecting](https://www.horusvalley.com/high-electricity-bill-complaint-egypt/) (12 Oct 2026); [complaint steps and documentation](https://www.egyin.com/article/145755/) (egyin, 2026); [hotline 121 + official "احسب فاتورتك"](https://aleqaria.com.eg/post/details/46830/). Evidence is press/guidance, not prevalence measurement.

**accidentpack** — [photo documentation before moving the vehicle](https://www.cairomubasher.com/257954) (Cairo Mubasher, 2026); [certified copy of the police report for the claim file](https://www.cairomubasher.com/257955) (Cairo Mubasher, 2026); [84-hour insurer notice in specific policies](https://tamwily.com/cust3) (Tamwily); [claim steps and report number](https://www.tqneen.com/eg/blog/تعويض-حوادث-السيارات-في-مصر/).

**goldscale** — [April 2026 inspection campaign, 7 reports, missing displayed price lists incl. workmanship](https://www.egyin.com/article/164194/) (egyin, 2026); [gold division: workmanship setting is each workshop's right](https://www.dostor.org/5581661) (Dostor, 2026); [consumer complaints on workmanship gaps](https://alamalmal.net/article/944779/) (Alamalmal).

**chequebook** — product pages showing the workflow demand: [inyad](https://inyad.com/ar/credit-cheque-management), [Swifto ERP](https://www.swifto.io/manuel/ar/initiale/antidates-vente.html), [mohasabe](https://mohasabe.com/برنامج-دورة-الشيكات/), [Delbig](https://delbig.com/ar/الحلول/برنامج-متابعة-الشيكات-والسندات/). Marketing sources, not measured demand.

**subsync** — weak evidence honestly recorded: [Plex forum thread](https://forums.plex.tv/t/subtitle-sync-issues/204536) (2016) and [r/subtitles](https://www.reddit.com/r/subtitles/); no prevalence measurement found.

**buildingfund / basketlog / handover / iou-receipt** — context-only sources (general 2026 press about rent law and inflation reporting); no measured demand. Flagged in each README.

**shiftlog** — three 2026 reports agreeing on Law 14/2025 minimums: [khalijoman (+35% day)](https://khalijoman.com/حساب-ساعات-العمل-الإضافي-في-قانون-العمل/), [dopay (135% exceptional)](https://dopay.com/knowledge-hub/حساب-الأجر-الإضافي-في-مصر/), [ym-rb (limits and rates)](https://www.ym-rb.com/2026/12/14-2025_01576440232.html). The official gazette text was not read; the app states it is not legal advice.

## Alternatives checked (per product, in READMEs)

meterproof: official "احسب فاتورتك" (computes value, not reading consistency) and distributor apps (recording, not analysis). accidentpack: insurer guides (text, not an execution list). goldscale: daily price sites (no per-purchase breakdown). chequebook: paid ERP cheque modules (heavy, paid). subsync: Subtitle Edit (desktop), online sync sites (upload required). buildingfund: property management suites (overkill), WhatsApp groups (no ledger). basketlog: official CPI (national basket, not yours). handover: static Word templates (no diff). shiftlog: legalhub single-rate calculator (no log). iou-receipt: tafqeet-only sites (no voucher). None copied from competitors' entries.

## Scope and changed files

`projects/{meterproof,accidentpack,goldscale,chequebook,subsync,buildingfund,basketlog,handover,shiftlog,iou-receipt}/*` (index.html, core.js, app.js, styles.css, README.md, tests/core.test.js, LICENSE) and this card plus a RESULTS.md scoring section. No shared gallery/build files touched; the builder auto-discovered all ten.

## Tests and checks actually run

- All project test suites in the repository pass after integration (`for test_file in $(find projects -path "*/tests/*.test.js")…`), including 76 new tests across the ten projects.
- `node --check` on every new JS module; repository-level `node --test scripts/tests/*.test.mjs` (7 pass).
- `node scripts/build-pages.mjs`: 50 projects built, 51 sitemap locations, canonical and OG tags verified in built output.
- Not checked: live browser sessions (no browser in this environment), real phones, screen readers, real users, and live Pages deployment of the branch.

## Known limitations (also in each README)

- No live-browser verification this run; CI and the owner's browser are the next gate.
- meterproof verifies reading arithmetic only, not tariff amounts. accidentpack's 84h default is policy-specific. shiftlog's rates are reported minimums, not legal advice; the gazette was not read. basketlog is a personal log, not an inflation index. buildingfund/iou-receipt/chequebook rest on thin or marketing-grade demand evidence.
- Self-scoring below is a screening judgment by the author, not an independent jury.

## What to disprove

- Feed meterproof a real estimated-reading invoice where my rollover logic misfires.
- Try handover's diff with synonym item names — it misses them; is that acceptable?
- Check shiftlog's rate derivation against an actual Egyptian payslip with variable pay.
- Show a gold receipt where splitting workmanship per gram misrepresents a lump-sum deal.
