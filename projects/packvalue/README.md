# PackValue

Compare package prices by the amount you expect to use, with unit conversion and a clear estimate of what may go to waste. PackValue is a small, private shopping calculator that runs in your browser.

**[Open PackValue](https://ka2410.github.io/Solving/projects/packvalue/)**

## Why PackValue

Different pack sizes and units make shelf comparisons slow. A larger pack can have a lower price per kilogram while still costing more if some of it goes unused. PackValue puts offers on one scale and lets you account for the share you expect to use.

## Features

- Compare two or three offers at a time.
- Convert supported weight and volume units; compare count offers only when they use the same count unit.
- Include multi-packs and an optional estimated usable share.
- See upfront spend, cost per standard unit, and estimated unused value.
- Switch between English and Arabic; choose a currency label for all offers.
- Keep values on the device. No account, tracking, barcode scan, or network request.

## Honest limits

PackValue compares the numbers entered. Usable share is the shopper's estimate, and the app cannot judge whether products are equivalent in quality, size, ingredients, or usefulness. Prices in different currencies cannot be mixed; changing the selected currency only changes how the same amounts are labeled and formatted. Volume and weight are not interchangeable. Count labels such as sheets, items, loads, and uses are not interchangeable either; count offers must use the same selected unit before PackValue ranks them.

## Research

Read the problem evidence, alternatives, and design decision in [docs/research.md](docs/research.md).

## Development

No build step or third-party runtime dependency is required. Serve `index.html` with any static server. Run unit tests with:

```sh
node --test projects/packvalue/tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
