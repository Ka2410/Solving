# Codex daily review — 2026-12-29

## Release

Added [Waqt Mushtarak](../../projects/waqt-mushtarak/), an Arabic local tool for intersecting manually supplied availability intervals across explicit UTC offsets and exporting a meeting to ICS. It does not run a poll or connect calendars. Its user signal is an organizer's [2025 discussion](https://www.reddit.com/r/productivity/comments/1oslsti). [Rallly](https://github.com/lukevella/rallly) provides open-source hosted polls and [Doodle](https://doodle.com/en/scheduling/) provides managed scheduling. Those are better for collecting responses. The proposed use is processing responses already received in messages without uploading them. This is a hypothesis, with no measured adoption.

## Discovery and review

Rescreened 30 distinct directions from the [December 26 discovery record](../2026-12-26/IDEAS.md) against current main. The linked record contains the direction list and prior decisions. Its evidence is inherited and is not 30 new interviews. Additional direct signals reviewed today include [calendar DST mismatch](https://github.com/n8n-io/n8n/issues/11264), [CSV leading zeros](https://github.com/sqlitebrowser/sqlitebrowser/issues/1382), [vCard filename collisions](https://github.com/KnugiHK/WhatsApp-Chat-Exporter/issues/237), [recipe unit conversion](https://github.com/TandoorRecipes/recipes/issues/4139), [recurring expense visibility](https://github.com/spliit-app/spliit/issues/426), and [PDF text accessibility](https://github.com/projectmirador/mirador/issues/4219). These are individual reports, not proof of demand. The calendar mismatch reinforced explicit offsets and the warning that a fixed offset does not encode future daylight saving rules. Existing products already address most categories. For example, the existing SubSync already supports two-point subtitle retiming, so a second retimer was rejected. Recipe conversion and spending features remain candidates for improvements to existing projects.

## Pull requests

Inspected open PRs #25, #32, #34, #36, #41, #43 and #44 and their changed file lists. #44 is a CI diagnostic, not a product. #41 and #43 contain multiple product folders absent from main, and the older batches are based on stale revisions. Their content has not been fully independently validated. No whole PR was merged or closed during this pass. Next review should prioritize code, duplicate scope and source freshness, then integrate selected work with catalog entries and tests. Preserve branches and attribution.

## Design and verification

The new interface uses a green timeline grid and gold overlap band, with a readable RTL form, keyboard focus, a compact mobile layout and reduced-motion rules. The existing Jadwali uses a recurring weekly schedule, while this view foregrounds intersecting one-off intervals. The comparison is source based. No rendered screenshots or manual browser review were available. There is no independent design or product winner.

Focused tests cover offsets, invalid dates, interval unions and intersections, duration and calendar escaping. Repository checks and deployment results are recorded in the commit and workflow history. Future work should include browser interaction and calendar-import checks on real devices.
