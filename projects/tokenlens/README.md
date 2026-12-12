# TokenLens

Decode a JSON Web Token's header and payload locally. Inspect claims and timestamps without sending the token to a server.

**[Open TokenLens](https://ka2410.github.io/Solving/projects/tokenlens/)**

## Important security boundary

TokenLens only decodes the first two JWT segments. It does not verify signatures, validate issuer or audience, or prove that a token is authentic. A decoded payload is untrusted input. Never treat a successful decode as authentication.

The token is processed in the current browser tab. No network request, account, analytics, or persistent storage is used. Avoid pasting production credentials into shared or untrusted devices.

## Features
- Base64URL and UTF-8 decoding.
- JSON validation for header and payload.
- Readable claim inspection for exp, nbf, and iat.
- Explicit separation between decoded data and signature verification.

## Development
Run tests with: node --test projects/tokenlens/tests/*.test.js

## References
- RFC 7519: https://www.rfc-editor.org/rfc/rfc7519
- RFC 4648: https://www.rfc-editor.org/rfc/rfc4648

## License
MIT. See LICENSE.
