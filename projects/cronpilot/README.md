# CronPilot

Understand and preview five-field cron schedules without guessing. Validate expressions, explain each field, and calculate upcoming run times locally in your browser.

**[Open CronPilot](https://ka2410.github.io/Solving/projects/cronpilot/)**

## Supported syntax
- Five fields: minute, hour, day of month, month, day of week.
- Wildcards (*), comma lists (1,5,9), ranges (1-5), and steps (*/15, 1-20/3).
- Numeric values only. Day of week accepts 0-7; both 0 and 7 mean Sunday.
- When both day-of-month and day-of-week are restricted, either field may match (standard cron OR behavior).
- Upcoming runs are calculated in UTC for deterministic results.

This is a practical five-field subset, not every scheduler dialect. Seconds, year fields, L/W/#, macros, and named months/days are not supported.

## Privacy
All processing happens in the current browser tab. No account, server, storage, or network request is required.

## Development
Run tests with: node --test projects/cronpilot/tests/*.test.js

## References
- https://man7.org/linux/man-pages/man5/crontab.5.html
- https://www.gnu.org/software/mcron/manual/html_node/Crontab-file.html

## License
MIT. See LICENSE.
