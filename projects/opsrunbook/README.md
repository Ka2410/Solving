# OpsRunbook

Create an incident checklist, track owners and completion, then export a timestamped incident record.

## Problem

During an incident, teams need a small, shared sequence of checks rather than scattered notes. OpsRunbook creates structured checklists and exports the execution record. It does not execute commands or replace an incident-management platform.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/opsrunbook/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

This is a lightweight checklist and export tool. It does not execute operational commands, provide alerting, or replace a dedicated incident-management platform.

## License

MIT. See [LICENSE](LICENSE).
