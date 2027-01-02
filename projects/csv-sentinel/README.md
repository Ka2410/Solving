# CSV Sentinel

A local-first CSV/TSV formula-injection review tool. It parses spreadsheet exports, flags formula-like cell prefixes, shows exact cell coordinates, and creates a separately mitigated CSV copy.

## Why it exists

CSV formula injection is a documented export risk: spreadsheet applications may interpret untrusted cell values as formulas. OWASP documents direct prefixes, Unicode variants, quote/separator breakout, and the fact that mitigations can behave differently after Excel saves and reopens a file.

## Use

1. Open the hosted page or serve this folder with any static HTTP server.
2. Choose a CSV/TSV file (up to 10 MB) or paste its contents.
3. Review the reported cell coordinates and values.
4. Export a mitigated copy using the profile appropriate to your workflow.
5. Test the output in the actual spreadsheet application and save/re-open path used by recipients.

No data is uploaded. The app has no network requests, analytics, storage, or dependencies.

## Competitive context

- **OWASP CSV Injection guidance:** authoritative security explanation and testing checklist. It documents formula prefixes, quote/separator breakout, Unicode variants, and the lack of a universal mitigation. CSV Sentinel turns a pasted/exported file into a cell-level review workflow; it does not replace secure export logic in the source application.
- **cellsafe:** a Python package that audits and writes safer CSV, with encoding and spreadsheet compatibility features. CSV Sentinel is a no-install browser review interface for non-Python users, not a replacement for a library.
- **csvfend:** a Go static-analysis gate for risky CSV-writing source code. CSV Sentinel examines an existing CSV artifact rather than scanning application source.
- **go-safe-csv-writer:** a Go library with formula-prefix and bypass-pattern protections. CSV Sentinel is an interactive artifact inspector and export aid, not a server-side writer library.

## Safety model and limitations

- The scanner uses conservative prefix heuristics; it cannot prove a file safe.
- Negative numeric values such as `-12.5` are not flagged to reduce obvious false positives.
- Excel-oriented mode prefixes detected values with a tab. This changes underlying cell data and may affect later imports.
- Apostrophe mode is also not universal. Spreadsheet behavior differs by product, version, locale, and save/re-open workflow.
- Full-width formula prefixes are flagged for review, but the output profiles are not a guarantee for every locale.
- The parser supports comma, semicolon, and tab delimiters, quoted fields, escaped quotes, and multiline fields. It is not a general-purpose spreadsheet engine and does not read XLSX.
- The 10 MB limit is a browser safety boundary, not a performance benchmark.
- Always validate the exported file in the target spreadsheet application. For exact typed values and high-assurance workflows, prefer a typed spreadsheet format and application-specific testing.

## Development

Run tests with Node.js 22+:

    node --test projects/csv-sentinel/tests/*.test.js

## Sources

- OWASP Web Security Testing Guide: https://wstg.owasp.org/latest/11-Injection/18-CSV_Injection/
- OWASP CSV Injection: https://owasp.org/www-community/attacks/CSV_Injection
- cellsafe: https://github.com/RealAoss/cellsafe
- csvfend: https://github.com/jay-tank/csvfend
- go-safe-csv-writer: https://github.com/samber/go-safe-csv-writer

MIT License. See LICENSE.

## ملاحظة التحقق

يرفض المحلل علامات الاقتباس داخل الحقول غير المقتبسة حتى لا يعرض تقريرًا عن CSV مشوّه.
