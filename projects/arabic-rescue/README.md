# Arabic Rescue — نجدة العربي

صلّح ملفات الترجمة والنصوص العربي اللي بتظهر رموز غريبة (`ÇáÓ` أو `Ø§Ù„` أو `ط§ظ„`) على جهازك، ونزّلها UTF-8. Fix garbled Arabic subtitle and text files locally in the browser, several at a time.

**[Open the app](https://ka2410.github.io/Solving/projects/arabic-rescue/)**

## What it does

- Reads UTF-8, UTF-16 (with BOM) and Windows-1256 files.
- Undoes one layer of three common wrong decodings, with a preview and a manual override per file.
- Handles up to 30 files of 5 MB each. Timing lines and line endings are kept.
- Makes no network requests and stores nothing.

## Existing options

- [Subtitle Edit](https://www.nikse.dk/subtitleedit) is a full subtitle editor with encoding conversion.
- [fixsubtitles.com](https://fixsubtitles.com/fix-subtitle-encoding/) also works in the browser and repairs Windows-1256 and double encoding.
- [Ankervik Encoding Fixer](https://ankervik.com/tools/encoding-fixer/) converts several files at once.

This tool is not a new idea. Its narrow case is an Arabic interface, batch repair including Windows-1256, and open code.

## Limits

- Detection is a heuristic. Check the preview before using a file.
- Text already replaced by `?` or `�` cannot be recovered.
- Text damaged by two or more wrong decodings, and DOS Arabic code pages, are not handled.
- Files containing null bytes are treated as binary, including UTF-16 without a BOM.
- Not tested on real TVs or with real users.

## Test

```sh
node --test projects/arabic-rescue/tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
