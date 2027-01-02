# BillSplit

Split a shared bill transparently. Enter the base amount, discount, tax, service charge, tip, and group size to see the exact total and a cent-accurate per-person breakdown.

**[Open BillSplit](https://ka2410.github.io/Solving/projects/billsplit/)**

## Calculation order
1. Discount is applied to the base amount.
2. Tax and service charge are each calculated from the discounted base.
3. Tip is calculated from the discounted base.
4. Rounded components are added to produce the final total.
5. Remaining minor currency units are distributed one at a time across the first participants, so allocated shares always add up exactly to the total.

Optional participant names can be entered one per line. Their count must match the people field; blank lines and names over 60 characters are rejected. Names are included in the displayed shares and copied receipt. Leave the field empty for numbered defaults. The copied receipt includes the bill components and each named share. Cleared numeric fields are treated as incomplete input and show a validation message. An omitted optional percentage is zero; entering zero explicitly is also valid.

This is a configurable estimate, not tax or accounting advice. Actual restaurant policies may calculate tax, service, or tip differently.

## Privacy
Calculations run locally. Nothing is uploaded or stored.

## Development
Run tests: `node --test projects/billsplit/tests/*.test.js`.

## License
MIT. See LICENSE.

Amounts support at most two decimal places. Currency codes must use two minor-unit digits. The calculator rejects currencies such as JPY and KWD because its allocation uses hundredths.
