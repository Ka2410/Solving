# CleanSheet

**Make messy CSV data make sense, without sending it anywhere.**

A bilingual (English/Arabic), local-first CSV cleaner. It profiles a file, highlights common quality issues, applies explicit cleanup operations, and exports a separate cleaned copy. Processing happens in the browser tab.

## Features

- CSV/TSV import with delimiter detection.
- Quoted fields, escaped quotes, embedded line breaks, UTF-8 BOM, CRLF, and uneven row widths.
- Values stay as text, preserving identifiers such as `00123` and avoiding risky date/number conversion.
- Profile: row count, column count, empty cells, exact duplicate rows, and a simple quality score.\n- Key-based duplicate review: choose one identifier column, find repeated non-empty values, and flag groups where other fields differ. This is a non-destructive review, not automatic deduplication.
- Explicit fixes: trim surrounding/invisible whitespace, remove fully empty rows, remove exact duplicate rows.
- One-step undo, searchable preview, and CSV export to a new file.
- English/Arabic interface with RTL layout.
- No account, backend, upload endpoint, analytics, or runtime library dependency.

## Run locally

Requires Node.js 20+ for tests. Serve the folder with any static file server:

```bash
npx serve .
```

Open the local URL. A local server is more reliable than opening the HTML file directly because the app uses ES modules.

## Checks

```bash
npm test
npm run check
```

Tests use Node's built-in test runner. No third-party packages are required.

## Privacy and safety

The app reads the selected file with the browser File API and processes it in memory. It has no upload request, analytics script, or remote processing endpoint. The source file is never modified; export creates a separate `*-cleaned.csv` download.

## Important behavior

- All imported values remain strings. The tool does not guess whether `01/02/2026` means January 2 or February 1.
- Exact duplicate removal compares every cell in a row and keeps the first occurrence.\n- Key review is separate: it matches exact values after trimming outer whitespace, is case-sensitive, ignores blank keys, and reports conflicting groups without deleting or merging rows. It uses one selected column, not fuzzy or composite matching.
- Empty cells are reported, not automatically filled or deleted.
- Preview is capped at 100 rows; cleanup and export operate on the full in-memory dataset.
- Maximum accepted file size is 20 MB.

## Structure

```text
index.html
src/ app.js · csv-engine.js · styles.css
tests/ csv-engine.test.js
docs/ research.md
```

## License

MIT.