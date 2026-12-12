# SchemaSentry

Compare two OpenAPI JSON snapshots and flag removed operations, required parameters and schema fields.

## Problem

An API can compile while deployed clients still depend on the previous contract. SchemaSentry offers a deliberately scoped JSON-only first pass. It is not a replacement for mature OpenAPI diff engines.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/schemasentry/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

This first release accepts JSON only and checks a narrow subset of OpenAPI operation and request-contract changes. It does not parse YAML, resolve external references, or replace oasdiff.

## License

MIT. See [LICENSE](LICENSE).
