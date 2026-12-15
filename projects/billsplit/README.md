# BillSplit

Split a shared bill transparently. Enter the base amount, discount, tax, service charge, tip, and group size to see the exact total and a cent-accurate per-person breakdown. Leave share weights blank for an equal split, or enter one positive weight per person (for example 2,1,1) to allocate unequal shares.

**[Open BillSplit](https://ka2410.github.io/Solving/projects/billsplit/)**

## Calculation order
1. Discount is applied to the base amount.
2. Tax and service charge are each calculated from the discounted base.
3. Tip is calculated from the discounted base.
4. Rounded components are added to produce the final total.
5. Shares are allocated by weight. Remaining minor currency units go to the largest fractional remainders; ties follow participant order. Equal weights reproduce an equal split.

This is a configurable estimate, not tax or accounting advice. Actual restaurant policies may calculate tax, service, or tip differently.

## Unequal shares

The optional comma-separated weights must contain exactly one positive number per participant. A weight of 2 receives twice the amount of a weight of 1. This is a proportional allocation helper, not item-level receipt ownership or a payment processor.

## Privacy
Calculations run locally. Nothing is uploaded or stored.

## Development
Run tests: node --test projects/billsplit/tests/*.test.js

## License
MIT. See LICENSE.
