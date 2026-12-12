# Date Label Guide

A small, bilingual guide to what common food date-label phrases mean in the United States, United Kingdom, and Egypt. Search a phrase or choose a label to read a plain-language explanation and open the official source behind it.

## Why this exists

The U.S. Food and Drug Administration says misunderstanding food date labels accounts for an estimated 20% of consumer food waste. Research by the UK Food Standards Agency also documents people confusing use-by and best-before dates. Existing pantry apps mostly track items, reminders, or inventory; this project focuses on the narrower question a shopper has while reading a label.

## What it does

- English and Arabic interface, including right-to-left layout.
- Region selector for U.S., UK, and Egypt.
- Searchable label glossary with links to official guidance.
- Explicit uncertainty for phrases whose meaning varies by country or state.
- No accounts, analytics, network requests, or uploaded data.

## Existing options and scope

This is not the first food-date explainer. FDA and FSA already publish authoritative web guidance, and pantry apps commonly offer inventory tracking and expiry reminders. Those are useful options. This project makes the label lookup itself quick, bilingual, region-aware, and source-linked, while keeping the safety limits visible. It does not replace the official pages, pantry apps, or advice for a specific product.

## Safety boundary

This is an educational label guide, not a food-safety checker. It cannot tell whether a specific food is safe. It does not inspect storage, packaging, product type, handling, or recalls. Follow the package instructions and local official guidance. For infant formula, follow its printed use-by date and manufacturer instructions.

## Run locally

Open `index.html` in a modern browser. The app has no build step or third-party runtime dependencies.

Run the data checks from the repository root:

```sh
node --test projects/date-label-guide/tests/*.test.js
```

## Sources

- [U.S. FDA: How to Cut Food Waste and Maintain Food Safety](https://www.fda.gov/food/consumers/how-cut-food-waste-and-maintain-food-safety) — U.S. federal overview of date-label variability and quality dating.
- [U.S. FDA: Handling Infant Formula Safely](https://www.fda.gov/food/buy-store-serve-safe-food/handling-infant-formula-safely-what-you-need-know) — infant formula date and handling exception.
- [UK Food Standards Agency: Best before and use-by dates](https://www.food.gov.uk/safety-hygiene/best-before-and-use-by-dates) — distinction between quality and safety dates.
- [U.S. International Trade Administration: Egypt Labeling & Marking Requirements](https://www.trade.gov/country-commercial-guides/egypt-labeling-marking-requirements) — Arabic production and expiration date labeling context.
- [FSA research: Consumers’ food safety practices in the home, 2020–2025](https://science.food.gov.uk/article/158620-consumers-food-safety-practices-in-the-home-trends-and-insights-from-2020-to-2025) — research on confusion between date marks.

Guidance can change and may vary by product or jurisdiction. Sources were reviewed on 2026-12-12.

## License

MIT. See [LICENSE](LICENSE).

