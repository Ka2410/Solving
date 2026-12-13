# ZipShareCheck — inspect ZIP filenames before sharing

ZipShareCheck reviews the central directory of a ZIP archive in your browser and flags filename/path patterns worth checking before you share it: hidden files, common operating-system clutter, credential-like filenames, path traversal, duplicate paths, nested archives, symlinks, and unusually high size ratios. It never extracts or uploads the archive contents.

## Why this exists

ZIP is a common way to package files for sharing, but an archive can include hidden/system files or names that reveal more than intended. Microsoft's ZIP guidance also warns that password protection may not protect files after extraction. NCSC's guidance on safe data exports describes the broader risk of hidden document data. This tool provides one narrow checkpoint: review what filenames and metadata the archive lists before sending it.

## Existing options and distinction

Archive managers already list archive entries. More directly, the open-source [Archive Explorer](https://github.com/ttomohisa/htmlapps-archive-explorer) analyzes archive structure locally and flags suspicious paths, while [PixelOkay Archive Inspector](https://tools.pixelokay.com/file-tools/archive-inspector) reviews local ZIPs and identifies unsafe paths and symlinks. Those are broader and more capable alternatives. ZipShareCheck is only a smaller, pre-share checklist focused on filename privacy signals; it is not a novel archive-inspection category and its user demand is unvalidated. If someone needs broader inspection, they should prefer those alternatives.

## Use and limits

1. Select or drop a ZIP file up to 100 MB.
2. Search the listed names or filter to findings.
3. Review each item and remove anything unintended using your normal archive tool.

The checker reads ZIP central-directory metadata only. It does not scan file contents, detect malware, prove an archive is safe, or know whether a file is meant to be shared. It does not decompress, save, or transmit the selected archive. ZIP64 and split archives are not supported yet. A filename can be misleading and benign files can match a heuristic.

## Sources

- Microsoft Support, [Zip and unzip files](https://support.microsoft.com/en-gb/windows/experience/storage-filemanagement/zip-and-unzip-files?pubDate=20261110), accessed 2026-12-13.
- UK National Cyber Security Centre, [Design pattern: safely exporting data](https://www.ncsc.gov.uk/guidance/design-pattern-safely-exporting-data), accessed 2026-12-13.
- Google Drive Help Community, [Hidden files are visible in my Drive](https://support.google.com/drive/thread/276424186/hidden-files-are-visible-in-my-drive?hl=en), anecdotal report, accessed 2026-12-13.

## Development

No runtime dependencies. Open `index.html` in a modern browser. Run `node --test tests/*.test.mjs` from this folder.
