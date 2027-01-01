# Research directions — 2027-01-01

Source dates are issue creation dates. These are individual reports, not measured demand. Titles were screened for directions, with the selected workflow reviewed separately. Suggestions are provisional and may overlap existing tools.

| Candidate | Direct report | Risk or reason to defer |
|---|---|---|
| Playback diagnostics | [2027-01-01](https://github.com/jellyfin/jellyfin/issues/19099) | Codec and device variation |
| Multipart movie extras index | [2027-01-01](https://github.com/jellyfin/jellyfin/issues/19091) | Ambiguous file naming |
| Library scan crash report | [2026-12-31](https://github.com/jellyfin/jellyfin/issues/19090) | Large logs and privacy |
| Subtitle switch state checker | [2026-12-31](https://github.com/jellyfin/jellyfin/issues/19088) | Race reproduction needs a player |
| Shared recipe URL extractor | [2027-01-01](https://github.com/mealie-recipes/mealie/issues/9700) | Punctuation can be part of URLs |
| Shopping check-state audit | [2026-12-31](https://github.com/mealie-recipes/mealie/issues/9691) | Needs access to list history |
| Recipe quantity change detector | [2026-12-30](https://github.com/mealie-recipes/mealie/issues/9675) | Requires original and saved versions |
| Battery rotation log | [2025-12-15](https://github.com/grocy/grocy/issues/2847) | Device-specific charging cycles |
| Partial purchase tracker | [2025-10-14](https://github.com/grocy/grocy/issues/2824) | Returns and rounding complicate totals |
| Open-package rotation planner | [2025-10-09](https://github.com/grocy/grocy/issues/2821) | Requires explicit package state |
| Calendar action-link reviewer | [2025-08-22](https://github.com/grocy/grocy/issues/2796) | Links may be unsafe |
| Transaction date preview | [2026-12-31](https://github.com/actualbudget/actual/issues/10286) | Locale ambiguity needs confirmation |
| New-browser rate-limit explainer | [2026-12-31](https://github.com/actualbudget/actual/issues/10285) | Server configuration varies |
| Temporary budget floor planner | [2026-12-31](https://github.com/actualbudget/actual/issues/10281) | Financial assumptions need review |
| Token prompt diagnostics | [2026-12-31](https://github.com/actualbudget/actual/issues/10272) | Never collect credentials |
| OCR search token tester | [2027-01-01](https://github.com/immich-app/immich/issues/34673) | Language segmentation varies |
| Local CORS checklist | [2027-01-01](https://github.com/immich-app/immich/issues/34671) | Origin and server policy vary |
| GPU memory log summary | [2027-01-01](https://github.com/immich-app/immich/issues/34670) | Hardware-specific limits |
| Album sync status explainer | [2026-12-31](https://github.com/immich-app/immich/issues/34663) | Needs real sync logs |
| Free/busy polling monitor | [2026-12-31](https://github.com/nextcloud/calendar/issues/9563) | Requires network instrumentation |
| Appointment exposure checklist | [2026-12-29](https://github.com/nextcloud/calendar/issues/9551) | Server settings require validation |
| Week-number comparison | [2026-12-28](https://github.com/nextcloud/calendar/issues/9529) | ISO and locale week rules differ |
| Calendar popover state test | [2026-12-27](https://github.com/nextcloud/calendar/issues/9522) | Requires browser reproduction |
| Contact search expectation tester | [2026-12-29](https://github.com/nextcloud/contacts/issues/5980) | Matching rules differ |
| Organization chart data audit | [2026-12-20](https://github.com/nextcloud/contacts/issues/5966) | Needs private organizational data |
| Contact export version guide | [2026-12-18](https://github.com/nextcloud/contacts/issues/5961) | Already overlaps VCard Check |
| Bulk contact sharing planner | [2026-12-06](https://github.com/nextcloud/contacts/issues/5938) | Privacy and permission boundaries |
| Filename normalization collision check | [2026-12-29](https://github.com/syncthing/syncthing/issues/11027) | Filesystem behavior varies |
| File watcher setting guide | [2026-12-28](https://github.com/syncthing/syncthing/issues/11023) | Platform-specific defaults |
| Encrypted replica recovery checklist | [2026-12-21](https://github.com/syncthing/syncthing/issues/11016) | Recovery needs real backups |
| Concurrent sync conflict simulator | [2026-12-18](https://github.com/syncthing/syncthing/issues/11011) | Requires protocol-level testing |
| Deck preset impact preview | [2027-01-01](https://github.com/ankitects/anki/issues/6202) | Requires a collection snapshot |
| Media import collision preview | [2027-01-01](https://github.com/ankitects/anki/issues/6201) | Requires safe access to local files |
| Card-type change validator | [2027-01-01](https://github.com/ankitects/anki/issues/6200) | Needs Anki collection semantics |
| Editor save ordering test | [2026-12-31](https://github.com/ankitects/anki/issues/6196) | Needs precise event reproduction |

## Selected workflow

[Grocy #840](https://github.com/grocy/grocy/issues/840), opened 2020-05-09, describes repeated ingredients missing from cumulative shopping quantities. Lamma adds manually entered compatible quantities and subtracts stock. It does not import recipes or synchronize a shopping list. [Grocy](https://github.com/grocy/grocy) provides stock management, [Mealie](https://github.com/mealie-recipes/mealie) manages recipes, and [AnyList](https://www.anylist.com/recipes) offers recipe-to-list features and paid upgrades. These alternatives already cover broader workflows. The proposed advantage is a small Arabic, local, no-account calculation. Risks include inconsistent ingredient names, incompatible units, and lack of persistence. The implementation rejects incompatible dimensions and leaves naming to the user.

## Decision

Lamma is the provisional product pick for a bounded workflow with a reproducible arithmetic core. The visual direction uses an olive kitchen ledger and a distinct bowl illustration. No independent design judge or user trial was available. Other directions need more evidence or environment-specific testing before release.
