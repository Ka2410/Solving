# TextDiff

Compare two text or source snippets side by side with a readable line-level change list. Runs entirely in your browser.

**[Open TextDiff](https://ka2410.github.io/Solving/projects/textdiff/)**

## Features
- Line-by-line comparison using a longest-common-subsequence algorithm.
- Added, removed, and unchanged line markers with original line numbers.
- Optional whitespace-insensitive comparison while preserving original displayed text.
- Bounded comparison size to avoid excessive memory use.
- No upload, network request, account, or persistent storage.

## Limits
This is a line-based diff, not a Git-compatible patch engine. The LCS table is bounded to 1,500,000 cells; larger inputs are rejected with a clear message.

## Development
Run tests with: node --test projects/textdiff/tests/*.test.js

## References
- Myers, E. W. (1986), An O(ND) Difference Algorithm and Its Variations: https://doi.org/10.1007/BF01840446
- GNU Diffutils manual: https://www.gnu.org/software/diffutils/manual/

## License
MIT. See LICENSE.
