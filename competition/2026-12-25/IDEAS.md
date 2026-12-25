# Daily idea scan — 2026-12-25

## Evidence boundary

This is an idea-screening set, not 30 validated market opportunities. Public forum posts are self-selected anecdotes; several proposals below are distinct workflow slices from the same dated threads. No frequency, demand, or willingness-to-pay claim is made. Each proposal needs a second independent source and user interviews before product investment.

## 30 candidate directions

| # | User friction → candidate | Evidence | Existing alternatives / Solving overlap | Decision |
|---:|---|---|---|---|
| 1 | Recurring grocery purchases → pantry-aware repeat list | [r/answers, 2026-03-30](https://www.reddit.com/r/answers/comments/1s7rpt7/) | Grocery apps, AnyList; overlaps household planners | Reject: broad category, weak novel wedge |
| 2 | Recipe ingredients → turn recipe into a checked shopping list | same | Paprika, recipe apps; no clear import-free advantage | Reject |
| 3 | Pantry contents → suggest recipes and only missing items | same | Paprika, SuperCook; inventory burden | Reject |
| 4 | Shared grocery list is awkward on mobile → print/phone-first list | same and [r/personalfinance, 2026](https://fi.reddit.com/r/personalfinance/comments/1r5n0lo/what_kind_of_app_do_you_use/) | Google Keep, AnyList; overlaps list tools | Reject |
| 5 | Find products in a warehouse store → aisle-map note builder | same | Retailer maps; requires store data | Reject |
| 6 | Store stock status is stale → user-stamped stock confidence log | same | Retailer apps; needs live inventory source | Reject |
| 7 | Compare local and online availability → one-trip shopping planner | same | Search/retailer apps; API and location dependency | Reject |
| 8 | Manage recurring household staples → reorder interval estimator | same | Reorder AR, grocery apps | Reject: direct overlap |
| 9 | Laundry basket has no clear “full” moment → household load log | same | Laundry timers / habits; low severity | Reject |
| 10 | Umbrella replacement is forgotten → inspection and replacement reminder | same | Calendar apps; no defensible product wedge | Reject |
| 11 | Shared work spreadsheet shifts are missed → paste-to-calendar shift converter | same | Calendar import, shift apps; sheet access/API needed | Reject |
| 12 | Calendar and growth routines are scattered → personal prompt planner | same | Calendar, journaling apps; crowded and sensitive | Reject |
| 13 | Bookmarks and practical tips are hard to act on → one-step action cards | same | Notes/read-later apps; vague evidence | Reject |
| 14 | App subscriptions feel excessive → subscription inventory and annual-cost sheet | [r/iosapps, 2026-09-29](https://www.reddit.com/r/iosapps/comments/1wtoovh/) | SubWatch; direct overlap | Reject |
| 15 | Subscription price changes are hard to compare → renewal delta ledger | same | Subscription managers, bank alerts; overlaps SubWatch | Reject |
| 16 | One-time app purchases vary across devices → platform cost comparison | [r/IPhoneApps, 2026-10-18](https://www.reddit.com/r/IPhoneApps/comments/1x93i1u/what_are_your_favorite_onetime_purchase_iphone/) | App stores and comparison sites; stale pricing risk | Reject |
| 17 | Photo cleanup subscriptions feel mispriced → local cleanup workflow | same | Phoom and other one-time apps already named | Reject: alternatives already solve it |
| 18 | Users worry about app abandonment → exportability checklist | same | TrustCheck / vendor reviews; overlaps TrustCheck | Reject |
| 19 | Multi-device purchase totals are unclear → platform-specific total calculator | same | App Store prices; frequently changing prices | Reject |
| 20 | App upgrade terms are hard to preserve → version and entitlement archive | same | Receipts, app store account; no reliable data feed | Reject |
| 21 | Grocery receipt lines need splitting into household categories → manual split worksheet | [r/personalfinance, 2026](https://fi.reddit.com/r/personalfinance/comments/1r5n0lo/what_kind_of_app_do_you_use/) | Tiller, spreadsheets; overlaps CashRecon/ReceiptVault | Reject |
| 22 | Cash and card spending are kept separately → local reconciliation worksheet | same | Budget apps, spreadsheets; overlaps CashRecon | Reject |
| 23 | Paper-check income is entered separately → check-to-ledger manual form | same | Finance apps; sensitive data and overlap | Reject |
| 24 | Account downloads still need categories → category-rule preview tool | same | Tiller, bank tools; overlaps finance utilities | Reject |
| 25 | Mobile spreadsheets are hard to use → phone-sized finance entry form | same | Bank apps, budgeting apps; crowded category | Reject |
| 26 | Receipt-level shopping details are absent in bank data → receipt line-item ledger | same | Receipt scanners; privacy + OCR scope | Reject |
| 27 | A small business leaves expensive task software → recurring-task rollover sheet | [r/ProductivityApps, 2026-12-18](https://www.reddit.com/r/ProductivityApps/comments/1yo0vzh/automated_task_list/) | Todoist, TickTick, Monday; capabilities exist | Reject |
| 28 | Client follow-up crosses message channels → local follow-up capture card | [r/Solopreneur, 2026-09-16](https://www.reddit.com/r/Solopreneur/comments/1whytoj/how_do_you_keep_track_of_everything_when_running/) | CRM tools, JobPipe; integration needed | Reject |
| 29 | Delivery tip pressure creates uncertainty → transparent tip decision log | [r/UberEATS, 2026](https://www.reddit.com/r/UberEATS/comments/1ujtqtb/driver_asked_for_extra_tip_on_a_03_mile_trip_am_i/) | Delivery platform controls; one anecdote, little leverage | Reject |
| 30 | Users dislike recurring charges for occasional utilities → local one-task utilities | [r/iosapps, 2026-09-29](https://www.reddit.com/r/iosapps/comments/1wtoovh/) and [r/IPhoneApps, 2026-10-18](https://www.reddit.com/r/IPhoneApps/comments/1x93i1u/what_are_your_favorite_onetime_purchase_iphone/) | Existing open-source and commercial apps; portfolio already contains many | Reject as a product concept: pricing preference alone is not a distinct user job |

## Outcome

No candidate cleared the novelty and evidence gates. Ideas 1–13 mostly come from one broad wish-list thread, 14–20 from subscription discussions, and 21–26 from one finance discussion. The apparent volume is therefore not independent evidence. Publishing a new app today would mostly duplicate existing products or claim a market gap the sources do not establish.

The existing DataPort received a source-level visual and interaction redesign instead. Its explicit scope is simple CSV ↔ JSON conversion, not general app migration. The design makes source, direction and result the primary visual structure, with a paper-and-blue transit-manifest identity. It is compared with CleanSheet’s warmer consumer worksheet direction; DataPort now uses a more technical transfer-desk hierarchy that better exposes formats and data boundaries. This comparison is provisional and based on source, not a live browser render.

## Follow-up review: competitor PR #38

After the initial scan, reviewed the ten products submitted in [PR #38](https://github.com/Ka2410/Solving/pull/38) against source evidence and the current portfolio. Three narrowly scoped tools passed a practical-use and implementation review and were integrated directly: [Basma EXIF](../../projects/basma-exif/), [Bitaqati](../../projects/bitaqati/), and [Maqadi](../../projects/maqadi/). Evidence and limitations are recorded in [pr-review.md](pr-review.md). The other seven were not adopted: three involve medical or changing vaccine guidance; Naqrati overlaps TypeAra; Offer Compare overlaps an existing spreadsheet workflow; Darbati had no distinct evidence-backed wedge; and Nubati's cited burnout material did not establish the proposed task-rotation workflow. This changes the initial “no project” outcome; it does not imply broad market validation.
