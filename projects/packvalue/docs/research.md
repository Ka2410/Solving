# Problem research: package value and waste

## User problem

Shoppers compare items sold in different package sizes and units. A recent discussion in r/povertyfinance describes doing repeated per-ounce calculations in the aisle and shelf labels that are missing, use different units, or appear inaccurate: [“tired of doing math in the grocery aisle to figure out unit prices”](https://www.reddit.com/r/povertyfinance/comments/1phkhmu/tired_of_doing_math_in_the_grocery_aisle_to/). The UK's Competition and Markets Authority explains that unit prices help compare differently sized grocery packages, and that the biggest pack is not always the best value: [Unit pricing: information for consumers](https://assets.publishing.service.gov.uk/media/5a81796be5274a2e8ab54304/Unit_pricing_-_information_for_consumers.pdf).

## Existing tools reviewed

- [Price Per Unit on F-Droid](https://f-droid.org/en/packages/net.nitratine.priceperunit/) already compares products, converts common weight, volume, length and piece units, and remembers data. It is a strong Android option.
- [SnapCompare](https://play.google.com/store/apps/details?id=com.griswoldlabs.snapcompare) is another unit-price calculator for Android.

## Product decision

PackValue is not a replacement for product databases or a claim that unit-price calculators are missing. It is a no-install browser calculator for a smaller decision: compare the cost of the amount a household expects to use, including multipacks and an estimated unused share. That makes the assumption visible: a lower shelf price per kilogram is not necessarily cheaper for someone who expects part of a large package to go unused. It works offline after the page loads and keeps entries in memory only.

The usable-share percentage is an estimate supplied by the shopper, not a prediction. The result compares value only within one chosen unit family and one selected currency. It does not compare quality, nutrition, brands, or exchange rates.
