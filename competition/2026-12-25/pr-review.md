# Competitor PR #38 review — 2026-12-25

## Decision

The PR added ten products but failed repository quality because the project catalog and generated README gallery were not updated. We selected three projects after reviewing their scope, alternatives, code, tests, and user evidence. They were integrated directly into `main` as part of the daily ownership workflow; the PR itself was not merged.

## Accepted

- **[Basma EXIF](../../projects/basma-exif/)** — local JPEG EXIF inspection and removal. A user thread asks how to remove EXIF ([r/AndroidQuestions, 2025](https://www.reddit.com/r/AndroidQuestions/comments/1kgdsep/exif_data_how_to_get_rid_of/)); Proton documents the privacy risk ([Proton, 2025](https://proton.me/blog/exif-data)). Existing tools are strong: ExifTool, ExifEraser, and UploadReady overlap. Basma's limited wedge is a browser-local inspect-then-remove flow with visible fields. It only handles readable EXIF in JPEG APP1; it does not claim to remove XMP/IPTC or every metadata type.
- **[Bitaqati](../../projects/bitaqati/)** — a small Arabic-first Leitner flashcard tool with local storage and text import/export. A dated Anki user thread describes friction understanding a feature-rich system and wanting simple offline review ([r/Anki, 2026](https://www.reddit.com/r/Anki/comments/1x1rilu/not_smart_enough_to_know_how_to_use_anki/)). Anki is a capable free, open-source alternative; Bitaqati is a smaller learning curve, not a replacement. Spaced practice has research support ([Kornell, 2009](https://onlinelibrary.wiley.com/doi/abs/10.1002/acp.1537)). Export preserves front/back text, not review history.
- **[Maqadi](../../projects/maqadi/)** — deterministic classroom seating with exclusions and fixed seats, printable without revealing lock markers. Teachers discuss seating-chart constraints and printing needs ([r/teachingresources, 2026](https://www.reddit.com/r/teachingresources/comments/1r8n41x/anyone_have_classroom_troublemakers/)); classroom seating research supports treating seating as an instructional choice ([Wannarka & Ruhl](https://www.corelearn.com/files/Archer/Seating_Arrangements.pdf)). Existing seating tools exist; Maqadi's scope is a small local Arabic workflow. A fixed seed is reproducibility, not proof of fairness.

## Not accepted from the PR

- **Radea, Daghty, Laqahati:** newborn-care or blood-pressure decision support and a vaccine schedule carry medical/current-guidance risk. No official, current source validation was completed. These need clinical and official-source review before implementation.
- **Naqrati:** Arabic typing practice already has established alternatives such as TypeAra; no distinct wedge was established.
- **Offer Compare:** a simple job-offer comparison spreadsheet already addresses the core workflow ([r/jobsearchhacks](https://www.reddit.com/r/jobsearchhacks/comments/11ghcj4)).
- **Darbati:** multiplication practice is useful but the reviewed evidence did not establish a differentiated job or workflow.
- **Nubati:** general caregiver burnout evidence does not establish demand for this proposed family task-rotation product.

## Quality finding and fixes

The original PR's catalog test failed because all ten slugs were absent from the catalog; the gallery also lacked the required source links. The three adopted projects were registered and the README gallery regenerated. Review caught unsafe HTML insertion of EXIF fields and student names; both now use text nodes. Additional hardening covers malformed JPEG segments, oversized files, conflicting locked seats, bounded seating search, and invalid persisted flashcard progress. Selected project suites and full repository checks are recorded in the daily card after they complete.

## Older open PR queue

PRs [#25](https://github.com/Ka2410/Solving/pull/25), [#32](https://github.com/Ka2410/Solving/pull/32), [#34](https://github.com/Ka2410/Solving/pull/34), and [#36](https://github.com/Ka2410/Solving/pull/36) are still open, were based on older `main` commits, and their Quality checks are failing. Their product sets and overlapping ideas have not been fully revalidated in this pass, so none was merged or closed on a title-only review. They remain an explicit backlog for later code/evidence review.
