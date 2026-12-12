# LaunchCheck

Paste built HTML to check metadata, headings, image alternatives, language and risky inline code patterns.

## Problem

Small sites often ship with missing document metadata, broken accessibility basics, or inline code that weakens a strict CSP. LaunchCheck checks pasted HTML locally and reports actionable findings, not a complete security audit.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/launchcheck/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

Checks are heuristic and limited to pasted HTML. This is not a complete security, SEO, browser, or accessibility audit.

## License

MIT. See [LICENSE](LICENSE).
