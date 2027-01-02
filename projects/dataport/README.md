# DataPort

Convert CSV to JSON and JSON records to CSV locally, with quoted-field parsing and safe previews.

## Interface direction

DataPort uses a paper-like transfer manifest: ink for the source, blue for the selected route, and a restrained orange mark for the converted result. The screen reads as source → direction → output, making the task and its boundaries visible before use. Compared with CleanSheet's consumer worksheet language, DataPort leans into a technical transfer-desk identity because people need to distinguish formats and inspect output. This design comparison is provisional and source-inspected; no browser screenshot is claimed.

## Problem

Data exports are often trapped in incompatible formats. DataPort starts with transparent CSV and JSON conversion, strict validation, and local processing. It does not claim to migrate proprietary application backups.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/dataport/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

CSV and JSON are supported. Nested JSON values are serialized into CSV cells; proprietary app exports and attachment migration are out of scope.
Editing the source clears the previous result and requires conversion again before download. Review CSV before opening it in a spreadsheet, particularly when the input is untrusted.

## License

MIT. See [LICENSE](LICENSE).
