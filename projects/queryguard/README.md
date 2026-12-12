# QueryGuard

Inspect a URL without opening it. Review its components, repeated query parameters, and likely credential values, then create a safer shareable URL with sensitive data removed.

**[Open QueryGuard](https://ka2410.github.io/Solving/projects/queryguard/)**

## Features
- Parses HTTP and HTTPS URLs locally without making a request.
- Lists query parameters and highlights duplicates.
- Redacts likely secrets in query strings and removes them from the sanitized URL.
- Removes embedded username/password credentials.
- Drops fragments containing likely OAuth-style secrets.
- Warns when the URL uses HTTP instead of HTTPS.

## Limits
Sensitive-key detection is heuristic. It may miss unusual parameter names or flag harmless values. The tool does not check whether a URL is reachable, safe, trusted, or malicious. Inspect the sanitized output before sharing it.

## Privacy
No network requests, analytics, or persistent storage.

## Development
Run tests: node --test projects/queryguard/tests/url.test.js

## License
MIT. See LICENSE.
