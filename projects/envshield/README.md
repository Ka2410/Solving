# EnvShield

Turn a pasted .env file into a safer .env.example. EnvShield detects duplicate and invalid variable names, flags secret-looking values, and redacts sensitive entries locally in your browser.

**[Open EnvShield](https://ka2410.github.io/Solving/projects/envshield/)**

## What it does
- Parses common KEY=value lines and optional export prefixes.
- Reports duplicate keys, malformed lines, and invalid variable names.
- Redacts values for key names commonly associated with credentials and private keys.
- Flags several recognizable token formats and passwords inside connection URLs.
- Removes multi-line values, key blocks and comments that look like they hold a secret.
- Produces a downloadable .env.example without transmitting the source.

## Critical limitations
Secret detection is heuristic, not a security guarantee. It can miss credentials and can flag harmless values. Review the generated file manually before committing it. Never paste production secrets into a device or browser you do not trust. EnvShield does not connect to Git, scan repositories, or revoke exposed credentials.

## Development
Run tests: node --test projects/envshield/tests/*.test.js

## References
- Twelve-Factor App, Config: https://12factor.net/config
- Node.js environment variables: https://nodejs.org/api/environment_variables.html

## License
MIT. See LICENSE.
