# BugPack

Turn raw logs into a reviewable, redacted bug report. Everything runs in this browser tab.

## Problem

Bug reports often arrive without context, and pasted logs can contain tokens or personal data. BugPack structures the report and flags likely secrets before export.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/bugpack/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

Secret detection is heuristic and can miss credentials or redact ordinary text. Quoted keys such as `"password": "..."` and credentials inside URLs are now covered, but secrets written only in free text, split across lines, or in an unknown format can still slip through. Always review the report before sharing.

## License

MIT. See [LICENSE](LICENSE).
