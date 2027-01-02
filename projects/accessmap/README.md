# AccessMap

Find common accessible-name, image-alt, heading and form-label problems with actionable pointers.

## Problem

Automated accessibility checks catch only a subset of barriers. AccessMap checks common structural issues in pasted HTML and gives a practical review list. It is not a WCAG conformance certification.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Checks included

The first-pass review flags missing image `alt` attributes (including image-submit controls without a usable name), unnamed buttons, form controls without an associated label or accessible name (including both explicit `for` associations and controls nested inside a `<label>`), skipped heading levels, a missing or repeated primary H1, duplicate IDs, dangling label/ARIA ID references, an empty/missing document language, and a missing document title. The ID-reference check covers static `for` and selected ARIA IDREF/IDREFS attributes in the pasted snapshot; references created by JavaScript at runtime may be reported for manual review. These are heuristic source checks, not a DOM parser or WCAG audit. Review each finding manually; a pass is not proof of accessibility.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/accessmap/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

Static checks cover a small subset of accessibility issues. Keyboard, screen-reader, contrast, zoom, and human testing remain necessary.

## License

MIT. See [LICENSE](LICENSE).

## Results overview

After each scan, AccessMap places a compact summary above the individual findings. It reports the number of checks passed and the number that need review; it is a workload summary, not a severity score or a WCAG conformance rating. The native progress element has an accessible label, and the same counts are visible as text.
