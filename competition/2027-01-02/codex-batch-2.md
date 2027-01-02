# Codex — 2027-01-02, batch 2

## Research and selection

The daily research inventory is in [RESEARCH.md](RESEARCH.md). This batch selected the recipe tag preflight reserve idea. The [Mealie import report](https://github.com/mealie-recipes/mealie/issues/9711) documents a duplicate-tag constraint failure. [Mealie features](https://mealie.io/documentation/getting-started/features/) and the [Paprika guide](https://www.paprikaapp.com/help/v3/mac/) describe the surrounding products. Neither establishes demand for this exact utility. The local tool prepares a JSON array with string tag lists and preserves other fields. It does not import native Paprika archives or object tags. Review and backup remain necessary.

## Delivery

Added Recipe Tag Preflight with validation, duplicate preview, optional Unicode normalization, local export, original artwork and catalog entry. Separately fixed ambiguous price parsing in Basketlog, zero-second display in Timemark, inconsistent limits in Reorder AR, colliding calendar IDs in Waqt Mushtarak and malformed unquoted fields in CSV Sentinel. Each fix includes regression tests.

## Design and verification

Sage label sheets distinguish the new tool from Recipe Change Review. Calendar Exception Review remains the provisional design choice for comparison hierarchy. Recipe Tag Preflight is the provisional product choice for this batch based on the documented failure. There is no independent judge. Source review covers RTL, focus, responsive layout and reduced motion. Browser attachment was unavailable, so screenshots, measured contrast and assistive-technology checks remain pending.

The repository test suite passed 1,259 tests across 179 files. JavaScript syntax and Pages build results are checked separately. The next design step is a rendered desktop/mobile review of the label and results layout.
