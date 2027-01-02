# Codex — 2027-01-02, batch 4

## Research

The [daily ledger](RESEARCH.md) contains 78 title-level candidates. The [Jellyfin report](https://github.com/jellyfin/jellyfin/issues/19091) describes extras disappearing with multipart movies. The [Jellyfin movie guide](https://jellyfin.org/docs/general/server/media/movies/) documents part labels and extra folders. Both were reviewed 2027-01-02. This report does not prove the cause or general demand. The tool checks pasted paths and cannot reproduce the server's indexing behavior.

Movie Parts Audit has provisional scores of 3/5 for evidence, 4/5 for feasibility and 3/5 for distinction. The [premature recording report](https://github.com/jellyfin/jellyfin/issues/18733) needs actual recording telemetry. The [parenthesized URL report](https://github.com/mealie-recipes/mealie/issues/9700) overlaps existing URL tools. Both remain candidates.

## Delivery

Added Movie Parts Audit for relative video paths, recognized part suffixes, duplicate numbers, gaps and extra folders. It does not inspect media or change files. Fixed Media Manifest Diff's Arabic byte parsing and missing-entry reporting. Fixed Srcset Review's acceptance of non-finite density and unsafe integer widths.

## Design and checks

An original slate film strip highlights a gap in amber. Compared with Media Manifest Diff, the sequence makes the review purpose visible. Calendar Exception Review remains the provisional design selection. Movie Parts Audit is this batch's provisional product selection. There is no independent judge. Source review covered RTL, focus and narrow screens. Browser screenshots and measured contrast remain pending.

1,285 tests across 182 files and 534 JavaScript syntax checks passed. The Pages build passed. The next design step is a rendered desktop and mobile inspection of the film-strip and findings list.
