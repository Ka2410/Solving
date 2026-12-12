# PolicyDiff

Compare two pasted policy versions and surface added, removed and changed paragraphs locally.

## Problem

Privacy policies and terms change over time, but diffs can be hard to read. PolicyDiff compares text and labels changed paragraphs. It does not interpret legal meaning or provide legal advice.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/policydiff/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

Paragraph matching is positional and heuristic. The tool does not determine legal significance or provide legal advice.

## License

MIT. See [LICENSE](LICENSE).
