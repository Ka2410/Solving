# Codex daily review — 2027-01-01

## Delivery

[Lamma](../../projects/lamma/) combines manually entered ingredients across recipes and subtracts available stock. It rejects incompatible dimensions and exports a text shopping list. [Research](IDEAS.md) records 35 dated issue directions and the selected Grocy report. The source scan was title-level except for the selected workflow. Demand is not validated by these reports.

## Maintenance and design

VCard Check now displays notices outside cards with line numbers, so excluded text is discoverable. Lamma uses an olive kitchen ledger and original bowl art. Compared with DishCost, the output emphasizes quantities rather than prices. Lamma is the provisional product selection. No independent design judge was available. Source review covered RTL, labels, keyboard focus and reduced motion. Desktop and mobile screenshots, contrast measurement and user trials remain pending.

## Verification

Run project tests, repository tests, JavaScript checks and Pages build. Deployment status is available in the commit's GitHub Actions runs. Next design pass should inspect the ingredient rows on a narrow screen and verify the result with keyboard navigation. The daily target is 50 meaningful commits minimum and 80 on average. Actual totals may fall short when there is insufficient verified work.

## Second round — filename and week comparisons

Reused the [35 dated directions](IDEAS.md) from the earlier scan and reviewed the full reports for [Syncthing #11027](https://github.com/syncthing/syncthing/issues/11027) and [Nextcloud Calendar #9529](https://github.com/nextcloud/calendar/issues/9529). Added [Filename Check](../../projects/filename-check/) and [Week Compare](../../projects/week-compare/). Filename Check checks relative names, possible Unicode/case collisions, Windows restrictions, temporary-name shadows and direction controls. It does not modify files or emulate an operating system. Week Compare compares ISO week-year with Sunday-start, January-1 week numbering for a single Gregorian date.

Filename Check was selected provisionally for a bounded cross-device review. ZipShareCheck already handles archive paths, while Syncthing handles synchronization. Week Compare complements full calendar applications and Excel's WEEKNUM. Neither has user-trial evidence. No independent design winner was selected.

VCard Check now reports the full number of outside-card notices when only the first 100 are displayed. Skip-link targets in both new tools, Lamma and VCard Check are programmatically focusable. Tests cover the notice limit, name collisions and year boundaries. Browser screenshots and real filesystem behavior remain unverified. The next design pass should inspect the path list and week cards on narrow screens.
