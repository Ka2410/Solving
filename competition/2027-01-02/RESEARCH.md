# Research shortlist — 2027-01-02

Evidence scan of public issue reports, accessed 2027-01-02. Each title below is a proposed response to a report, not proof of market demand. Reports can be implementation-specific and may already be fixed. Dates are report creation dates.

## Triage

Selected **Calendar exception review** for a local, read-only structural comparison. It has a concrete before/after workflow and can be tested without account access. Feasibility 4/5, distinction 3/5, evidence 3/5. Scores are provisional judgments. Existing alternatives overlap substantially.

**Reserve** Recipe duplicate-tag preflight and ambiguous transaction date confirmation. The former needs a documented import format and more differentiation. The latter overlaps with date-entry-preview in Solving. Other entries need individual competitor, scope and safety checks before implementation. Server-specific ideas need upstream fixes or integrations.

## Selected alternative review

- [Fossify Calendar report](https://github.com/FossifyOrg/Calendar/issues/783) describes all-day timezone export problems. The selected [recurrence report](https://github.com/FossifyOrg/Calendar/issues/1496) describes lost changed and deleted occurrences on calendar moves. Neither establishes general demand.
- [RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545) defines UID, RECURRENCE-ID and EXDATE. [ical-expander](https://github.com/mifi/ical-expander) handles expansion in code. [Calendar Migration Diff](https://tools.jforf.pro/en/tools/calendar-migration-diff/) already compares calendars. [Google Calendar import](https://support.google.com/calendar/answer/37118?hl=en) imports files but documents limitations. The proposed Arabic interface emphasizes a local structural inventory of exception properties, with no account connection. It does not expand recurrences or establish equivalent instants.
- Nearby Solving tools [alarm-count-review](../../projects/alarm-count-review/) and [attendee-role-review](../../projects/attendee-role-review/) inspect different event properties. Risk includes false differences from equivalent formatting or time zones. The UI calls these structural differences and keeps original files unchanged.

## Candidate ledger

| # | Proposed idea | Direct report | Created | Disposition |
|---:|---|---|---|---|
| 1 | Legacy spreadsheet attachment preflight | [Issue](https://github.com/paperless-ngx/paperless-ngx/issues/15258) | 2027-01-02 | Backlog · needs validation |
| 2 | Photo timeline loading diagnostics | [Issue](https://github.com/immich-app/immich/issues/34683) | 2027-01-02 | Backlog · needs validation |
| 3 | Place-name ambiguity review | [Issue](https://github.com/immich-app/immich/issues/34682) | 2027-01-02 | Backlog · needs validation |
| 4 | Cloud-video retry tracker | [Issue](https://github.com/immich-app/immich/issues/34678) | 2027-01-01 | Backlog · needs validation |
| 5 | OCR model memory planning | [Issue](https://github.com/immich-app/immich/issues/32375) | 2026-10-12 | Backlog · needs validation |
| 6 | Database parameter compatibility checklist | [Issue](https://github.com/immich-app/immich/issues/34679) | 2027-01-01 | Backlog · needs validation |
| 7 | HDR thumbnail exposure review | [Issue](https://github.com/immich-app/immich/issues/34556) | 2026-12-26 | Backlog · needs validation |
| 8 | Image preview format compatibility list | [Issue](https://github.com/immich-app/immich/issues/34566) | 2026-12-27 | Backlog · needs validation |
| 9 | Complete duplicate-file path review | [Issue](https://github.com/immich-app/immich/issues/30925) | 2026-08-22 | Backlog · needs validation |
| 10 | Partial OCR search coverage review | [Issue](https://github.com/immich-app/immich/issues/34673) | 2027-01-01 | Backlog · needs validation |
| 11 | Local versus public endpoint checklist | [Issue](https://github.com/immich-app/immich/issues/34671) | 2027-01-01 | Backlog · needs validation |
| 12 | Mobile share-import handoff review | [Issue](https://github.com/immich-app/immich/issues/34646) | 2026-12-30 | Backlog · needs validation |
| 13 | Accessible signed-balance indicators | [Issue](https://github.com/actualbudget/actual/issues/10313) | 2027-01-01 | Backlog · needs validation |
| 14 | Budget automation rule preview | [Issue](https://github.com/actualbudget/actual/issues/7692) | 2026-05-03 | Backlog · needs validation |
| 15 | Screen-reader budget navigation review | [Issue](https://github.com/actualbudget/actual/issues/10049) | 2026-12-20 | Backlog · needs validation |
| 16 | Mobile budget layout feedback map | [Issue](https://github.com/actualbudget/actual/issues/9763) | 2026-12-01 | Backlog · needs validation |
| 17 | Balance forecast from scheduled entries | [Issue](https://github.com/actualbudget/actual/issues/7669) | 2026-04-30 | Backlog · needs validation |
| 18 | Ambiguous transaction date confirmation | [Issue](https://github.com/actualbudget/actual/issues/10286) | 2026-12-31 | Reserve |
| 19 | API session expiry warning | [Issue](https://github.com/actualbudget/actual/issues/10062) | 2026-12-21 | Backlog · needs validation |
| 20 | Multi-currency budget ledger review | [Issue](https://github.com/actualbudget/actual/issues/9876) | 2026-12-06 | Backlog · needs validation |
| 21 | Bank connection token renewal reminders | [Issue](https://github.com/actualbudget/actual/issues/10272) | 2026-12-31 | Backlog · needs validation |
| 22 | Negative budget chart validation | [Issue](https://github.com/actualbudget/actual/issues/10260) | 2026-12-30 | Backlog · needs validation |
| 23 | Calculator paste normalization | [Issue](https://github.com/actualbudget/actual/issues/10212) | 2026-12-29 | Backlog · needs validation |
| 24 | Solar inverter voltage reading checklist | [Issue](https://github.com/home-assistant/core/issues/192927) | 2026-11-16 | Backlog · needs validation |
| 25 | Device connection readiness checklist | [Issue](https://github.com/home-assistant/core/issues/201055) | 2027-01-02 | Backlog · needs validation |
| 26 | Light effect name cleanup | [Issue](https://github.com/home-assistant/core/issues/201051) | 2027-01-02 | Backlog · needs validation |
| 27 | Electricity tariff code mapping | [Issue](https://github.com/home-assistant/core/issues/200947) | 2027-01-01 | Backlog · needs validation |
| 28 | Stationary proximity state review | [Issue](https://github.com/home-assistant/core/issues/183066) | 2026-09-24 | Backlog · needs validation |
| 29 | Optional sensor setup checklist | [Issue](https://github.com/home-assistant/core/issues/201046) | 2027-01-02 | Backlog · needs validation |
| 30 | Multi-block answer completeness check | [Issue](https://github.com/home-assistant/core/issues/200912) | 2027-01-01 | Backlog · needs validation |
| 31 | Reminder notification delivery checklist | [Issue](https://github.com/home-assistant/core/issues/201056) | 2027-01-02 | Backlog · needs validation |
| 32 | Login response change diagnostics | [Issue](https://github.com/home-assistant/core/issues/184184) | 2026-10-04 | Backlog · needs validation |
| 33 | Parental-control integration readiness | [Issue](https://github.com/home-assistant/core/issues/200990) | 2027-01-01 | Backlog · needs validation |
| 34 | Shutter action capability comparison | [Issue](https://github.com/home-assistant/core/issues/197173) | 2026-12-07 | Backlog · needs validation |
| 35 | Indoor sensor outlier review | [Issue](https://github.com/home-assistant/core/issues/198291) | 2026-12-14 | Backlog · needs validation |
| 36 | Parental restriction feedback preview | [Issue](https://github.com/jellyfin/jellyfin/issues/17740) | 2026-08-30 | Backlog · needs validation |
| 37 | Interrupted recording timeline review | [Issue](https://github.com/jellyfin/jellyfin/issues/18733) | 2026-11-21 | Backlog · needs validation |
| 38 | Shared tuner usage timeline | [Issue](https://github.com/jellyfin/jellyfin/issues/18518) | 2026-10-24 | Backlog · needs validation |
| 39 | Login screen branding preview | [Issue](https://github.com/jellyfin/jellyfin/issues/19104) | 2027-01-02 | Backlog · needs validation |
| 40 | Playback session disconnect checklist | [Issue](https://github.com/jellyfin/jellyfin/issues/18035) | 2026-09-13 | Backlog · needs validation |
| 41 | Built-in plugin disable inventory | [Issue](https://github.com/jellyfin/jellyfin/issues/19103) | 2027-01-01 | Backlog · needs validation |
| 42 | Grouped media visibility checklist | [Issue](https://github.com/jellyfin/jellyfin/issues/19102) | 2027-01-01 | Backlog · needs validation |
| 43 | Subtitle selection race timeline | [Issue](https://github.com/jellyfin/jellyfin/issues/19088) | 2026-12-31 | Backlog · needs validation |
| 44 | Subtitle retry backoff planner | [Issue](https://github.com/jellyfin/jellyfin/issues/18699) | 2026-11-16 | Backlog · needs validation |
| 45 | Restart-safe interval schedule preview | [Issue](https://github.com/jellyfin/jellyfin/issues/18935) | 2026-12-13 | Backlog · needs validation |
| 46 | Multipart film extras inventory | [Issue](https://github.com/jellyfin/jellyfin/issues/19091) | 2027-01-01 | Backlog · needs validation |
| 47 | Daylight-saving calendar import review | [Issue](https://github.com/FossifyOrg/Calendar/issues/1499) | 2026-12-26 | Backlog · needs validation |
| 48 | Calendar attendee role comparison | [Issue](https://github.com/FossifyOrg/Calendar/issues/1498) | 2026-12-26 | Backlog · needs validation |
| 49 | Calendar reminder count comparison | [Issue](https://github.com/FossifyOrg/Calendar/issues/1497) | 2026-12-26 | Backlog · needs validation |
| 50 | Recurring calendar exception inventory diff | [Issue](https://github.com/FossifyOrg/Calendar/issues/1496) | 2026-12-26 | Selected |
| 51 | Recurring deletion boundary preview | [Issue](https://github.com/FossifyOrg/Calendar/issues/1495) | 2026-12-26 | Backlog · needs validation |
| 52 | Calendar destination selection review | [Issue](https://github.com/FossifyOrg/Calendar/issues/1494) | 2026-12-26 | Backlog · needs validation |
| 53 | Calendar recurrence rule preservation check | [Issue](https://github.com/FossifyOrg/Calendar/issues/1493) | 2026-12-26 | Backlog · needs validation |
| 54 | Permission-independent save checklist | [Issue](https://github.com/FossifyOrg/Calendar/issues/1492) | 2026-12-26 | Backlog · needs validation |
| 55 | Unsaved event recovery checklist | [Issue](https://github.com/FossifyOrg/Calendar/issues/1491) | 2026-12-26 | Backlog · needs validation |
| 56 | Read-only calendar permission review | [Issue](https://github.com/FossifyOrg/Calendar/issues/1431) | 2026-11-18 | Backlog · needs validation |
| 57 | Calendar widget freshness display | [Issue](https://github.com/FossifyOrg/Calendar/issues/164) | 2024-02-27 | Backlog · needs validation |
| 58 | Calendar description formatting preview | [Issue](https://github.com/FossifyOrg/Calendar/issues/12) | 2023-12-22 | Backlog · needs validation |
| 59 | Recipe tool import inventory | [Issue](https://github.com/mealie-recipes/mealie/issues/9718) | 2027-01-01 | Backlog · needs validation |
| 60 | Recipe target-unit conversion preview | [Issue](https://github.com/mealie-recipes/mealie/issues/9356) | 2026-12-04 | Backlog · needs validation |
| 61 | Recipe duplicate-tag preflight | [Issue](https://github.com/mealie-recipes/mealie/issues/9711) | 2027-01-01 | Reserve |
| 62 | Recipe quantity round-trip comparison | [Issue](https://github.com/mealie-recipes/mealie/issues/9675) | 2026-12-30 | Backlog · needs validation |
| 63 | Parenthesized recipe URL extraction | [Issue](https://github.com/mealie-recipes/mealie/issues/9700) | 2027-01-01 | Backlog · needs validation |
| 64 | API token storage review checklist | [Issue](https://github.com/mealie-recipes/mealie/issues/9207) | 2026-11-19 | Backlog · needs validation |
| 65 | Shopping list duplicate-action review | [Issue](https://github.com/mealie-recipes/mealie/issues/9691) | 2026-12-31 | Backlog · needs validation |
| 66 | Cooking upload draft recovery | [Issue](https://github.com/mealie-recipes/mealie/issues/4770) | 2024-12-23 | Backlog · needs validation |
| 67 | Carousel recipe image inventory | [Issue](https://github.com/mealie-recipes/mealie/issues/9645) | 2026-12-28 | Backlog · needs validation |
| 68 | Recipe PDF locale preview | [Issue](https://github.com/mealie-recipes/mealie/issues/9555) | 2026-12-21 | Backlog · needs validation |
| 69 | Recipe category update preflight | [Issue](https://github.com/mealie-recipes/mealie/issues/8589) | 2026-09-28 | Backlog · needs validation |
| 70 | Structured receipt import preview | [Issue](https://github.com/spliit-app/spliit/issues/667) | 2026-10-07 | Backlog · needs validation |
| 71 | Locale preference validation | [Issue](https://github.com/spliit-app/spliit/issues/748) | 2026-12-30 | Backlog · needs validation |
| 72 | Expense email delivery checklist | [Issue](https://github.com/spliit-app/spliit/issues/747) | 2026-12-29 | Backlog · needs validation |
| 73 | Archived expense group lock preview | [Issue](https://github.com/spliit-app/spliit/issues/746) | 2026-12-29 | Backlog · needs validation |
| 74 | Cross-client settlement comparison | [Issue](https://github.com/spliit-app/spliit/issues/741) | 2026-12-26 | Backlog · needs validation |
| 75 | Currency availability review | [Issue](https://github.com/spliit-app/spliit/issues/727) | 2026-12-13 | Backlog · needs validation |
| 76 | Local expense encryption checklist | [Issue](https://github.com/spliit-app/spliit/issues/34) | 2024-01-09 | Backlog · needs validation |
| 77 | Recent expense category picker | [Issue](https://github.com/spliit-app/spliit/issues/99) | 2024-02-20 | Backlog · needs validation |
| 78 | Exchange-rate recalculation preview | [Issue](https://github.com/spliit-app/spliit/issues/482) | 2025-12-19 | Backlog · needs validation |

## Limits

This is a title-level discovery pass except for the selected issue and its cited alternatives. Backlog entries have not passed full competitor or demand validation. No claim of 60 validated products is made.

The commercial comparison page was indexed in search but its direct request failed during the local link check. Its feature description was not independently exercised.
