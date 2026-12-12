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