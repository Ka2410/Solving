# Problem research and product decision

## Problem signal

CSV exports frequently contain inconsistent delimiters, changing headers, mixed formats, missing values, hidden whitespace, and duplicate records. These defects can break imports, joins, and reports while remaining visually subtle.

A December 2025 discussion in r/dataengineering describes recurring vendor/customer CSV imports with changing headers, inconsistent formats, missing emails, and one-off cleanup scripts that break when the next file changes. This is a qualitative signal, not a representative survey.

## Alternatives reviewed

- **OpenRefine**: powerful open-source data-cleaning and transformation environment. More capable than this small utility, but a larger workflow and installation footprint.
- **LibreOffice Calc / Excel / Google Sheets**: familiar spreadsheet tools with filters, trimming, and duplicate removal. Broad tools rather than a minimal guided cleanup flow.
- **Local Data Tools / Inkwell Tools**: browser-based local-first suites already cover CSV cleaning. Local-only processing is therefore not a unique differentiator.
- **CSV editor utilities**: many online editors offer import, edit, and export; privacy and parser behavior vary.

## Product decision

Build CleanSheet as a small, dependency-free, bilingual browser utility:
1. Parse CSV/TSV with quoted delimiters, escaped quotes, embedded newlines, BOM, CRLF, and uneven row widths.
2. Profile row/column counts, empty cells, and exact duplicate rows.
3. Offer explicit, reversible whitespace cleanup, fully empty-row removal, and exact duplicate removal.
4. Preserve all values as strings. Never guess dates, currencies, phone numbers, or numeric types.
5. Export a new file; never overwrite the source.
6. Process files in the browser with no upload endpoint or third-party runtime dependency.

## Boundaries

CleanSheet is not a replacement for OpenRefine, Power Query, or a spreadsheet. It does not perform fuzzy matching, infer business semantics, repair encoding loss, or decide whether similar-looking records are duplicates. Exact deduplication compares the complete row only.

## Sources

- Reddit, r/dataengineering, “How to deal with messy Excel/CSV imports from vendors or customers?” (17 Dec 2025): https://www.reddit.com/r/dataengineering/comments/1pojhd1/how_to_deal_with_messy_excelcsv_imports_from/
- “Eleven quick tips for properly handling tabular data” (2024): https://pmc.ncbi.nlm.nih.gov/articles/PMC11602091/
- Cell Press article on CSV syntax, file-level, table-level, and cell-level problems: https://www.cell.com/article/S2666389921002646
- Local Data Tools: https://www.localdatatools.com/
- Inkwell Tools: https://inkwelltools.com/data/
- OpenRefine: https://openrefine.org/

## Research limitation

This is desk research, not customer interviews or a market-size study. Existing alternatives are strong. The intended value is a small, auditable, dependency-light workflow, not a claim that CSV cleaning is an underserved category.

## 2027-01-01 — Key-based duplicate review

A user report in Twenty CRM described re-importing the same CSV and silently overwriting matching records without a preview, duplicate warning, or choice to skip/update. The request was tracked as [Twenty #17457](https://github.com/twentyhq/twenty/issues/17457) and marked as a duplicate of [#17384](https://github.com/twentyhq/twenty/issues/17384); the maintainer response said an import refactor was not planned in the following months and suggested using the API for advanced cases. This is one corroborated problem cluster, not two independent demand counts.

Existing alternatives reviewed:
- [CleanSheet's prior exact-row dedupe](../README.md) only removes identical complete rows; it cannot identify two records sharing an email/order identifier while other fields differ.
- [Twenty CRM](https://github.com/twentyhq/twenty) is a full CRM import workflow, not a small local review utility.
- [row-reconcile](https://github.com/KanadeK/row-reconcile) performs strict CSV-to-CSV reconciliation using composite keys, but is a Python CLI rather than an in-browser review for non-technical users.
- [DataPort](../../dataport/) converts CSV and JSON but does not inspect duplicate business identifiers.

Decision: extend CleanSheet with a non-destructive, single-column key review. It matches exact non-empty keys after trimming outer whitespace, stays case-sensitive, displays source row numbers, and flags groups whose other fields differ. It deliberately does not auto-delete, merge, normalize case, or infer identity. This avoids turning a possible duplicate into silent data loss. It is not a full CRM import simulator and does not support composite keys or fuzzy matching.

Source: https://github.com/twentyhq/twenty/issues/17457 (opened 2026-01-26; reviewed 2027-01-01).
