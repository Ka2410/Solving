# Codex daily review — 2026-12-30

## Product and research

Added [VCard Check](../../projects/vcard-check/) for Arabic review of contact files before import. It identifies structural issues and duplicate UIDs in the file, then exports explicitly selected cards without rewriting their properties. The [36-direction scan](IDEAS.md) records dated issue links and preliminary decisions. The selected workflow was reviewed against Nextcloud reports, RFC 6350, sabre/vobject and 66vcard. Its value and differentiation scores are provisional. No independent judge or user trial was available.

## Maintenance

DataPort now invalidates the previous download as soon as the source changes, and exports missing object fields as empty even when their names exist on the object prototype. Waqt Mushtarak rejects the unknown offset `-00:00` and prevents invalid calendar years in exported events. Regression tests cover both changes.

## Design

VCard Check uses a purple address-card stack and a two-stage file and review layout. Its selected cards use native checkboxes and visible text warnings. Compared with ReceiptVault Lite's encrypted purchase record, the new layout emphasizes batch selection and review. Source review only. Desktop and mobile screenshots, screen-reader testing, and real address-book imports remain unverified. The next design pass should check the review list at narrow widths and keyboard navigation.

## Release and collaboration

The catalog, README gallery and original artwork were updated. Verification and deployment results are available in the linked commit's GitHub Actions runs. The daily goal is 50 meaningful commits, with actual counts reported after publishing. Do not split a single change artificially to reach the target.

## PR review and product comparison

Reviewed #41 and #43 without merging either branch wholesale. Their standalone project tests passed (10 each), while their recorded CI runs failed on catalog/README integration and an older AccessMap syntax error respectively. Selected Tarhal from #41 for its practical offline moving workflow, repaired its module loading and added validated backup/restore and printable labels. Its original interface lacked a working module connection. Compared with Homebox and Sortly, Tarhal trades persistent inventory and scanning for a short printable Arabic workflow. Its blue shipping-label identity replaces the earlier kraft palette. Print output and mobile rendering still need a real browser check.

Closed diagnostic-only #44 after its successful quality run. Other open PRs remain for review. No independent product or design winner was established.
