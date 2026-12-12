# EnvDoctor

Paste diagnostic output and get safe, read-only checks for Node, npm, Python, PATH and ports.

## Problem

Environment failures are often caused by version mismatches, missing executables, or occupied ports. EnvDoctor parses pasted diagnostics and suggests checks without executing commands or changing your machine.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/envdoctor/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

This is a text-pattern advisor, not a system scanner. It does not execute commands, inspect processes, or modify PATH.

## License

MIT. See [LICENSE](LICENSE).
