# RestoreProof

Create, import, and verify SHA-256 manifests for selected files or whole folders. Processing stays in the browser; no files are uploaded.

## Problem

A successful backup job does not prove the resulting data is intact or that an application can be restored. RestoreProof adds a repeatable file-integrity checkpoint before and after a restore drill.

## Workflow

1. Select individual files or a folder.
2. Create a SHA-256 manifest and export it.
3. Store the manifest separately from the backup.
4. After copying or recovering the files, import the manifest, select the recovered files, and verify.
5. Review every status: `match`, `mismatch`, `missing`, `ambiguous`, and `unexpected`.

Version 2 manifests use relative paths, so two files with the same basename in different folders are distinct. Version 1 manifests are still accepted for verification.

## Run

Open `index.html` in a modern browser. SHA-256 requires Web Crypto, available in secure browser contexts such as HTTPS and localhost. Run tests from the repository root:

```sh
node --test projects/restoreproof/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. File bytes are read in the current browser session. Review exported manifests before sharing: they contain file paths, sizes, modification timestamps, and hashes. Browser-local processing does not protect against a compromised device, malicious extensions, or someone with access to the session.

## Important limitations

This checks selected file bytes against a manifest. It does not unpack archives, validate databases, permissions, application state, or prove a complete restore. A separate restore drill in an isolated environment remains essential. SHA-256 detects accidental changes; it does not authenticate who created a manifest. Protect the manifest against unauthorized replacement.

## License

MIT. See [LICENSE](LICENSE).
