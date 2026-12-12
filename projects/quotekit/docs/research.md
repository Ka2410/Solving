# QuoteKit: problem and product notes

Reviewed: 2026-12-12

## User problem

Freelancers and small service businesses repeatedly prepare simple price quotations and invoices. A spreadsheet is flexible but requires manual layout and formulas; a full accounting platform can be excessive when the immediate need is one clear client-facing document. Client names, email addresses, prices, and commercial terms are also sensitive enough that a small tool should not upload them by default.

## Existing approaches

| Approach | Strength | Trade-off for this narrow use case |
| --- | --- | --- |
| Spreadsheet templates | Flexible and familiar | Layout and formulas need maintenance; easy to break totals |
| Full invoicing platforms | Client records, payment workflows, reporting | More setup and account/data processing than a one-off document needs |
| Browser print-to-PDF | Available on mainstream browsers | Requires a document layout and calculation layer |

QuoteKit deliberately focuses on one workflow: enter details, price line items, review the result, and print. It is not intended to replace accounting platforms.

## Product decisions

- Local browser execution avoids transmitting customer details.
- Native HTML controls reduce dependencies and improve keyboard support.
- A pure calculation module makes discount/tax order and rounding testable.
- Currency formatting is separate from conversion. No live exchange-rate claim is made.
- Tax is optional and user-entered; no jurisdiction-specific rate is assumed.
- Print CSS targets a clean A4 document while leaving PDF generation to the browser.

## Evidence and references

- GitHub Open Source Guides, [Accessibility best practices for your project](https://github.com/github/opensource.guide/blob/main/_articles/accessibility-best-practices-for-your-project.md): semantic controls, keyboard access, visible focus, reduced motion, and mobile touch targets.
- MDN, [Window.print()](https://developer.mozilla.org/en-US/docs/Web/API/Window/print): browser-native print dialog behavior.
- MDN, [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat): locale-aware currency formatting.

## Known limitations

- No persistent document library or cloud sync.
- No PDF file generation library; users save through the browser print dialog.
- No VAT/GST compliance logic, tax advice, e-signatures, or e-invoicing submission.
- Browser print settings, fonts, and page margins can affect final pagination.
