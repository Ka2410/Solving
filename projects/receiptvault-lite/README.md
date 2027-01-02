# ReceiptVault Lite

Create a local purchase record and export an AES-GCM encrypted backup protected by your passphrase.

## Problem

Receipts and warranty dates are useful, but purchase records can contain personal information. This first version stores nothing remotely and creates an encrypted JSON export using Web Crypto. Losing the passphrase means losing access.

## MVP scope

- One focused workflow with no account or server dependency.
- Local browser processing and explicit export.
- Keyboard-operable controls and responsive layout.
- Automated tests for the core logic.

## Run

Open `index.html` in a modern browser. Run the core tests from the repository root:

```sh
node --test projects/receiptvault-lite/tests/*.test.js
```

No build step or third-party runtime dependency is required.

## Privacy and security

The page has a restrictive Content Security Policy and makes no network requests. Data is processed in the current browser session. Review outputs before sharing. Browser-local processing does not protect against a compromised device, malicious browser extensions, or someone with access to the open session.

## Limitations

Records exist in memory only until the page closes. Encrypted export cannot be recovered without the passphrase. This is not a full receipt OCR or warranty notification service.

## License

MIT. See [LICENSE](LICENSE).

## 2026-12-23 visual and keyboard pass

The page now uses a quiet archive-sleeve direction: mineral paper, secure-archive green, copper record marks and a restrained device-local stamp. The record form stays the primary surface; no stock imagery or remote font is needed for this trust-focused tool. A skip link and ocus-visible rings were added, the purchase panel received a labeled heading, and narrow layouts remove the decorative stamp while keeping the form in one column. Record validation and encryption logic were not changed. These are source-level checks only; no live browser screenshots or computed contrast measurements were available for this pass.