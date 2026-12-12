# QuoteKit

**Create clear quotations and invoices without handing client data to a server.**

QuoteKit is a bilingual, local-first document builder for freelancers and small businesses. Add client details and line items, calculate discounts and optional tax, preview the result, then print or save it as PDF from the browser.

## Features

- Arabic and English interface with RTL/LTR layout.
- Quotation and invoice document labels.
- Multiple line items with quantity and unit price.
- Live subtotal, percentage discount, optional percentage tax, and total.
- EGP, USD, SAR, and EUR display.
- Issue date, due date, client details, and payment notes.
- Responsive editor and print-optimized A4 preview.
- No account, server, upload, analytics, or third-party runtime dependency.

## Run locally

Requires Node.js 20+ for tests. Serve this folder with a static server:

```sh
npx serve .
```

Open the local URL in a modern browser. The app uses native browser modules.

## Test

Run from the repository root:

```sh
node --test projects/quotekit/tests/*.test.js
node --check projects/quotekit/src/app.js
node --check projects/quotekit/src/quote-engine.js
```

## Privacy

All calculations happen in the current browser tab. QuoteKit does not send information to a server or store client records remotely. Avoid using a shared or public device for confidential documents. The print command opens the browser's native print dialog; choose **Save as PDF** to export a copy.

## Calculation rules

- Quantity and unit price cannot be negative.
- Discount is applied to the subtotal before tax.
- Discount and tax percentages are clamped to 0–100.
- Currency amounts are rounded to two decimal places.
- Tax is optional and defaults to zero. The user is responsible for selecting the correct rate and complying with applicable rules.
- Currency selection changes formatting only. It does not perform exchange-rate conversion.

## Scope and limitations

QuoteKit is a lightweight document-preparation tool, not accounting software, an e-invoicing integration, a tax calculator, or legal advice. It does not issue legally certified invoices, manage inventory, collect payments, or synchronize documents across devices. Check local invoicing and tax requirements before using generated documents for official purposes.

## License

MIT. See [LICENSE](LICENSE).
