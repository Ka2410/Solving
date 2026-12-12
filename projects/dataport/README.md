# DataPort

Convert CSV to JSON and JSON records to CSV locally, with quoted-field parsing and safe previews.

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

## License

MIT. See [LICENSE](LICENSE).
