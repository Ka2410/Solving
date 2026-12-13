# FixDesk

Local-first repair-shop work-order tracker. Create intake records, set estimates, move orders through six statuses, search the queue, export CSV and print.

**Limitations:** single-browser local storage, no multi-user sync, payments, inventory, SMS or customer portal. Browser data can be cleared. Export backups and avoid sensitive identity data. CSV export prefixes cells that begin with `=`, `+`, `-`, `@`, tab or carriage return with an apostrophe so spreadsheets do not execute them as formulas; always check the file before opening it in another tool.

**Tests:** `node --test projects/fixdesk/tests/*.test.js`

MIT License.