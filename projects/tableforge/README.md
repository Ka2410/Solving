# TableForge

Turn CSV or TSV text into clean Markdown tables. Parse quoted fields, preserve cell content safely, and copy a ready-to-paste table locally in your browser.

**[Open TableForge](https://ka2410.github.io/Solving/projects/tableforge/)**

## Features
- CSV and TSV parsing, including quoted delimiters and escaped quotes.
- Optional first-row header handling.
- Uneven rows are padded to a consistent column count.
- Markdown pipes, backslashes, and raw HTML angle brackets are escaped.
- No uploads, network requests, or persistent storage.

## Development
Run tests: node --test projects/tableforge/tests/table.test.js

## References
- RFC 4180, Common Format and MIME Type for CSV Files: https://www.rfc-editor.org/rfc/rfc4180

## License
MIT. See LICENSE.
