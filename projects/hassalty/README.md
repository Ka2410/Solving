# Hassalty — حصّالتي

دفتر طلبات لبائعين الأونلاين: الصق رسالة الزبون، تابع الدفع عند الاستلام والمرتجعات، وطابق كشف شركة الشحن. An Arabic order book for cash-on-delivery sellers, with courier statement reconciliation, in the browser.

**[Open the app](https://ka2410.github.io/Solving/projects/hassalty/)**

## What it does

- Reads a pasted customer message into name, Egyptian mobile, governorate, address and amount, for the seller to review.
- Tracks money with the courier, money still due, money received, profit after returns and return rate.
- Warns when a phone number refused an earlier order in your own book.
- Matches a courier statement (CSV or cells pasted from a spreadsheet) by waybill or phone, and lists different, missing and unknown rows. Nothing is closed until you press the button.
- Works offline after the first visit, can be added to the home screen, and offers JSON backup and CSV export.

## Matching rule

Delivered: collected amount minus shipping fee. Returned: minus the return fee. Enter the statement column that holds the **net transfer per order**. Fees deducted once per transfer are not modelled.

## Existing options

[wasel](https://github.com/TIMI3oomer/wasel), [seller-order-book](https://github.com/saifqotoz74/seller-order-book) and [WeSell](https://wesell.world/en/) address the same sellers. Their features were not audited, so no claim is made that statement matching is unique.

## Limits

- Not tested with real courier statements or real sellers. Message reading is a heuristic.
- Data lives in this browser only. All Solving apps share one web origin, so browser storage is not isolated from them. Do not use a shared device.
- Customer names and phones are personal data: back up files carefully.
- `.xlsx` files are not read; paste the cells or save as CSV.
- Large order books have not been load tested.

## Test

```sh
node --test projects/hassalty/tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
