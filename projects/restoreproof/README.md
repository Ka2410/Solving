# RestoreProof

Build and verify SHA-256 manifests for selected files. Local-only, with explicit limits: integrity is not proof of restorability.

## Problem

A backup job succeeding does not prove the data can be restored. This first release verifies selected file bytes against a SHA-256 manifest and records a repeatable check. It does not extract archives or perform a restore.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/restoreproof/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

This verifies selected file bytes against a SHA-256 manifest. It does not unpack archives, validate application state, or prove a complete restore. A separate restore drill remains essential.

## License

MIT. See [LICENSE](LICENSE).
